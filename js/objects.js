// =====================================================================
//  OBJETOS DE MAQUILLAJE 3D (todo con geometrías de Three.js)
//  Cada fábrica devuelve un THREE.Group con la base en y = 0.
//  Si el objeto tiene tapa que se abre, se guarda en group.userData.tapa
//  (un pivote) junto con el ángulo de apertura en userData.aperturaTapa.
// =====================================================================
import * as THREE from 'three';

// ---------------------------------------------------------------------
//  Materiales (se crean nuevos en cada objeto para poder atenuarlos
//  por separado cuando un día está bloqueado).
// ---------------------------------------------------------------------
export const M = {
  oro: () => new THREE.MeshStandardMaterial({ color: 0xe0b45e, metalness: 1, roughness: 0.22 }),
  oroRosa: () => new THREE.MeshStandardMaterial({ color: 0xe9a98f, metalness: 1, roughness: 0.25 }),
  champan: () => new THREE.MeshStandardMaterial({ color: 0xf3dfc0, metalness: 0.75, roughness: 0.3 }),
  lacado: (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 }),
  mate: (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 }),
  satinado: (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.5 }),
  cristal: (color = 0xffe4ea, opacidad = 0.45) =>
    new THREE.MeshPhysicalMaterial({
      color, roughness: 0.05, metalness: 0, transparent: true, opacity: opacidad,
      clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false,
    }),
  espejo: () => new THREE.MeshStandardMaterial({ color: 0xf4eef2, metalness: 1, roughness: 0.04 }),
};

// Paleta de colores glam (rosa empolvado, nude, burdeos, champán…).
export const COLOR = {
  rosa: 0xe8a7b1,
  rosaPalo: 0xf4c9cf,
  nude: 0xe2b49e,
  burdeos: 0x7d2239,
  burdeosClaro: 0xa83b56,
  blancoRoto: 0xfbf3ec,
  melocoton: 0xf2a08f,
  negro: 0x2a1a20,
};

// ---------------------------------------------------------------------
//  Utilidades de modelado
// ---------------------------------------------------------------------

/** Crea una malla, la posiciona y activa sombras. */
function malla(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

const cil = (rTop, rBot, h, seg = 32) => new THREE.CylinderGeometry(rTop, rBot, h, seg);
const caja = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const esfera = (r, s = 24) => new THREE.SphereGeometry(r, s, Math.round(s * 0.75));

/** Caja con esquinas redondeadas (extrusión de una forma 2D con bisel). */
function cajaRedondeada(w, h, d, r = 0.03) {
  const s = new THREE.Shape();
  const x = -w / 2 + r, y = -d / 2 + r, ww = w - 2 * r, dd = d - 2 * r;
  s.moveTo(x, y);
  s.lineTo(x + ww, y);
  s.quadraticCurveTo(x + ww + r, y, x + ww + r, y + r);
  s.lineTo(x + ww + r, y + dd);
  s.quadraticCurveTo(x + ww + r, y + dd + r, x + ww, y + dd + r);
  s.lineTo(x, y + dd + r);
  s.quadraticCurveTo(x - r, y + dd + r, x - r, y + dd);
  s.lineTo(x - r, y + r);
  s.quadraticCurveTo(x - r, y, x, y);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: h - r * 2, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: 3, curveSegments: 6,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, r, 0);
  return geo;
}

