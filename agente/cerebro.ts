// El "cerebro" del agente: recibe la conversación y devuelve la respuesta.
// Lo usan el chat de prueba (agente/chat.ts) y WhatsApp (netlify/functions/whatsapp.mts).

import Anthropic from "@anthropic-ai/sdk";
import { instrucciones } from "./conocimiento";
import { registrarInteresado, type Interesado } from "./interesados";

// Modelo rápido y económico, ideal para responder chats.
const MODELO = "claude-haiku-5-5";

// Lee la clave desde la variable ANTHROPIC_API_KEY (archivo .env).
const cliente = new Anthropic();

const herramientas: Anthropic.Tool[] = [
  {
    name: "registrar_interesado",
    description:
      "Guarda los datos de una persona que quiere una llamada con el equipo de Nexo Web. Úsala solo cuando ya tengas su nombre, su negocio y el horario que prefiere.",
    input_schema: {
      type: "object",
      properties: {
        nombre: { type: "string", description: "Nombre de la persona" },
        negocio: { type: "string", description: "Nombre del negocio" },
        tipo_negocio: { type: "string", description: "Rubro, por ejemplo clínica dental o restaurante" },
        paquete_interes: {
          type: "string",
          description: "Paquete que le interesa, si lo mencionó (Presencia, Atención automática o Agenda completa)",
        },
        horario_llamada: { type: "string", description: "Día y hora que prefiere para la llamada" },
        notas: { type: "string", description: "Resumen breve de lo que necesita" },
      },
      required: ["nombre", "negocio", "horario_llamada"],
    },
  },
];

export type Historial = Anthropic.MessageParam[];

// Qué hacer cuando alguien pide una llamada. En la terminal se guarda en un archivo;
// en WhatsApp se guarda en Netlify. Por eso se puede pasar otra función.
export type Registrador = (datos: Interesado) => Promise<string>;

export async function responder(historial: Historial, registrar: Registrador = registrarInteresado): Promise<string> {
  // El modelo puede pedir usar una herramienta; en ese caso la ejecutamos y le devolvemos el resultado.
  const textos: string[] = [];
  for (let vuelta = 0; vuelta < 5; vuelta++) {
    const respuesta = await cliente.messages.create({
      model: MODELO,
      max_tokens: 600,
      system: instrucciones,
      tools: herramientas,
      messages: historial,
    });

    historial.push({ role: "assistant", content: respuesta.content });

    for (const bloque of respuesta.content) {
      if (bloque.type === "text" && bloque.text.trim()) textos.push(bloque.text.trim());
    }

    if (respuesta.stop_reason !== "tool_use") {
      return textos.join("\n");
    }

    const resultados: Anthropic.ToolResultBlockParam[] = [];
    for (const bloque of respuesta.content) {
      if (bloque.type === "tool_use" && bloque.name === "registrar_interesado") {
        const texto = await registrar(bloque.input as Interesado);
        resultados.push({ type: "tool_result", tool_use_id: bloque.id, content: texto });
      }
    }
    historial.push({ role: "user", content: resultados });
  }

  return "Disculpa, tuve un problema para responder. El equipo de Nexo Web te escribirá pronto.";
}
