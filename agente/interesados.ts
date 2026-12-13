// Guarda a las personas que pidieron una llamada.
// En la prueba local se guardan en agente/interesados.json (no se sube a GitHub).
// Más adelante, en WhatsApp, esto te enviará un aviso a tu celular.

import { readFile, writeFile } from "node:fs/promises";

export interface Interesado {
  nombre: string;
  negocio: string;
  tipo_negocio?: string;
  paquete_interes?: string;
  horario_llamada: string;
  notas?: string;
}

const archivo = new URL("./interesados.json", import.meta.url);

export async function registrarInteresado(datos: Interesado): Promise<string> {
  let lista: (Interesado & { fecha: string })[] = [];
  try {
    lista = JSON.parse(await readFile(archivo, "utf8"));
  } catch {
    // El archivo aún no existe: empezamos una lista nueva.
  }

  lista.push({ ...datos, fecha: new Date().toISOString() });
  await writeFile(archivo, JSON.stringify(lista, null, 2), "utf8");

  console.log(`\n  [Nuevo interesado guardado: ${datos.nombre}, ${datos.negocio}, ${datos.horario_llamada}]`);
  return "Datos registrados. El equipo confirmará la llamada por WhatsApp.";
}
