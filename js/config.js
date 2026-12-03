// =====================================================================
//  CONFIGURACIÓN EDITABLE DEL CALENDARIO
//  Cambia aquí el nombre, la firma y el mensaje final.
//  (Guarda el archivo y recarga la página para ver los cambios).
// =====================================================================

export const CONFIG = {
  // Nombre de la persona que recibe el regalo.
  // Aparece en el título de la página, en la cabecera y en los mensajes con {nombre}.
  nombreDestinataria: 'Nombre',

  // Quién lo regala (se muestra al final de los mensajes y en la sorpresa del día 24).
  firma: 'Con cariño',

  // Mensaje especial que se muestra al abrir el día 24.
  // Puedes usar {nombre} y se sustituirá por el nombre de arriba.
  mensajeFinal:
    'Hoy se termina el calendario, pero no los motivos para celebrarte, {nombre}. ' +
    'Gracias por un año lleno de risas, de complicidad y de momentos bonitos. ' +
    'Ojalá estos 24 días te hayan sacado muchas sonrisas, porque cada una de ellas ha sido mi mejor regalo. ' +
    '¡Feliz Navidad! Que el año que viene te traiga todo lo que te hace brillar. ✨',

  // ¿Sonido activado al empezar? (siempre arranca tras el primer toque o clic).
  sonidoActivado: true,

  // Volumen general (de 0 a 1).
  volumen: 0.6,

  // SOLO PARA PROBAR: escribe una fecha como '2026-12-10' para simular ese día.
  // Déjalo en null para usar la fecha real del dispositivo (¡antes de regalarlo!).
  fechaPruebas: null,
};
