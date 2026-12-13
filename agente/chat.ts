// Chat de prueba en la terminal: escribe como si fueras un cliente.
// Ejecuta:  npm run chat     Para salir escribe: salir

import * as readline from "node:readline";
import { stdin as input, stdout as output } from "node:process";
import { responder, type Historial } from "./cerebro";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Falta la clave de API. Crea el archivo .env con ANTHROPIC_API_KEY=... (mira el README).");
  process.exit(1);
}

const rl = readline.createInterface({ input, output, prompt: "Tú: " });
const historial: Historial = [];

console.log("\nChat de prueba del agente de Nexo Web. Escribe como un cliente. Para terminar: salir\n");
rl.prompt();

for await (const linea of rl) {
  const texto = linea.trim();
  if (["salir", "exit"].includes(texto.toLowerCase())) break;

  if (texto) {
    const largoAntes = historial.length;
    historial.push({ role: "user", content: texto });
    try {
      const respuesta = await responder(historial);
      console.log(`\nNexo Web: ${respuesta}\n`);
    } catch (error) {
      historial.length = largoAntes; // descarta este turno para poder reintentar
      const mensaje = error instanceof Error ? error.message : String(error);
      console.error(`\n[Error al hablar con la API: ${mensaje}]\n`);
    }
  }

  rl.prompt();
}

rl.close();
console.log("Chat terminado.");