/** Superficie de revolución a partir de una lista de puntos [radio, altura]. */
function torneado(puntos, seg = 40) {
  return new THREE.LatheGeometry(puntos.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}

/** Lazo decorativo (dos lazadas y un nudo). */
function lazo(mat, escala = 1) {
  const g = new THREE.Group();
  const geoLazada = new THREE.TorusGeometry(0.06, 0.018, 10, 24);
  const l1 = malla(geoLazada, mat, -0.055, 0.03, 0);
  l1.rotation.set(0, 0, Math.PI / 3);
  l1.scale.set(1, 0.6, 1);
  const l2 = malla(geoLazada, mat, 0.055, 0.03, 0);
  l2.rotation.set(0, 0, -Math.PI / 3);
  l2.scale.set(1, 0.6, 1);
  const nudo = malla(esfera(0.03, 12), mat, 0, 0.02, 0);
  g.add(l1, l2, nudo);
  g.scale.setScalar(escala);
  return g;
}

/** Cintas cruzadas de un regalo cúbico. */
function cintas(w, h, d, mat) {
  const g = new THREE.Group();
  g.add(malla(caja(w + 0.006, h + 0.006, 0.05), mat, 0, h / 2, 0));
  g.add(malla(caja(0.05, h + 0.006, d + 0.006), mat, 0, h / 2, 0));
  return g;
}

/** Pivote para tapas: el grupo gira desde su borde trasero. */
function crearTapa(grupo, contenido, yBisagra, zBisagra) {
  const pivote = new THREE.Group();
  pivote.position.set(0, yBisagra, zBisagra);
  contenido.position.z -= zBisagra;
  contenido.position.y -= yBisagra;
  pivote.add(contenido);
  grupo.add(pivote);
  grupo.userData.tapa = pivote;
  return pivote;
}

// ---------------------------------------------------------------------
//  FÁBRICAS DE OBJETOS (24, todas distintas)
// ---------------------------------------------------------------------
const FABRICAS = {
  // 1 · Barra de labios abierta con su capuchón tumbado al lado
  pintalabios() {
    const g = new THREE.Group();
    const oro = M.oro();
    g.add(malla(cil(0.085, 0.09, 0.24), oro, 0, 0.12, 0));
    g.add(malla(cil(0.07, 0.07, 0.08), oro, 0, 0.28, 0));
    const barra = malla(cil(0.058, 0.058, 0.12), M.satinado(COLOR.burdeosClaro), 0, 0.37, 0);
    g.add(barra);
    // Punta biselada: cilindro cortado con una inclinación
    const punta = malla(cil(0.02, 0.058, 0.1), M.satinado(COLOR.burdeosClaro), 0.015, 0.47, 0);
    punta.rotation.z = -0.35;
    g.add(punta);
    const capuchon = malla(cil(0.092, 0.092, 0.22), M.lacado(COLOR.rosa), 0.2, 0.09, 0.08);
    capuchon.rotation.set(Math.PI / 2, 0, 0.6);
    g.add(capuchon);
    return g;
  },

  // 2 · Polvera redonda con tapa espejo que se abre
  polvera() {
    const g = new THREE.Group();
    g.add(malla(cil(0.22, 0.22, 0.06, 48), M.oroRosa(), 0, 0.03, 0));
    g.add(malla(cil(0.19, 0.19, 0.012, 48), M.mate(COLOR.nude), 0, 0.064, 0));
    const tapa = new THREE.Group();
    tapa.add(malla(cil(0.22, 0.22, 0.04, 48), M.oro(), 0, 0.08, 0));
    tapa.add(malla(cil(0.07, 0.07, 0.01, 6), M.lacado(COLOR.rosaPalo), 0, 0.105, 0));
    const espejo = malla(cil(0.19, 0.19, 0.004, 48), M.espejo(), 0, 0.058, 0);
    tapa.add(espejo);
    crearTapa(g, tapa, 0.06, -0.22);
    g.userData.aperturaTapa = -1.9;
    g.userData.tapa.rotation.x = -0.5; // entreabierta para que se vea el espejo
    return g;
  },

  // 3 · Perfume de cristal con tapón facetado
  perfume() {
    const g = new THREE.Group();
    g.add(malla(cajaRedondeada(0.3, 0.32, 0.16, 0.04), M.cristal(0xffd6df, 0.5), 0, 0, 0));
    g.add(malla(cajaRedondeada(0.24, 0.22, 0.11, 0.03), M.satinado(COLOR.rosa), 0, 0.03, 0));
    g.add(malla(cil(0.04, 0.045, 0.06), M.oro(), 0, 0.35, 0));
    const tapon = malla(new THREE.IcosahedronGeometry(0.085, 0), M.champan(), 0, 0.44, 0);
    tapon.scale.y = 1.2;
    g.add(tapon);
    g.add(malla(caja(0.1, 0.06, 0.005), M.oro(), 0, 0.16, 0.083));
    return g;
  },

  // 4 · Paleta de sombras con espejo en la tapa
  paleta() {
    const g = new THREE.Group();
    g.add(malla(cajaRedondeada(0.46, 0.05, 0.3, 0.015), M.lacado(COLOR.burdeos), 0, 0, 0));
    const colores = [0xf7d9c9, 0xe8aab2, 0xc97a83, 0xa85566, 0xe9c690, 0xc9956b, 0x8e5a44, 0xd4af6a];
    colores.forEach((c, i) => {
      const x = -0.15 + (i % 4) * 0.1;
      const z = -0.055 + Math.floor(i / 4) * 0.11;
      const mat = i === 7 || i === 4 ? new THREE.MeshStandardMaterial({ color: c, metalness: 0.8, roughness: 0.3 }) : M.mate(c);
      g.add(malla(cil(0.04, 0.04, 0.012, 24), mat, x, 0.053, z));
    });
    const tapa = new THREE.Group();
    tapa.add(malla(cajaRedondeada(0.46, 0.03, 0.3, 0.012), M.lacado(COLOR.burdeos), 0, 0.05, 0));
    tapa.add(malla(caja(0.4, 0.004, 0.24), M.espejo(), 0, 0.049, 0));
    tapa.add(malla(caja(0.18, 0.004, 0.03), M.oro(), 0, 0.081, 0.08));
    crearTapa(g, tapa, 0.05, -0.15);
    g.userData.tapa.rotation.x = -1.15;
    g.userData.aperturaTapa = -1.9;
    return g;
  },

  // 5 · Máscara de pestañas (alta y estilizada)
  mascara() {
    const g = new THREE.Group();
    g.add(malla(cil(0.05, 0.05, 0.3), M.lacado(COLOR.negro), 0, 0.15, 0));
    g.add(malla(cil(0.052, 0.052, 0.02), M.oro(), 0, 0.31, 0));
    const tapon = malla(cil(0.05, 0.05, 0.22, 24), M.lacado(COLOR.rosa), 0, 0.43, 0);
    g.add(tapon);
    for (let i = 0; i < 5; i++) g.add(malla(new THREE.TorusGeometry(0.05, 0.004, 6, 24), M.oro(), 0, 0.35 + i * 0.04, 0).rotateX(Math.PI / 2));
    g.add(malla(esfera(0.05), M.lacado(COLOR.rosa), 0, 0.54, 0));
    return g;
  },

  // 6 · Pintaúñas burdeos de cristal
  pintaunas() {
    const g = new THREE.Group();
    const cuerpo = torneado([[0, 0], [0.09, 0], [0.11, 0.03], [0.11, 0.13], [0.085, 0.17], [0.04, 0.18], [0, 0.18]]);
    g.add(malla(cuerpo, M.cristal(0x9c2c45, 0.75)));
    g.add(malla(cil(0.07, 0.085, 0.12), M.satinado(COLOR.burdeos), 0, 0.075, 0));
    g.add(malla(cil(0.045, 0.045, 0.03), M.oro(), 0, 0.195, 0));
    g.add(malla(cil(0.035, 0.04, 0.2, 6), M.lacado(COLOR.negro), 0, 0.31, 0));
    g.add(malla(cil(0.036, 0.036, 0.015, 6), M.oro(), 0, 0.41, 0));
    return g;
  },

  // 7 · Vaso con brochas
  brochas() {
    const g = new THREE.Group();
    g.add(malla(torneado([[0, 0], [0.12, 0], [0.13, 0.02], [0.13, 0.22], [0.12, 0.22], [0.115, 0.03], [0, 0.03]]), M.oroRosa()));
    const datos = [
      { x: -0.04, z: 0.02, inc: -0.25, color: COLOR.burdeos, pelo: COLOR.nude, largo: 0.42, forma: 'redonda' },
      { x: 0.045, z: -0.02, inc: 0.22, color: COLOR.rosa, pelo: 0xf2c7cd, largo: 0.46, forma: 'abanico' },
      { x: 0.0, z: 0.05, inc: 0.05, color: COLOR.negro, pelo: 0xc98a6c, largo: 0.38, forma: 'fina' },
    ];
    for (const d of datos) {
      const b = new THREE.Group();
      b.add(malla(cil(0.014, 0.02, d.largo), M.lacado(d.color), 0, d.largo / 2, 0));
      b.add(malla(cil(0.022, 0.016, 0.07), M.oro(), 0, d.largo + 0.03, 0));
      let pelo;
      if (d.forma === 'abanico') {
        pelo = malla(cil(0.09, 0.02, 0.1, 16), M.mate(d.pelo), 0, d.largo + 0.11, 0);
        pelo.scale.z = 0.25;
      } else if (d.forma === 'fina') {
        pelo = malla(new THREE.ConeGeometry(0.022, 0.08, 12), M.mate(d.pelo), 0, d.largo + 0.1, 0);
      } else {
        pelo = malla(esfera(0.05, 16), M.mate(d.pelo), 0, d.largo + 0.11, 0);
        pelo.scale.y = 1.5;
      }
      b.add(pelo);
      b.position.set(d.x, 0.02, d.z);
      b.rotation.z = d.inc;
      g.add(b);
    }
    return g;
  },

  // 8 · Colorete en estuche cuadrado
  colorete() {
    const g = new THREE.Group();
    g.add(malla(cajaRedondeada(0.3, 0.05, 0.3, 0.02), M.oro(), 0, 0, 0));
    g.add(malla(cil(0.11, 0.11, 0.012, 40), M.mate(COLOR.melocoton), 0, 0.054, 0));
    const tapa = new THREE.Group();
    tapa.add(malla(cajaRedondeada(0.3, 0.03, 0.3, 0.012), M.lacado(COLOR.rosaPalo), 0, 0.05, 0));
    tapa.add(malla(caja(0.24, 0.004, 0.24), M.espejo(), 0, 0.049, 0));
    crearTapa(g, tapa, 0.05, -0.15);
    g.userData.tapa.rotation.x = -0.25;
    g.userData.aperturaTapa = -1.8;
    return g;
  },

  // 9 · Iluminador en cúpula horneada
  iluminador() {
    const g = new THREE.Group();
    g.add(malla(cil(0.2, 0.2, 0.05, 48), M.oro(), 0, 0.025, 0));
    const cupula = malla(new THREE.SphereGeometry(0.17, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshPhysicalMaterial({ color: 0xf6dcc0, metalness: 0.55, roughness: 0.25, iridescence: 0.6, clearcoat: 0.5 }), 0, 0.05, 0);
    cupula.scale.y = 0.55;
    g.add(cupula);
    return g;
  },

  // 10 · Esponja en forma de gota sobre un huevero dorado
  esponja() {
    const g = new THREE.Group();
    g.add(malla(torneado([[0, 0], [0.07, 0], [0.04, 0.03], [0.04, 0.06], [0.09, 0.11], [0.085, 0.12], [0, 0.07]]), M.oro()));
    const gota = malla(torneado([[0, 0], [0.08, 0.03], [0.1, 0.1], [0.08, 0.2], [0.04, 0.27], [0, 0.29]], 32), M.mate(COLOR.rosa), 0, 0.07, 0);
    g.add(gota);
    return g;
  },

  // 11 · Tarro de crema con tapa dorada
  crema() {
    const g = new THREE.Group();
    g.add(malla(cil(0.17, 0.16, 0.14, 48), M.cristal(0xf9d4da, 0.7), 0, 0.07, 0));
    g.add(malla(cil(0.14, 0.14, 0.11, 48), M.satinado(COLOR.blancoRoto), 0, 0.065, 0));
    const tapa = new THREE.Group();
    tapa.add(malla(cil(0.175, 0.175, 0.07, 48), M.oro(), 0, 0.175, 0));
    tapa.add(malla(cil(0.06, 0.06, 0.01, 32), M.lacado(COLOR.rosa), 0, 0.213, 0));
    crearTapa(g, tapa, 0.14, -0.17);
    g.userData.aperturaTapa = -1.4;
    return g;
  },

  // 12 · Sérum con cuentagotas
  serum() {
    const g = new THREE.Group();
    g.add(malla(torneado([[0, 0], [0.085, 0], [0.09, 0.02], [0.09, 0.2], [0.06, 0.24], [0.035, 0.25], [0, 0.25]]), M.cristal(0xf0a64f, 0.6)));
    g.add(malla(cil(0.075, 0.08, 0.12), M.satinado(0xf3b25f), 0, 0.07, 0));
    g.add(malla(cil(0.042, 0.042, 0.07), M.oro(), 0, 0.28, 0));
    const pera = malla(esfera(0.04, 16), M.satinado(COLOR.rosa), 0, 0.36, 0);
    pera.scale.y = 1.5;
    g.add(pera);
    return g;
  },

  // 13 · Delineador líquido (bote corto con capuchón largo)
  delineador() {
    const g = new THREE.Group();
    g.add(malla(cil(0.06, 0.065, 0.12, 32), M.cristal(0x2a1a20, 0.85), 0, 0.06, 0));
    g.add(malla(cil(0.03, 0.03, 0.02), M.oro(), 0, 0.13, 0));
    g.add(malla(cil(0.026, 0.03, 0.3, 24), M.lacado(COLOR.burdeos), 0, 0.29, 0));
    g.add(malla(esfera(0.026, 16), M.oro(), 0, 0.44, 0));
    // Pequeño soporte dorado
    g.add(malla(cil(0.1, 0.11, 0.015, 32), M.oro(), 0, 0.0075, 0));
    return g;
  },

  // 14 · Lápiz de labios sobre una bandejita
  lapizLabios() {
    const g = new THREE.Group();
    g.add(malla(cajaRedondeada(0.44, 0.025, 0.14, 0.01), M.oroRosa(), 0, 0, 0));
    const lapiz = new THREE.Group();
    lapiz.add(malla(cil(0.022, 0.022, 0.3, 6), M.lacado(COLOR.burdeosClaro), 0, 0, 0));
    lapiz.add(malla(cil(0.023, 0.023, 0.025, 6), M.oro(), 0, 0.16, 0));
    lapiz.add(malla(new THREE.ConeGeometry(0.022, 0.06, 6), M.mate(0xe8c9a8), 0, -0.18, 0).rotateX(Math.PI));
    lapiz.add(malla(new THREE.ConeGeometry(0.009, 0.025, 12), M.satinado(COLOR.burdeosClaro), 0, -0.22, 0).rotateX(Math.PI));
    lapiz.rotation.z = Math.PI / 2;
    lapiz.rotation.y = 0.25;
    lapiz.position.y = 0.05;
    g.add(lapiz);
    // Segundo lápiz nude, apoyado en el borde para darle más cuerpo
    const l2 = lapiz.clone();
    l2.traverse((o) => { if (o.isMesh) o.material = o.material.clone(); });
    l2.children[0].material.color.set(COLOR.nude);
    l2.position.set(0, 0.075, 0.03);
    l2.rotation.y = -0.3;
    g.add(l2);
    return g;
  },

  // 15 · Bálsamo en tubo apoyado sobre su tapón
  balsamo() {
    const g = new THREE.Group();
    g.add(malla(cil(0.045, 0.045, 0.07, 24), M.oro(), 0, 0.035, 0));
    const tubo = malla(cil(0.05, 0.05, 0.28, 24, 1), M.satinado(COLOR.rosaPalo), 0, 0.21, 0);
    tubo.geometry = new THREE.CylinderGeometry(0.05, 0.05, 0.28, 24, 8);
    // Aplanamos el tubo hacia arriba (como un tubo de crema real)
    const pos = tubo.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const t = (pos.getY(i) + 0.14) / 0.28;
      pos.setZ(i, pos.getZ(i) * (1 - t * 0.85));
      pos.setX(i, pos.getX(i) * (1 + t * 0.3));
    }
    tubo.geometry.computeVertexNormals();
    g.add(tubo);
    g.add(malla(caja(0.13, 0.025, 0.02), M.satinado(0xe9b7bf), 0, 0.36, 0));
    g.add(malla(cil(0.03, 0.03, 0.005, 24), M.oro(), 0, 0.2, 0.051).rotateX(Math.PI / 2));
    return g;
  },

  // 16 · Espejo de mano en su peana
  espejoMano() {
    const g = new THREE.Group();
    g.add(malla(cil(0.1, 0.12, 0.03, 32), M.oro(), 0, 0.015, 0));
    g.add(malla(cil(0.018, 0.024, 0.18, 16), M.oro(), 0, 0.12, 0));
    const marco = new THREE.Group();
    marco.add(malla(new THREE.TorusGeometry(0.16, 0.022, 12, 48), M.oro()));
    marco.add(malla(cil(0.155, 0.155, 0.012, 48), M.lacado(COLOR.rosa), 0, 0, -0.008).rotateX(Math.PI / 2));
    marco.add(malla(cil(0.145, 0.145, 0.004, 48), M.espejo(), 0, 0, 0.002).rotateX(Math.PI / 2));
    // Perlitas alrededor del marco
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      marco.add(malla(esfera(0.012, 8), M.satinado(COLOR.blancoRoto), Math.cos(a) * 0.185, Math.sin(a) * 0.185, 0));
    }
    marco.position.y = 0.37;
    marco.rotation.x = -0.15;
    g.add(marco);
    return g;
  },

  // 17 · Neceser acolchado con cremallera dorada
  neceser() {
    const g = new THREE.Group();
    const cuerpo = malla(cajaRedondeada(0.42, 0.24, 0.24, 0.07), M.satinado(COLOR.rosa), 0, 0, 0);
    g.add(cuerpo);
    // Costuras en rombo (acolchado)
    const matCostura = M.satinado(0xd58d99);
    for (let i = -2; i <= 2; i++) {
      const c1 = malla(caja(0.006, 0.2, 0.004), matCostura, i * 0.08, 0.12, 0.121);
      c1.rotation.z = 0.6;
      const c2 = malla(caja(0.006, 0.2, 0.004), matCostura, i * 0.08, 0.12, 0.121);
      c2.rotation.z = -0.6;
      g.add(c1, c2);
    }
    g.add(malla(caja(0.36, 0.012, 0.03), M.oro(), 0, 0.241, 0));
    g.add(malla(caja(0.03, 0.05, 0.01), M.oro(), 0.14, 0.22, 0.03));
    const asa = malla(new THREE.TorusGeometry(0.09, 0.012, 8, 32, Math.PI), M.oro(), 0, 0.24, 0);
    g.add(asa);
    return g;
  },

  // 18 · Regalo pequeño cúbico con lazo
  regaloPequeno() {
    const g = new THREE.Group();
    const s = 0.26;
    g.add(malla(caja(s, s * 0.8, s), M.satinado(COLOR.rosaPalo), 0, s * 0.4, 0));
    g.add(cintas(s, s * 0.8, s, M.oro()));
    const tapa = new THREE.Group();
    tapa.add(malla(caja(s + 0.02, 0.06, s + 0.02), M.satinado(COLOR.rosa), 0, s * 0.8 + 0.02, 0));
    tapa.add(cintas(s + 0.02, 0.06, s + 0.02, M.oro()).translateY(s * 0.8 - 0.01));
    tapa.add(lazo(M.oro(), 1).translateY(s * 0.8 + 0.06));
    crearTapa(g, tapa, s * 0.8, -s / 2);
    g.userData.aperturaTapa = -1.6;
    return g;
  },

  // 19 · Brocha kabuki con bote de polvos sueltos
  kabuki() {
    const g = new THREE.Group();
    g.add(malla(cil(0.1, 0.1, 0.08, 40), M.cristal(0xfbefe5, 0.8), -0.08, 0.04, 0.04));
    g.add(malla(cil(0.085, 0.085, 0.05, 40), M.mate(0xf3dcc8), -0.08, 0.04, 0.04));
    const brocha = new THREE.Group();
    brocha.add(malla(cil(0.05, 0.06, 0.1, 24), M.oroRosa(), 0, 0.05, 0));
    const pelo = malla(esfera(0.08, 24), M.mate(0xe9c3b4), 0, 0.15, 0);
    pelo.scale.y = 0.9;
    brocha.add(pelo);
    brocha.position.set(0.1, 0, -0.03);
    g.add(brocha);
    return g;
  },

  // 20 · Base de maquillaje con dosificador
  base() {
    const g = new THREE.Group();
    g.add(malla(cajaRedondeada(0.2, 0.28, 0.12, 0.03), M.cristal(0xfff1e6, 0.5), 0, 0, 0));
    g.add(malla(cajaRedondeada(0.16, 0.2, 0.08, 0.02), M.satinado(COLOR.nude), 0, 0.02, 0));
    g.add(malla(cil(0.035, 0.035, 0.06), M.oro(), 0, 0.31, 0));
    g.add(malla(cil(0.045, 0.045, 0.03), M.oro(), 0, 0.355, 0));
    g.add(malla(caja(0.08, 0.02, 0.025), M.oro(), 0.04, 0.37, 0));
    return g;
  },

  // 21 · Gloss transparente con purpurina y tapón facetado
  gloss() {
    const g = new THREE.Group();
    g.add(malla(cil(0.045, 0.045, 0.22, 24), M.cristal(0xffc2cf, 0.45), 0, 0.11, 0));
    g.add(malla(cil(0.034, 0.034, 0.2, 24), new THREE.MeshStandardMaterial({ color: 0xe6798f, metalness: 0.5, roughness: 0.3 }), 0, 0.105, 0));
    g.add(malla(cil(0.05, 0.05, 0.02, 24), M.oro(), 0, 0.23, 0));
    const tapon = malla(cil(0.05, 0.05, 0.16, 8), M.champan(), 0, 0.32, 0);
    g.add(tapon);
    g.add(malla(new THREE.OctahedronGeometry(0.05, 0), M.oro(), 0, 0.44, 0));
    return g;
  },

  // 22 · Bruma facial en espray
  bruma() {
    const g = new THREE.Group();
    g.add(malla(cil(0.075, 0.075, 0.3, 32), M.satinado(COLOR.blancoRoto), 0, 0.15, 0));
    g.add(malla(cil(0.076, 0.076, 0.1, 32), M.satinado(COLOR.rosaPalo), 0, 0.16, 0));
    g.add(malla(cil(0.05, 0.07, 0.04, 32), M.oro(), 0, 0.32, 0));
    g.add(malla(cil(0.035, 0.035, 0.05, 24), M.oro(), 0, 0.365, 0));
    g.add(malla(cil(0.008, 0.008, 0.03), M.oro(), 0.04, 0.375, 0).rotateZ(Math.PI / 2));
    return g;
  },

  // 23 · Sombrerera redonda de regalo (con tapa)
  sombrerera() {
    const g = new THREE.Group();
    g.add(malla(cil(0.2, 0.2, 0.24, 48), M.satinado(COLOR.blancoRoto), 0, 0.12, 0));
    g.add(malla(cil(0.203, 0.203, 0.05, 48), M.satinado(COLOR.burdeos), 0, 0.12, 0));
    const tapa = new THREE.Group();
    tapa.add(malla(cil(0.215, 0.215, 0.06, 48), M.satinado(COLOR.rosa), 0, 0.27, 0));
    tapa.add(malla(cil(0.217, 0.217, 0.015, 48), M.oro(), 0, 0.245, 0));
    tapa.add(lazo(M.satinado(COLOR.burdeos), 1.1).translateY(0.3));
    crearTapa(g, tapa, 0.24, -0.2);
    g.userData.aperturaTapa = -1.5;
    return g;
  },

  // 24 · Gran regalo final (burdeos con cinta y lazo dorados)
  regaloGrande() {
    const g = new THREE.Group();
    const w = 0.46, h = 0.34;
    g.add(malla(caja(w, h, w), M.satinado(COLOR.burdeos), 0, h / 2, 0));
    g.add(cintas(w, h, w, M.oro()));
    const tapa = new THREE.Group();
    tapa.add(malla(caja(w + 0.03, 0.08, w + 0.03), M.satinado(COLOR.burdeosClaro), 0, h + 0.03, 0));
    tapa.add(cintas(w + 0.03, 0.08, w + 0.03, M.oro()).translateY(h - 0.01));
    tapa.add(lazo(M.oro(), 1.8).translateY(h + 0.08));
    crearTapa(g, tapa, h, -w / 2);
    g.userData.aperturaTapa = -1.7;
    return g;
  },
};

export const OBJETOS_DISPONIBLES = Object.keys(FABRICAS);

/** Crea el objeto 3D indicado (o un regalo si el nombre no existe). */
export function crearObjeto(nombre) {
  const fabrica = FABRICAS[nombre] || FABRICAS.regaloPequeno;
  const g = fabrica();
  g.name = nombre;
  // Altura real del objeto (para colocar la etiqueta con el número encima).
  const caja3 = new THREE.Box3().setFromObject(g);
  g.userData.altura = caja3.max.y;
  g.userData.anchura = Math.max(caja3.max.x - caja3.min.x, caja3.max.z - caja3.min.z);
  return g;
}
