// Datos del negocio: cambia aquí y se actualiza en toda la web.

export const sitio = {
  nombre: "Nexo Web",
  ciudad: "Quito, Ecuador",
  // Número de WhatsApp con código de país y sin "+" ni espacios.
  // Ejemplo: 593991234567. Reemplázalo por el tuyo.
  whatsapp: "593962557861",
  mensajeInicial: "Hola, quiero información sobre una web y un asistente de WhatsApp para mi negocio.",
  correo: "hola@nexoweb.ec",
};

export const enlaceWhatsApp = (texto: string = sitio.mensajeInicial) =>
  `https://wa.me/${sitio.whatsapp}?text=${encodeURIComponent(texto)}`;

export const paquetes = [
  {
    nombre: "Presencia",
    para: "Para que te encuentren y te escriban.",
    precio: "Desde USD 150",
    mensual: "USD 20 al mes",
    incluye: [
      "Página de una sección, rápida en el celular",
      "Botón de WhatsApp en toda la página",
      "Ficha de Google Maps configurada",
      "Hosting, dominio y cambios menores",
    ],
    destacado: false,
  },
  {
    nombre: "Atención automática",
    para: "Para responder al instante, de día y de noche.",
    precio: "Desde USD 300",
    mensual: "USD 40 al mes",
    incluye: [
      "Todo lo de Presencia",
      "Asistente de WhatsApp con inteligencia artificial",
      "Responde precios, horarios y preguntas frecuentes",
      "Te pasa la conversación cuando hace falta",
    ],
    destacado: true,
  },
  {
    nombre: "Agenda completa",
    para: "Para negocios que viven de citas.",
    precio: "Desde USD 500",
    mensual: "USD 70 al mes",
    incluye: [
      "Web de hasta 6 secciones",
      "Asistente que agenda citas por WhatsApp",
      "Recordatorios automáticos a tus clientes",
      "Reporte mensual de conversaciones y citas",
    ],
    destacado: false,
  },
];

export const preguntas = [
  {
    pregunta: "¿Necesito saber de tecnología?",
    respuesta:
      "No. Nosotros configuramos todo y te enseñamos lo básico en una llamada corta. Tú sigues usando WhatsApp como siempre.",
  },
  {
    pregunta: "¿El asistente usa el WhatsApp de mi negocio?",
    respuesta:
      "Sí. Funciona con la API oficial de WhatsApp Business y un número de tu negocio. Te acompañamos en la verificación con Meta.",
  },
  {
    pregunta: "¿Qué pasa si el asistente no sabe qué responder?",
    respuesta:
      "Le dice al cliente que una persona lo atenderá y te avisa a ti para que continúes la conversación.",
  },
  {
    pregunta: "¿Cuánto cuestan los mensajes de WhatsApp?",
    respuesta:
      "Meta cobra por mensaje según el tipo y el país. Muchos negocios pequeños empiezan dentro del cupo gratuito mensual; te explicamos tu caso antes de empezar.",
  },
  {
    pregunta: "¿Puedo cambiar precios o información después?",
    respuesta:
      "Sí. Los cambios a la web y a las respuestas del asistente están incluidos en el pago mensual.",
  },
];
