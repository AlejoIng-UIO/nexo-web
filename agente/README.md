# Agente de Nexo Web

El "cerebro" del asistente de WhatsApp de Nexo Web. Por ahora se prueba en la terminal; cuando Meta habilite la API de WhatsApp, se conecta a ese número.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `conocimiento.ts` | Lo que el agente sabe de Nexo Web y cómo debe responder. Toma los paquetes y preguntas de `src/data/sitio.ts`. |
| `cerebro.ts` | Envía la conversación a Claude y devuelve la respuesta. Aquí se elige el modelo. |
| `interesados.ts` | Guarda a quienes piden una llamada en `agente/interesados.json`. |
| `chat.ts` | Chat de prueba en la terminal. |

## Configuración (una sola vez)

1. Instala las librerías, en la terminal de VS Code dentro de `nexo-web`:

   ```bash
   npm install @anthropic-ai/sdk
   npm install -D tsx
   ```

2. En `package.json`, dentro de `"scripts"`, agrega esta línea:

   ```json
   "chat": "tsx --env-file=.env agente/chat.ts",
   ```

3. En `.gitignore`, agrega al final:

   ```
   agente/interesados.json
   !.env.example
   ```

4. Crea tu clave en https://console.anthropic.com > **API Keys** > **Create Key**. Cópiala: solo se muestra una vez.
5. Copia el archivo `.env.example`, renómbralo a `.env` y pega tu clave después de `ANTHROPIC_API_KEY=`.

## Probar

```bash
npm run chat
```

Escribe como si fueras un cliente ("hola, tengo una clínica dental, ¿qué me ofrecen?"). Para terminar escribe `salir`. Si pides una llamada y das tus datos, aparecerá un aviso y se guardará en `agente/interesados.json`.

## Seguridad de la clave

- El archivo `.env` nunca se sube a GitHub (está en `.gitignore`). Antes de cada `git commit`, revisa con `git status` que `.env` no aparezca.
- Si alguna vez compartes la clave por error, bórrala en la consola de Anthropic y crea otra.
- En la consola, en **Limits**, pon un límite de gasto mensual bajo mientras pruebas.
