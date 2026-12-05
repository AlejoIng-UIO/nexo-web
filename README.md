# Nexo Web

Web de Nexo Web: webs y asistentes de WhatsApp para negocios en Quito. Hecha con [Astro](https://astro.build).

## 1. Qué instalar (una sola vez)

| Programa | Para qué sirve | Descarga |
| --- | --- | --- |
| Node.js (versión LTS, 22.12 o mayor) | Ejecuta Astro en tu computadora | https://nodejs.org/es/download |
| Visual Studio Code | Editor para abrir y cambiar el código | https://code.visualstudio.com/ |
| Extensión de Astro para VS Code | Colores y ayudas para archivos `.astro` | https://marketplace.visualstudio.com/items?itemName=astro-build.astro-vscode |
| Git | Guarda versiones del proyecto y lo sube a GitHub | https://git-scm.com/downloads |
| Cuenta de GitHub (gratis) | Guarda el código en internet | https://github.com/signup |
| Cuenta de Vercel (gratis) | Publica la web | https://vercel.com/signup |

Para comprobar que Node.js quedó instalado, abre una terminal y escribe:

```bash
node -v
```

Debe mostrar `v22.12.0` o un número mayor y par (v22, v24...). Astro no funciona con versiones impares como v23.

## 2. Ver la web en tu computadora

1. Descomprime la carpeta `nexo-web` donde quieras (por ejemplo, en Documentos).
2. Abre la carpeta en VS Code: menú **File > Open Folder**.
3. Abre la terminal de VS Code: menú **Terminal > New Terminal**.
4. Instala las dependencias (solo la primera vez):

   ```bash
   npm install
   ```

5. Inicia la web:

   ```bash
   npm run dev
   ```

6. Abre en el navegador la dirección que aparece, normalmente http://localhost:4321

Cada vez que guardes un cambio en el código, la página se actualiza sola. Para detenerla, presiona `Ctrl + C` en la terminal.

## 3. Lo primero que debes cambiar

Abre `src/data/sitio.ts` y reemplaza:

- `whatsapp`: tu número con código de país, sin `+` ni espacios. Ejemplo: `593991234567`.
- `correo`: tu correo de contacto.

Los paquetes, precios y preguntas frecuentes también están en ese archivo.

## 4. Cómo está organizado

```
src/
  data/sitio.ts        Datos del negocio, paquetes y preguntas
  layouts/Base.astro   Estructura HTML, título y fuentes
  pages/index.astro    La página de inicio (une todas las secciones)
  components/          Cada sección de la página
  styles/global.css    Colores, tipografía y botones
public/favicon.svg     Ícono de la pestaña
```

## 5. Publicar gratis en Vercel

1. Crea un repositorio en GitHub y sube el proyecto:

   ```bash
   git init
   git add .
   git commit -m "Primera versión de Nexo Web"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/nexo-web.git
   git push -u origin main
   ```

2. En Vercel, elige **Add New > Project**, importa el repositorio y pulsa **Deploy**. Vercel detecta Astro solo.
3. Te dará una dirección gratis como `nexo-web.vercel.app`. Cada vez que hagas `git push`, la web se actualiza.

## 6. Dominio propio (más adelante)

El dominio es la dirección de la web (por ejemplo `nexoweb.ec`) y se paga cada año. No hace falta comprarlo todavía: usa la dirección gratis de Vercel mientras pruebas. Cuando lo compres, se conecta en Vercel en **Settings > Domains**, y cambia `site` en `astro.config.mjs`.

## Si algo falla

Copia el mensaje de error completo de la terminal y envíalo en el chat.
