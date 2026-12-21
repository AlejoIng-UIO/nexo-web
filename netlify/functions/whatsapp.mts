// Servidor del agente de WhatsApp de Nexo Web (función de Netlify).
// Dirección: https://TU-SITIO.netlify.app/api/whatsapp
//
// 1. Meta la llama con GET para verificar el webhook.
// 2. Meta la llama con POST cada vez que alguien escribe al número.
// 3. La función pasa el mensaje al agente y responde por WhatsApp.
//
// Variables de entorno necesarias (se configuran en Netlify, nunca en el código):
//   ANTHROPIC_API_KEY          Clave de la API de Claude
//   WHATSAPP_TOKEN             Token de acceso de Meta
//   WHATSAPP_PHONE_NUMBER_ID   Identificador del número de WhatsApp
//   WHATSAPP_VERIFY_TOKEN      Palabra secreta que inventas tú para verificar el webhook
//   META_APP_SECRET            (Recomendado) Clave secreta de la app de Meta, para validar que el mensaje viene de Meta

import { createHmac, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { responder, type Historial } from "../../agente/cerebro";
import type { Interesado } from "../../agente/interesados";

const GRAPH = "https://graph.facebook.com/v25.0";
const MAX_TURNOS = 20; // mensajes que recuerda el agente (10 idas y vueltas)
const VIGENCIA_MS = 24 * 60 * 60 * 1000; // después de 24 h sin hablar, empieza de cero

interface MensajeEntrante {
  id: string;
  de: string;
  texto: string | null;
}

interface Turno {
  role: "user" | "assistant";
  content: string;
}

interface Conversacion {
  actualizado: number;
  turnos: Turno[];
}

type Almacen = ReturnType<typeof getStore>;

export default async (req: Request): Promise<Response> => {
  if (req.method === "GET") return verificarWebhook(new URL(req.url));
  if (req.method !== "POST") return new Response("Método no permitido", { status: 405 });

  const cuerpo = await req.text();
  if (!firmaValida(cuerpo, req.headers.get("x-hub-signature-256"))) {
    console.warn("Webhook rechazado: la firma no coincide. Revisa META_APP_SECRET en Netlify.");
    return new Response("Firma inválida", { status: 401 });
  }

  let datos: unknown;
  try {
    datos = JSON.parse(cuerpo);
  } catch {
    return new Response("JSON inválido", { status: 400 });
  }

  const mensajes = extraerMensajes(datos);
  console.log(`Webhook recibido de Meta: ${mensajes.length} mensaje(s) para responder.`);

  for (const mensaje of mensajes) {
    try {
      await atender(mensaje);
      console.log(`Respuesta enviada a ...${mensaje.de.slice(-4)}`);
    } catch (error) {
      console.error("Error al atender el mensaje", mensaje.id, error);
    }
  }

  // Siempre respondemos 200 para que Meta no reintente el mismo mensaje.
  return new Response("ok", { status: 200 });
};

export const config = { path: "/api/whatsapp" };

// Meta envía hub.mode, hub.verify_token y hub.challenge; devolvemos el challenge si la palabra coincide.
function verificarWebhook(url: URL): Response {
  const modo = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const reto = url.searchParams.get("hub.challenge");
  const esperado = process.env.WHATSAPP_VERIFY_TOKEN;

  if (modo === "subscribe" && esperado && token === esperado && reto) {
    console.log("Webhook verificado por Meta.");
    return new Response(reto, { status: 200 });
  }
  if (modo) console.warn("Meta intentó verificar el webhook, pero el token no coincide con WHATSAPP_VERIFY_TOKEN.");
  return new Response("Token de verificación incorrecto", { status: 403 });
}

// Comprueba que el mensaje lo firmó Meta con la clave secreta de tu app.
function firmaValida(cuerpo: string, firma: string | null): boolean {
  const secreto = process.env.META_APP_SECRET;
  if (!secreto) return true; // Sin clave configurada no se valida (aceptable solo en pruebas).
  if (!firma?.startsWith("sha256=")) return false;

  const esperada = createHmac("sha256", secreto).update(cuerpo, "utf8").digest();
  const recibida = Buffer.from(firma.slice("sha256=".length), "hex");
  return recibida.length === esperada.length && timingSafeEqual(recibida, esperada);
}

function extraerMensajes(datos: any): MensajeEntrante[] {
  const mensajes: MensajeEntrante[] = [];
  for (const entrada of datos?.entry ?? []) {
    for (const cambio of entrada?.changes ?? []) {
      if (cambio?.field !== "messages") continue;
      for (const m of cambio?.value?.messages ?? []) {
        if (!m?.id || !m?.from) continue;
        mensajes.push({
          id: m.id,
          de: m.from,
          texto: m.type === "text" ? (m.text?.body ?? null) : null,
        });
      }
    }
  }
  return mensajes;
}

async function atender(mensaje: MensajeEntrante): Promise<void> {
  const almacen = getStore("whatsapp");

  // Meta a veces envía el mismo mensaje dos veces: lo ignoramos si ya lo procesamos.
  const claveMensaje = `procesados/${mensaje.id}`;
  if (await almacen.get(claveMensaje)) return;
  await almacen.set(claveMensaje, new Date().toISOString());

  if (!mensaje.texto?.trim()) {
    await enviarTexto(mensaje.de, "Por ahora solo puedo leer mensajes de texto. ¿Me cuentas por escrito en qué te puedo ayudar?");
    return;
  }

  // Recuperamos la conversación de esta persona (si habló en las últimas 24 h).
  const claveConversacion = `conversaciones/${mensaje.de}`;
  const guardada = (await almacen.get(claveConversacion, { type: "json" })) as Conversacion | null;
  const previos = guardada && Date.now() - guardada.actualizado < VIGENCIA_MS ? guardada.turnos : [];

  const historial: Historial = [...previos, { role: "user", content: mensaje.texto }];
  let respuesta = await responder(historial, (datos) => guardarInteresado(almacen, mensaje.de, datos));
  if (!respuesta.trim()) {
    respuesta = "Gracias por escribir a Nexo Web. ¿En qué te puedo ayudar?";
  }

  await enviarTexto(mensaje.de, respuesta);

  // Guardamos solo el texto de cada turno, para que la próxima vez el agente recuerde la conversación.
  const todos: Turno[] = [
    ...previos,
    { role: "user", content: mensaje.texto },
    { role: "assistant", content: respuesta },
  ];
  const turnos = todos.slice(-MAX_TURNOS);
  await almacen.setJSON(claveConversacion, { actualizado: Date.now(), turnos } satisfies Conversacion);
}

async function guardarInteresado(almacen: Almacen, telefono: string, datos: Interesado): Promise<string> {
  const registro = { ...datos, telefono, fecha: new Date().toISOString() };
  await almacen.setJSON(`interesados/${Date.now()}-${telefono}`, registro);
  console.log("Nuevo interesado:", datos.nombre, "|", datos.negocio, "|", datos.horario_llamada);
  return "Datos registrados. El equipo confirmará la llamada por WhatsApp.";
}

async function enviarTexto(para: string, texto: string): Promise<void> {
  const respuesta = await fetch(`${GRAPH}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: para,
      type: "text",
      text: { preview_url: false, body: texto.slice(0, 4096) },
    }),
  });

  if (!respuesta.ok) {
    throw new Error(`WhatsApp respondió ${respuesta.status}: ${await respuesta.text()}`);
  }
}
