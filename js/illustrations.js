// =====================================================================
//  ILUSTRACIONES SVG GENERADAS CON JAVASCRIPT
//  Cada función devuelve el contenido de un dibujo (viewBox 200×200).
//  Todas comparten degradados (oro, rosa, nude, burdeos, champán…)
//  con un prefijo único para que no choquen si hay varias en la página.
// =====================================================================

let contador = 0;

// Destello de cuatro puntas (detalle dorado decorativo).
function brillo(x, y, s = 6, relleno = 'url(#P-oro)', opacidad = 1) {
  return `<path d="M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s}
    Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z" fill="${relleno}" opacity="${opacidad}"/>`;
}

// Degradados compartidos. "P" se sustituye luego por el prefijo único.
const DEFS = `
  <defs>
    <radialGradient id="P-fondo" cx="50%" cy="45%" r="60%">
      <stop offset="0" stop-color="#fffaf6"/><stop offset=".7" stop-color="#f9e3e2"/><stop offset="1" stop-color="#f1cfd2"/>
    </radialGradient>
    <linearGradient id="P-oro" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbeeb8"/><stop offset=".35" stop-color="#d9ad55"/>
      <stop offset=".65" stop-color="#b9862f"/><stop offset="1" stop-color="#f5dc9b"/>
    </linearGradient>
    <linearGradient id="P-oroV" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#b9862f"/><stop offset=".3" stop-color="#f7e3a3"/>
      <stop offset=".6" stop-color="#d4a24b"/><stop offset="1" stop-color="#9c6d22"/>
    </linearGradient>
    <linearGradient id="P-rosa" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbdfe1"/><stop offset="1" stop-color="#e29aa5"/>
    </linearGradient>
    <linearGradient id="P-rosaV" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#d98d99"/><stop offset=".4" stop-color="#f6c9cf"/><stop offset="1" stop-color="#c77584"/>
    </linearGradient>
    <linearGradient id="P-nude" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f6dccd"/><stop offset="1" stop-color="#d49d88"/>
    </linearGradient>
    <linearGradient id="P-burdeos" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#b8485f"/><stop offset="1" stop-color="#5c1729"/>
    </linearGradient>
    <linearGradient id="P-champan" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#ecd5b5"/>
    </linearGradient>
    <linearGradient id="P-cristal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset=".25" stop-color="#fde4ea" stop-opacity=".55"/>
      <stop offset=".8" stop-color="#f3b9c4" stop-opacity=".6"/><stop offset="1" stop-color="#ffffff" stop-opacity=".8"/>
    </linearGradient>
    <linearGradient id="P-verde" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5f8f74"/><stop offset="1" stop-color="#2e5a47"/>
    </linearGradient>
    <radialGradient id="P-espejo" cx="35%" cy="30%" r="80%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f3e6ec"/><stop offset="1" stop-color="#d8c3cd"/>
    </radialGradient>
    <filter id="P-sombra" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#9c5866" flood-opacity=".25"/>
    </filter>
  </defs>`;

