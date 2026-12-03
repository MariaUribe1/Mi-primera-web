// =====================================================================
//  CONTENIDO DE LOS 24 DÍAS
//
//  Cada día tiene:
//    dia         → número del día (1 a 24)
//    tipo        → 'producto', 'mensaje', 'consejo', 'look' o 'producto+mensaje'
//    titulo      → título del modal
//    texto       → texto principal
//    consejo     → (opcional) consejo de uso o truco extra
//    pasos       → (opcional) lista de pasos de un look o técnica
//    objeto      → objeto 3D del tocador (ver js/objects.js) — no lo cambies si no sabes cuál usar
//    ilustracion → ilustración SVG del modal (ver js/illustrations.js)
//
//  Marcadores que se sustituyen automáticamente:
//    {nombre} → nombre de la destinataria (js/config.js)
//    {firma}  → firma (js/config.js)
//    {mensajeFinal} → mensaje final (js/config.js), usado en el día 24
// =====================================================================

export const DIAS = [
  {
    dia: 1,
    tipo: 'producto',
    titulo: 'Barra de labios rosa empolvado',
    texto:
      'Empezamos diciembre con un clásico que nunca falla: una barra de labios en rosa empolvado, cremosa y con acabado satinado. ' +
      'Es ese color de «mis labios, pero mejor» que te acompaña del café de la mañana a la cena de Nochebuena.',
    consejo:
      'Aplícala a toquecitos con la yema del dedo para un efecto difuminado y natural, o directamente desde la barra si quieres un acabado más intenso.',
    objeto: 'pintalabios',
    ilustracion: 'pintalabios',
  },
  {
    dia: 2,
    tipo: 'mensaje',
    titulo: 'Para ti, {nombre}',
    texto:
      'Este calendario es una pequeña excusa para que cada mañana de diciembre empiece con una sonrisa. ' +
      'Veinticuatro días, veinticuatro detalles… y un solo motivo: que eres increíble y mereces que te lo recuerden a diario. ' +
      'Abre la polvera, mírate un segundo en su espejito y repite conmigo: hoy voy a brillar.',
    objeto: 'polvera',
    ilustracion: 'polvera',
  },
  {
    dia: 3,
    tipo: 'producto+mensaje',
    titulo: 'Un perfume con nombre propio',
    texto:
      'Notas de vainilla, flor de almendro y un fondo cálido de ámbar: así olería diciembre si pudiera embotellarse. ' +
      'Y, si me preguntas, también huele un poco a ti, {nombre}: dulce, luminosa y difícil de olvidar.',
    consejo:
      'Aplícalo en los puntos de pulso (muñecas, cuello y detrás de las orejas) y no frotes las muñecas: así las notas duran mucho más.',
    objeto: 'perfume',
    ilustracion: 'perfume',
  },
  {
    dia: 4,
    tipo: 'look',
    titulo: 'Look del día: ahumado rosado',
    texto: 'Hoy toca jugar con la paleta. Un ahumado suave en tonos rosa y bronce, perfecto para una cena o una tarde especial.',
    pasos: [
      'Prepara el párpado con un poco de prebase o de corrector.',
      'Aplica un tono nude en todo el párpado móvil como base.',
      'Con una brocha esponjosa, difumina un rosa malva en la cuenca con movimientos de limpiaparabrisas.',
      'Lleva un bronce más oscuro al extremo exterior, en forma de V suave.',
      'Pon un toque de dorado brillante en el centro del párpado con el dedo.',
      'Termina con máscara de pestañas y un poco del mismo bronce bajo las pestañas inferiores.',
    ],
    objeto: 'paleta',
    ilustracion: 'paleta',
  },
  {
    dia: 5,
    tipo: 'producto',
    titulo: 'Máscara de pestañas efecto volumen',
    texto:
      'Una máscara de cepillo curvado que separa, alarga y da volumen sin grumos. ' +
      'Fórmula resistente al agua… y a las lágrimas de risa de las comidas navideñas.',
    consejo:
      'Coloca el cepillo en la raíz y haz un pequeño zigzag antes de subir hacia las puntas. Dos capas finas siempre quedan mejor que una gruesa.',
    objeto: 'mascara',
    ilustracion: 'mascara',
  },
  {
    dia: 6,
    tipo: 'consejo',
    titulo: 'Truco: una manicura que dura todas las fiestas',
    texto: 'Uñas perfectas de la cena de empresa a Reyes, sin desconchones. El secreto está en la preparación y en las capas finas.',
    pasos: [
      'Limpia la uña con un algodón y quitaesmalte para eliminar la grasa, aunque no lleves color.',
      'Aplica una capa fina de base.',
      'Dos capas finas de color, dejando secar un par de minutos entre ellas.',
      'Sella el borde libre pasando el pincel por la punta de la uña.',
      'Termina con brillo (top coat) y repítelo cada dos o tres días.',
    ],
    consejo: 'Un burdeos o un nude rosado con un toque de purpurina dorada en el anular es el combo más navideño que existe.',
    objeto: 'pintaunas',
    ilustracion: 'pintaunas',
  },
  {
    dia: 7,
    tipo: 'mensaje',
    titulo: 'Gracias por ser como eres',
    texto:
      'Igual que unas buenas brochas, tú tienes el don de difuminar lo malo y resaltar lo bonito de cada momento. ' +
      'Gracias por tu paciencia, por tus abrazos y por esa manera tan tuya de hacer fácil lo difícil, {nombre}.',
    objeto: 'brochas',
    ilustracion: 'brochas',
  },
  {
    dia: 8,
    tipo: 'producto',
    titulo: 'Colorete en crema «buena cara»',
    texto:
      'Un colorete en crema rosa melocotón que se funde con la piel y te da ese aspecto de recién llegada de un paseo por la nieve.',
    consejo:
      'Sonríe, aplícalo en la parte más alta de las mejillas y difumina hacia las sienes. Si lo pasas también por los párpados, tendrás un look monocromático en un minuto.',
    objeto: 'colorete',
    ilustracion: 'colorete',
  },
  {
    dia: 9,
    tipo: 'consejo',
    titulo: 'Truco: dónde poner el iluminador',
    texto: 'El iluminador bien colocado es pura magia: atrapa la luz exactamente donde queremos. Estos son los cinco puntos clave:',
    pasos: [
      'Parte alta del pómulo, en forma de C hacia la sien.',
      'Arco de Cupido, justo encima del labio superior.',
      'Lagrimal, con un punto mínimo y con el dedo.',
      'Puente de la nariz, solo una línea fina.',
      'Bajo el arco de la ceja, para elevar la mirada.',
    ],
    consejo: 'Menos es más: aplícalo con una brocha en abanico o con el dedo anular, que es el que menos presión ejerce.',
    objeto: 'iluminador',
    ilustracion: 'iluminador',
  },
  {
    dia: 10,
    tipo: 'producto',
    titulo: 'Esponja de maquillaje',
    texto:
      'La aliada para una base que parece una segunda piel. Su forma de gota llega a todos los rincones: aletas de la nariz, ojeras y contorno.',
    consejo:
      'Humedécela y escúrrela bien antes de usarla: crecerá un poco y absorberá menos producto. Aplica a toquecitos, nunca arrastrando, y lávala una vez por semana.',
    objeto: 'esponja',
    ilustracion: 'esponja',
  },
  {
    dia: 11,
    tipo: 'mensaje',
    titulo: 'Un momento solo para ti',
    texto:
      'Hoy te regalo un ratito de calma. Ponte música bonita, aplícate la crema con un masaje lento, de abajo hacia arriba, y respira hondo. ' +
      'Diciembre va muy deprisa, {nombre}, pero tú mereces ir a tu ritmo.',
    objeto: 'crema',
    ilustracion: 'crema',
  },
  {
    dia: 12,
    tipo: 'producto+mensaje',
    titulo: 'Sérum de vitamina C',
    texto:
      'Unas gotas de luz para la piel: el sérum de vitamina C unifica el tono y aporta un brillo saludable, ideal en estos días de frío y pocas horas de sueño. ' +
      'Un poco como tú con la gente que te rodea: todo lo iluminas.',
    consejo: 'Úsalo por la mañana, sobre la piel limpia y antes de la crema hidratante. Y después, siempre, protección solar.',
    objeto: 'serum',
    ilustracion: 'serum',
  },
  {
    dia: 13,
    tipo: 'consejo',
    titulo: 'Truco: el eyeliner felino sin miedo',
    texto: 'La raya felina parece difícil, pero con este truco de puntos sale a la primera (o a la segunda, que también vale).',
    pasos: [
      'Mirando de frente al espejo, imagina una línea que continúa tu pestaña inferior hacia la cola de la ceja.',
      'Dibuja un trazo corto desde el extremo del ojo siguiendo esa línea.',
      'Une la punta del trazo con el centro del párpado superior.',
      'Rellena el triángulo y continúa la línea hacia el lagrimal, cada vez más fina.',
      'Si algo se tuerce, un bastoncillo con desmaquillante y un toque de corrector lo arreglan todo.',
    ],
    consejo: 'Apoya el codo en la mesa: el pulso firme es la mitad del truco.',
    objeto: 'delineador',
    ilustracion: 'ojo',
  },
  {
    dia: 14,
    tipo: 'consejo',
    titulo: 'Truco: labios que aguantan toda la cena',
    texto: 'Turrón, brindis y sobremesa… y tus labios intactos. Así se consigue:',
    pasos: [
      'Exfolia suavemente e hidrata los labios unos minutos antes.',
      'Perfila con un lápiz del mismo tono que tus labios o que la barra.',
      'Rellena todo el labio con el lápiz: será la base que fija el color.',
      'Aplica la barra, coloca un pañuelo de papel sobre los labios y pasa por encima una brocha con polvos translúcidos.',
      'Aplica una segunda capa de color y listo.',
    ],
    objeto: 'lapizLabios',
    ilustracion: 'labios',
  },
  {
    dia: 15,
    tipo: 'producto',
    titulo: 'Bálsamo labial de vainilla',
    texto:
      'Frío, viento y calefacción: los labios lo notan. Este bálsamo con manteca de karité y un toque de vainilla los deja suaves y preparados para cualquier color.',
    consejo: 'Ponte una capa generosa antes de dormir: te despertarás con unos labios de anuncio.',
    objeto: 'balsamo',
    ilustracion: 'tubo',
  },
  {
    dia: 16,
    tipo: 'mensaje',
    titulo: 'Lo que ve este espejo',
    texto:
      'Si este espejito pudiera hablar, te diría lo que yo veo cada día: una persona valiente, divertida y preciosa por dentro y por fuera. ' +
      'No hace falta maquillaje para eso, {nombre}; el maquillaje solo es el lazo del regalo.',
    objeto: 'espejoMano',
    ilustracion: 'espejo',
  },
  {
    dia: 17,
    tipo: 'producto+mensaje',
    titulo: 'Neceser para nuevas aventuras',
    texto:
      'Un neceser acolchado en rosa con cremallera dorada y sitio para todo lo imprescindible. ' +
      'Porque ojalá el año que viene esté lleno de escapadas, planes y viajes… y tú siempre lista para todos ellos.',
    consejo:
      'Lleva siempre un «kit de rescate»: bálsamo, mini máscara de pestañas, corrector e iluminador en barra. Cuatro productos, mil apaños.',
    objeto: 'neceser',
    ilustracion: 'neceser',
  },
  {
    dia: 18,
    tipo: 'mensaje',
    titulo: 'Ya casi está aquí',
    texto:
      'Seis días para Nochebuena. Sé que estas semanas son una locura de compras, cenas y listas interminables, así que hoy solo quería recordarte algo: ' +
      'lo mejor de la Navidad no está debajo del árbol, sino en la gente con la que la compartimos. Y yo tengo mucha suerte de compartirla contigo, {nombre}.',
    objeto: 'regaloPequeno',
    ilustracion: 'carta',
  },
  {
    dia: 19,
    tipo: 'consejo',
    titulo: 'Truco: piel de porcelana con la brocha kabuki',
    texto: 'La brocha kabuki es la reina de los polvos sueltos: densa, suave y perfecta para un acabado aterciopelado sin efecto máscara.',
    pasos: [
      'Pon una pequeña cantidad de polvos en la tapa del bote, nunca directamente en la brocha.',
      'Gira la kabuki sobre la tapa y golpéala suavemente para retirar el exceso.',
      'Aplica a toquecitos en la zona T, donde más brillos salen.',
      'Termina con movimientos circulares muy suaves para fundir el producto con la piel.',
    ],
    consejo: 'En las mejillas, mejor poco o nada: un punto de jugosidad siempre favorece.',
    objeto: 'kabuki',
    ilustracion: 'polvera',
  },
  {
    dia: 20,
    tipo: 'producto',
    titulo: 'Base de maquillaje luminosa',
    texto: 'Cobertura ligera, acabado jugoso y un toque de luz: una base que unifica sin tapar, para que se siga viendo tu piel.',
    consejo:
      'Mézclala con una gota de tu crema hidratante si quieres un efecto aún más natural. Empieza por el centro de la cara y difumina hacia fuera.',
    objeto: 'base',
    ilustracion: 'base',
  },
  {
    dia: 21,
    tipo: 'look',
    titulo: 'Look del día: glam de fiesta',
    texto: 'Para la cena de empresa, la de amigas o cualquier celebración: un look con brillo, pero equilibrado.',
    pasos: [
      'Piel luminosa: base ligera, corrector solo donde haga falta e iluminador en los pómulos.',
      'Ojos: sombra champán en todo el párpado y un toque de dorado en el lagrimal.',
      'Eyeliner fino con la cola ligeramente elevada.',
      'Mucha máscara de pestañas.',
      'Labios: perfilador rosa nude y gloss transparente con micropurpurina en el centro.',
      'Bruma fijadora final… ¡y a bailar!',
    ],
    objeto: 'gloss',
    ilustracion: 'estrella',
  },
  {
    dia: 22,
    tipo: 'mensaje',
    titulo: 'Una bruma de buenos deseos',
    texto:
      'Te deseo un final de año ligero y fresco como una bruma facial: que se evaporen las preocupaciones, que se queden los buenos momentos ' +
      'y que todo lo bonito se fije para siempre. Ya casi está aquí, {nombre}. Solo dos días más.',
    objeto: 'bruma',
    ilustracion: 'bruma',
  },
  {
    dia: 23,
    tipo: 'producto+mensaje',
    titulo: 'Mascarilla de noche y un secreto',
    texto:
      'Hoy toca una mascarilla de noche con aceite de rosa mosqueta, para que mañana amanezcas radiante. ' +
      'Y el secreto: la casilla de mañana es mi favorita. Esta noche apaga el móvil un ratito y descansa, que mañana hay que brillar.',
    consejo: 'Aplica una capa fina sobre la piel limpia como último paso de tu rutina y no la retires hasta la mañana.',
    objeto: 'sombrerera',
    ilustracion: 'regalo',
  },
  {
    dia: 24,
    tipo: 'final',
    titulo: '¡Feliz Nochebuena, {nombre}!',
    texto: '{mensajeFinal}',
    objeto: 'regaloGrande',
    ilustracion: 'arbol',
  },
];

// Nombres legibles de cada tipo de contenido (para la etiqueta del modal).
export const NOMBRES_TIPO = {
  producto: 'Producto',
  mensaje: 'Mensaje',
  consejo: 'Consejo',
  look: 'Look del día',
  'producto+mensaje': 'Producto y mensaje',
  final: 'Sorpresa final',
};