// Envuelve el dibujo con fondo, destellos y los degradados con prefijo único.
function lienzo(contenido, etiqueta) {
  const p = `il${++contador}`;
  const svg = `
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${etiqueta}">
    ${DEFS}
    <circle cx="100" cy="100" r="96" fill="url(#P-fondo)"/>
    <circle cx="100" cy="100" r="92" fill="none" stroke="url(#P-oro)" stroke-width="1.5" opacity=".7"/>
    ${brillo(36, 48, 7)} ${brillo(164, 60, 5)} ${brillo(160, 150, 6)} ${brillo(42, 152, 4)}
    <ellipse cx="100" cy="170" rx="52" ry="7" fill="#c48a93" opacity=".18"/>
    <g filter="url(#P-sombra)">${contenido}</g>
  </svg>`;
  return svg.replace(/#P-/g, `#${p}-`).replace(/id="P-/g, `id="${p}-`);
}

// ---------------------------------------------------------------------
//  Catálogo de ilustraciones (más de 12 distintas)
// ---------------------------------------------------------------------
const DIBUJOS = {
  pintalabios: () => `
    <rect x="78" y="110" width="44" height="60" rx="4" fill="url(#P-oroV)"/>
    <rect x="78" y="132" width="44" height="3" fill="#9c6d22" opacity=".6"/>
    <rect x="84" y="86" width="32" height="26" rx="2" fill="url(#P-oroV)"/>
    <path d="M88 86 L88 52 Q88 40 100 34 L112 44 L112 86 Z" fill="url(#P-burdeos)"/>
    <path d="M92 84 L92 54 Q92 47 99 42" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="128" y="132" width="40" height="38" rx="4" fill="url(#P-rosa)" transform="rotate(-12 148 151)"/>`,

  polvera: () => `
    <ellipse cx="100" cy="132" rx="58" ry="22" fill="url(#P-oro)"/>
    <ellipse cx="100" cy="126" rx="58" ry="22" fill="url(#P-rosaV)"/>
    <ellipse cx="100" cy="126" rx="46" ry="15" fill="url(#P-nude)"/>
    <ellipse cx="92" cy="122" rx="18" ry="5" fill="#fff" opacity=".35"/>
    <path d="M42 120 Q44 50 100 44 Q156 50 158 120 Q150 92 100 90 Q50 92 42 120Z" fill="url(#P-oro)"/>
    <path d="M52 112 Q56 62 100 58 Q144 62 148 112 Q138 96 100 95 Q62 96 52 112Z" fill="url(#P-espejo)"/>
    ${brillo(80, 76, 6, '#fff', 0.9)}`,

  perfume: () => `
    <rect x="62" y="80" width="76" height="86" rx="16" fill="url(#P-cristal)" stroke="url(#P-oro)" stroke-width="3"/>
    <rect x="70" y="104" width="60" height="56" rx="10" fill="url(#P-rosa)" opacity=".85"/>
    <rect x="76" y="88" width="10" height="62" rx="5" fill="#fff" opacity=".5"/>
    <rect x="88" y="66" width="24" height="16" rx="3" fill="url(#P-oroV)"/>
    <path d="M100 24 L122 46 L100 68 L78 46 Z" fill="url(#P-champan)" stroke="url(#P-oro)" stroke-width="2"/>
    <path d="M100 24 L100 68 M78 46 L122 46" stroke="url(#P-oro)" stroke-width="1" opacity=".6"/>
    <rect x="84" y="120" width="32" height="16" rx="3" fill="#fff" opacity=".7"/>
    <text x="100" y="132" font-size="9" text-anchor="middle" fill="#9c3a52" font-family="serif" font-style="italic">Noël</text>`,

  paleta: () => `
    <path d="M40 92 L160 92 L150 40 L50 40 Z" fill="url(#P-burdeos)"/>
    <path d="M52 86 L148 86 L140 48 L60 48 Z" fill="url(#P-espejo)"/>
    <rect x="36" y="94" width="128" height="72" rx="8" fill="url(#P-oro)"/>
    <rect x="42" y="100" width="116" height="60" rx="5" fill="#3a1520"/>
    ${[['#f7d9c9', 58, 116], ['#e8aab2', 86, 116], ['#c97a83', 114, 116], ['#a85566', 142, 116],
       ['#e9c690', 58, 144], ['#c9956b', 86, 144], ['#8e5a44', 114, 144], ['#d4af6a', 142, 144]]
      .map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#fff" opacity=".35"/>`).join('')}`,

  mascara: () => `
    <g transform="rotate(-18 100 100)">
      <rect x="84" y="88" width="32" height="84" rx="10" fill="url(#P-burdeos)"/>
      <rect x="90" y="94" width="6" height="70" rx="3" fill="#fff" opacity=".25"/>
      <rect x="84" y="80" width="32" height="10" fill="url(#P-oroV)"/>
    </g>
    <g transform="rotate(24 130 60)">
      <rect x="126" y="20" width="10" height="70" rx="3" fill="url(#P-oroV)"/>
      <rect x="128" y="86" width="6" height="18" fill="#7a6a6a"/>
      ${Array.from({ length: 9 }, (_, i) => `<rect x="121" y="${104 + i * 4}" width="20" height="2.6" rx="1.3" fill="#2b1a1f"/>`).join('')}
    </g>`,

  pintaunas: () => `
    <rect x="88" y="34" width="24" height="56" rx="5" fill="url(#P-oroV)"/>
    <rect x="84" y="86" width="32" height="10" rx="3" fill="url(#P-oro)"/>
    <path d="M70 108 Q70 94 86 94 L114 94 Q130 94 130 108 L134 152 Q134 170 112 170 L88 170 Q66 170 66 152 Z" fill="url(#P-burdeos)"/>
    <path d="M76 110 Q76 102 84 100 L84 160 Q74 156 74 148 Z" fill="#fff" opacity=".3"/>
    ${brillo(118, 140, 5, '#ffe9b0', 0.9)} ${brillo(104, 124, 3, '#ffe9b0', 0.8)}`,

  brochas: () => `
    <g transform="rotate(-16 80 110)">
      <rect x="74" y="96" width="12" height="70" rx="5" fill="url(#P-burdeos)"/>
      <rect x="72" y="78" width="16" height="20" fill="url(#P-oroV)"/>
      <path d="M72 80 Q66 46 80 30 Q94 46 88 80 Z" fill="url(#P-nude)"/>
    </g>
    <g transform="rotate(14 122 110)">
      <rect x="116" y="96" width="12" height="70" rx="5" fill="url(#P-rosaV)"/>
      <rect x="113" y="78" width="18" height="20" fill="url(#P-oroV)"/>
      <path d="M113 80 Q100 50 122 26 Q144 50 131 80 Z" fill="#f2c7cd"/>
    </g>
    <g><rect x="95" y="104" width="10" height="64" rx="4" fill="#2c1a20"/>
      <rect x="94" y="88" width="12" height="18" fill="url(#P-oroV)"/>
      <path d="M94 90 Q92 62 100 52 Q108 62 106 90Z" fill="#c98a6c"/></g>`,

  colorete: () => `
    <rect x="44" y="40" width="112" height="56" rx="10" fill="url(#P-oro)"/>
    <rect x="52" y="46" width="96" height="44" rx="6" fill="url(#P-espejo)"/>
    <rect x="44" y="100" width="112" height="66" rx="10" fill="url(#P-oro)"/>
    <rect x="52" y="106" width="96" height="54" rx="6" fill="url(#P-rosaV)"/>
    <circle cx="100" cy="133" r="22" fill="#f19c94"/>
    <circle cx="100" cy="133" r="22" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-dasharray="3 5"/>
    <path d="M84 126 Q100 112 116 126" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none"/>`,

  iluminador: () => `
    <ellipse cx="100" cy="140" rx="60" ry="22" fill="url(#P-oro)"/>
    <ellipse cx="100" cy="132" rx="54" ry="18" fill="url(#P-champan)"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${62 + i * 18} 120 Q${70 + i * 18} 132 ${62 + i * 18} 146" stroke="${['#f6d8c7', '#efd0a1', '#f4c6cc', '#e8c48c', '#f7e0d5'][i]}" stroke-width="10" fill="none" opacity=".9"/>`).join('')}
    ${brillo(100, 70, 22)} ${brillo(66, 92, 9, '#fff', 0.9)} ${brillo(138, 88, 11)}`,

  esponja: () => `
    <path d="M100 30 Q150 90 140 130 Q132 166 100 166 Q68 166 60 130 Q50 90 100 30Z" fill="url(#P-rosa)"/>
    <path d="M82 70 Q72 96 76 120" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${78 + ((i * 37) % 46)}" cy="${84 + ((i * 23) % 70)}" r="1.6" fill="#c97a86" opacity=".45"/>`).join('')}`,

  crema: () => `
    <rect x="50" y="64" width="100" height="22" rx="6" fill="url(#P-oroV)"/>
    <rect x="54" y="86" width="92" height="74" rx="14" fill="url(#P-rosa)"/>
    <rect x="62" y="94" width="10" height="56" rx="5" fill="#fff" opacity=".45"/>
    <rect x="76" y="110" width="48" height="24" rx="4" fill="#fffaf5" opacity=".85"/>
    <text x="100" y="126" font-size="9" text-anchor="middle" fill="#9c3a52" font-family="serif" font-style="italic">crème</text>
    <path d="M68 64 Q80 46 100 52 Q114 40 130 58" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".85"/>`,

  serum: () => `
    <ellipse cx="100" cy="36" rx="14" ry="16" fill="url(#P-rosaV)"/>
    <rect x="88" y="46" width="24" height="22" rx="3" fill="url(#P-oroV)"/>
    <path d="M78 76 Q78 68 88 68 L112 68 Q122 68 122 76 L126 160 Q126 170 114 170 L86 170 Q74 170 74 160 Z" fill="url(#P-cristal)" stroke="url(#P-oro)" stroke-width="2"/>
    <path d="M78 110 L122 110 L125 160 Q125 168 114 168 L86 168 Q75 168 75 160 Z" fill="#f0a64f" opacity=".7"/>
    <circle cx="100" cy="150" r="3" fill="#fff" opacity=".7"/><circle cx="108" cy="134" r="2" fill="#fff" opacity=".6"/>
    <path d="M100 94 Q106 104 100 108 Q94 104 100 94Z" fill="#f0a64f"/>`,

  ojo: () => `
    <path d="M30 104 Q100 44 170 104 Q100 150 30 104Z" fill="#fffaf6" stroke="#2b1a1f" stroke-width="3"/>
    <circle cx="100" cy="102" r="26" fill="#8a5a44"/><circle cx="100" cy="102" r="12" fill="#2b1a1f"/>
    <circle cx="92" cy="94" r="6" fill="#fff" opacity=".85"/>
    <path d="M28 104 Q100 40 172 100 L188 82 Q170 92 160 84 Q100 30 28 104Z" fill="#2b1a1f"/>
    <path d="M40 92 Q100 44 160 84" stroke="url(#P-rosaV)" stroke-width="14" fill="none" opacity=".55"/>
    ${[50, 66, 84, 102, 120, 138, 152].map((x, i) => `<path d="M${x} ${86 - Math.sin((i / 6) * Math.PI) * 26} l${-4 + i * 1.5} -12" stroke="#2b1a1f" stroke-width="2.5" stroke-linecap="round"/>`).join('')}`,

  labios: () => `
    <path d="M40 104 Q62 70 86 82 Q100 88 114 82 Q138 70 160 104 Q100 112 40 104Z" fill="url(#P-burdeos)"/>
    <path d="M40 104 Q100 112 160 104 Q136 150 100 150 Q64 150 40 104Z" fill="#b8485f"/>
    <path d="M74 120 Q100 134 126 120" stroke="#fff" stroke-opacity=".4" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M40 104 Q100 116 160 104" stroke="#5c1729" stroke-width="2" fill="none"/>
    ${brillo(144, 70, 9)} ${brillo(58, 138, 6)}`,

  tubo: () => `
    <g transform="rotate(-20 100 100)">
      <rect x="80" y="138" width="40" height="30" rx="4" fill="url(#P-oroV)"/>
      <path d="M82 138 L76 46 L124 46 L118 138 Z" fill="url(#P-rosaV)"/>
      <rect x="74" y="38" width="52" height="10" rx="2" fill="#e9b7bf"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${78 + i * 9}" y1="38" x2="${78 + i * 9}" y2="48" stroke="#c98f99" stroke-width="1"/>`).join('')}
      <rect x="88" y="80" width="24" height="34" rx="3" fill="#fffaf5" opacity=".8"/>
      <circle cx="100" cy="97" r="8" fill="none" stroke="url(#P-oro)" stroke-width="2"/>
    </g>`,

  espejo: () => `
    <rect x="94" y="128" width="12" height="44" rx="5" fill="url(#P-oroV)"/>
    <circle cx="100" cy="86" r="52" fill="url(#P-oro)"/>
    <circle cx="100" cy="86" r="42" fill="url(#P-espejo)"/>
    <path d="M72 72 Q80 52 100 48" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M100 100 C 86 86, 92 74, 100 82 C 108 74, 114 86, 100 100Z" fill="#e29aa5" opacity=".75"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return `<circle cx="${100 + Math.cos(a) * 47}" cy="${86 + Math.sin(a) * 47}" r="2.4" fill="#fff6dc"/>`;
    }).join('')}`,

  neceser: () => `
    <path d="M70 66 Q100 36 130 66" stroke="url(#P-oroV)" stroke-width="7" fill="none"/>
    <path d="M38 80 Q38 66 54 66 L146 66 Q162 66 162 80 L166 150 Q166 168 148 168 L52 168 Q34 168 34 150 Z" fill="url(#P-rosa)"/>
    ${[0, 1, 2].map((i) => `<path d="M${46 + i * 36} 74 L${82 + i * 36} 160" stroke="#d9909c" stroke-width="1.4" opacity=".5"/><path d="M${82 + i * 36} 74 L${46 + i * 36} 160" stroke="#d9909c" stroke-width="1.4" opacity=".5"/>`).join('')}
    <path d="M40 86 L160 86" stroke="url(#P-oroV)" stroke-width="4" stroke-dasharray="3 2"/>
    <rect x="128" y="84" width="10" height="22" rx="3" fill="url(#P-oro)"/>`,

  regalo: () => `
    <rect x="46" y="90" width="108" height="76" rx="4" fill="url(#P-rosa)"/>
    <rect x="40" y="74" width="120" height="22" rx="4" fill="url(#P-rosaV)"/>
    <rect x="92" y="74" width="16" height="92" fill="url(#P-oroV)"/>
    <path d="M100 74 Q70 40 66 62 Q64 78 100 74Z" fill="url(#P-oro)"/>
    <path d="M100 74 Q130 40 134 62 Q136 78 100 74Z" fill="url(#P-oro)"/>
    <circle cx="100" cy="74" r="7" fill="url(#P-oroV)"/>`,

  carta: () => `
    <rect x="34" y="62" width="132" height="92" rx="6" fill="url(#P-champan)" stroke="url(#P-oro)" stroke-width="2"/>
    <path d="M34 66 L100 116 L166 66" fill="none" stroke="url(#P-oro)" stroke-width="2"/>
    <path d="M100 136 C 70 112, 80 86, 100 102 C 120 86, 130 112, 100 136Z" fill="url(#P-burdeos)"/>
    <circle cx="100" cy="112" r="14" fill="none" stroke="url(#P-oro)" stroke-width="1" opacity=".5"/>`,

  arbol: () => `
    <rect x="90" y="150" width="20" height="18" rx="2" fill="url(#P-oroV)"/>
    <path d="M100 34 L150 150 L50 150 Z" fill="url(#P-verde)"/>
    <path d="M100 34 L130 96 Q100 106 70 96 Z" fill="#6e9c80" opacity=".5"/>
    <path d="M62 124 Q100 140 138 120" stroke="url(#P-oro)" stroke-width="3" fill="none"/>
    <path d="M74 92 Q100 104 124 88" stroke="url(#P-oro)" stroke-width="3" fill="none"/>
    ${[[82, 110, '#e29aa5'], [116, 104, '#d9ad55'], [96, 132, '#9c3a52'], [126, 138, '#f6c9cf'], [72, 140, '#d9ad55'], [104, 82, '#e29aa5']]
      .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/><circle cx="${x - 2}" cy="${y - 2}" r="1.8" fill="#fff" opacity=".7"/>`).join('')}
    ${brillo(100, 30, 14)}`,

  base: () => `
    <rect x="94" y="30" width="12" height="20" fill="url(#P-oroV)"/>
    <rect x="80" y="40" width="40" height="8" rx="3" fill="url(#P-oro)"/>
    <rect x="102" y="32" width="24" height="7" rx="3" fill="url(#P-oro)"/>
    <rect x="86" y="50" width="28" height="14" rx="2" fill="url(#P-oroV)"/>
    <rect x="62" y="64" width="76" height="104" rx="12" fill="url(#P-cristal)" stroke="url(#P-oro)" stroke-width="2"/>
    <rect x="68" y="90" width="64" height="72" rx="8" fill="url(#P-nude)"/>
    <rect x="70" y="72" width="8" height="84" rx="4" fill="#fff" opacity=".5"/>`,

  bruma: () => `
    <rect x="72" y="74" width="56" height="96" rx="14" fill="url(#P-champan)" stroke="url(#P-oro)" stroke-width="2"/>
    <rect x="80" y="82" width="8" height="78" rx="4" fill="#fff" opacity=".7"/>
    <rect x="86" y="58" width="28" height="18" rx="3" fill="url(#P-oroV)"/>
    <rect x="90" y="44" width="20" height="14" rx="4" fill="url(#P-oro)"/>
    <circle cx="112" cy="50" r="2" fill="#9c6d22"/>
    ${Array.from({ length: 16 }, (_, i) => `<circle cx="${122 + (i % 4) * 10 + i}" cy="${30 + Math.floor(i / 4) * 10 + (i % 3) * 3}" r="${2.6 - (i % 4) * 0.45}" fill="#e29aa5" opacity="${0.8 - (i % 4) * 0.15}"/>`).join('')}
    <rect x="84" y="112" width="32" height="20" rx="3" fill="url(#P-rosa)"/>`,

  estrella: () => `
    <path d="M100 30 L118 78 L168 80 L128 110 L142 160 L100 130 L58 160 L72 110 L32 80 L82 78 Z" fill="url(#P-oro)" stroke="#fff6dc" stroke-width="2"/>
    <path d="M100 52 L112 84 L144 86 L118 104 L128 138 L100 118 Z" fill="#fff6dc" opacity=".35"/>
    ${brillo(46, 120, 8, 'url(#P-rosaV)')} ${brillo(154, 120, 8, 'url(#P-rosaV)')} ${brillo(150, 40, 6, 'url(#P-rosaV)')}`,
};

/** Devuelve el SVG (texto) de la ilustración indicada. */
export function crearIlustracion(nombre, etiqueta = '') {
  const dibujo = DIBUJOS[nombre] || DIBUJOS.regalo;
  return lienzo(dibujo(), etiqueta || nombre);
}

/** Lista de ilustraciones disponibles (por si quieres cambiarlas en data.js). */
export const ILUSTRACIONES_DISPONIBLES = Object.keys(DIBUJOS);
