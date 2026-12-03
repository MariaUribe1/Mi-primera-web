// =====================================================================
//  ESCENA 3D: tocador navideño, cámara, luces, controles y clics
// =====================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearObjeto, M, COLOR } from './objects.js';
import { crearNieve, crearDestellos, crearConfeti } from './effects.js';

// ---------------------------------------------------------------------
//  Distribución de la grada. Hay dos:
//   · horizontal (ordenador / móvil apaisado): 6 columnas × 4 filas
//   · vertical (móvil de pie): 4 columnas × 6 filas, tocador más estrecho
//  Al girar el móvil, el decorado se reconstruye con la que toque.
// ---------------------------------------------------------------------
// Orden "desordenado" de los días (como en los calendarios de verdad),
// de delante-izquierda a detrás-derecha. Junto al árbol van el 13 y el 24.
const ORDEN_HORIZONTAL = [
  7, 15, 1, 20, 10, 3,
  18, 5, 12, 22, 8, 14,
  11, 21, 4, 16, 2, 19,
  13, 24, 9, 17, 23, 6,
];
const ORDEN_VERTICAL = [
  7, 15, 1, 20,
  10, 3, 18, 5,
  12, 22, 8, 14,
  11, 21, 4, 16,
  2, 19, 9, 17,
  13, 24, 23, 6,
];

function crearDistribucion(vertical) {
  const columnas = vertical ? 4 : 6;
  const numFilas = 24 / columnas;
  const sepX = vertical ? 0.92 : 0.95;
  const sepZ = vertical ? 0.64 : 0.7;
  const subida = vertical ? 0.11 : 0.15;
  const zFrente = vertical ? 1.5 : 1.15;
  const filas = Array.from({ length: numFilas }, (_, r) => ({ z: zFrente - r * sepZ, y: r * subida }));
  const fondo = filas[numFilas - 1];
  const anchoGrada = columnas * sepX + 0.2;
  const anchoMesa = anchoGrada + 0.4;
  const zAtras = fondo.z - 0.9;      // borde trasero de la mesa
  return {
    vertical, columnas, sepX, filas, anchoGrada, anchoMesa,
    zFrente: zFrente + 0.57,          // borde delantero de la mesa
    zAtras,
    alturaFondo: fondo.y,
    orden: vertical ? ORDEN_VERTICAL : ORDEN_HORIZONTAL,
    anchoEspejo: vertical ? 2.2 : 3.1,
    altoEspejo: vertical ? 2.1 : 2.5,
    arbol: new THREE.Vector3(-anchoMesa / 2 + 0.4, fondo.y, fondo.z - 0.57),
    velas: new THREE.Vector3(anchoMesa / 2 - 0.42, fondo.y, fondo.z - 0.55),
  };
}

// Pequeño motor de animaciones (interpolaciones con promesa).
const suavizados = {
  lineal: (t) => t,
  salida: (t) => 1 - Math.pow(1 - t, 3),
  entradaSalida: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  rebote: (t) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

export async function crearEscena({ contenedor, dias, obtenerEstado, alSeleccionar, reducirMovimiento = false }) {
  const esMovil = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;

  // -------------------------------------------------------------------
  //  Renderizador
  // -------------------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, esMovil ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  contenedor.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('aria-label', 'Tocador navideño en 3D con 24 objetos de maquillaje numerados');
  renderer.domElement.setAttribute('role', 'img');

  const escena = new THREE.Scene();
  escena.background = new THREE.Color(0x3a1b25);
  escena.fog = new THREE.Fog(0x3a1b25, 12, 30);

  // Entorno de reflejos para que el dorado brille de verdad.
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.55;

  const camara = new THREE.PerspectiveCamera(38, 1, 0.1, 60);

  // -------------------------------------------------------------------
  //  Luces cálidas
  // -------------------------------------------------------------------
  escena.add(new THREE.HemisphereLight(0xfff0e6, 0x7a4a52, 0.7));
  const sol = new THREE.DirectionalLight(0xffe2c4, 1.8);
  sol.position.set(3, 6, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(esMovil ? 1024 : 2048, esMovil ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -3, near: 1, far: 16 });
  sol.shadow.bias = -0.0005;
  sol.shadow.radius = 4;
  escena.add(sol);
  const luzEspejo = new THREE.PointLight(0xffd9a8, 6, 6, 2);
  luzEspejo.position.set(0, 2.4, -0.6);
  escena.add(luzEspejo);
  const luzRosa = new THREE.PointLight(0xff9fb5, 4, 8, 2);
  luzRosa.position.set(-3.5, 2, 2.5);
  escena.add(luzRosa);

  // -------------------------------------------------------------------
  //  Habitación, tocador y decoración
  // -------------------------------------------------------------------
  const esVertical = () => (contenedor.clientWidth || innerWidth) / (contenedor.clientHeight || innerHeight) < 0.9;
  let dist = crearDistribucion(esVertical());
  let decorado = construirDecorado(escena, dist);

  // -------------------------------------------------------------------
  //  Los 24 objetos con su etiqueta numerada
  // -------------------------------------------------------------------
  const casillas = new Map(); // dia → datos de la casilla
  const etiquetas = [];
  const proxies = [];
  const texturaHalo = crearTexturaHalo();

  dist.orden.forEach((dia) => {
    const datos = dias.find((d) => d.dia === dia);
    const ranura = new THREE.Group();

    const animable = new THREE.Group();
    const objeto = crearObjeto(datos.objeto);
    objeto.rotation.y = ((dia * 37) % 9) / 9 * 0.7 - 0.35; // ligera variedad de giro
    animable.add(objeto);

    // Etiqueta con el número (sprite que siempre mira a cámara)
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = 256;
    const textura = new THREE.CanvasTexture(lienzo);
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = 4;
    const etiqueta = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, depthTest: false, transparent: true }));
    etiqueta.renderOrder = 10;
    // Altura uniforme: así las etiquetas forman filas ordenadas y no se pisan
    const alturaEtiqueta = Math.max(objeto.userData.altura + 0.16, 0.72);
    etiqueta.position.y = alturaEtiqueta;
    etiqueta.userData.dia = dia;
    animable.add(etiqueta);
    etiquetas.push(etiqueta);

    // Cordón dorado que une la etiqueta con el objeto
    const largoCordon = alturaEtiqueta - objeto.userData.altura - 0.06;
    const cordon = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, largoCordon, 6), M.oro());
    cordon.position.y = objeto.userData.altura + largoCordon / 2;
    animable.add(cordon);

    // Halo pulsante (solo visible el día de hoy)
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texturaHalo, depthTest: false, transparent: true, blending: THREE.AdditiveBlending, opacity: 0,
    }));
    halo.renderOrder = 9;
    halo.position.copy(etiqueta.position);
    animable.add(halo);

    // Caja invisible y generosa para que sea fácil tocar el objeto
    const alto = alturaEtiqueta + 0.2;
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(0.78, alto, 0.6), new THREE.MeshBasicMaterial());
    proxy.visible = false;
    proxy.position.y = alto / 2;
    proxy.userData.dia = dia;
    ranura.add(proxy);
    proxies.push(proxy);

    ranura.add(animable);
    escena.add(ranura);

    // Materiales del objeto (para atenuarlos o hacerlos brillar)
    const materiales = new Set();
    objeto.traverse((o) => { if (o.isMesh) materiales.add(o.material); });
    const listaMat = [...materiales].map((m) => ({ m, color: m.color.clone(), emisivo: m.emissive ? m.emissive.clone() : null }));

    casillas.set(dia, {
      dia, ranura, animable, objeto, etiqueta, lienzo, textura, halo, materiales: listaMat,
      estado: null, hover: 0, fase: Math.random() * 6,
      anguloTapaInicial: objeto.userData.tapa ? objeto.userData.tapa.rotation.x : 0,
    });
  });

  /** Coloca cada día en su casilla de la grada según la distribución. */
  function colocarCasillas() {
    dist.orden.forEach((dia, i) => {
      const fila = dist.filas[Math.floor(i / dist.columnas)];
      const col = i % dist.columnas;
      casillas.get(dia).ranura.position.set((col - (dist.columnas - 1) / 2) * dist.sepX, fila.y, fila.z);
    });
  }
  colocarCasillas();

  // -------------------------------------------------------------------
  //  Efectos: nieve, destellos y confeti
  // -------------------------------------------------------------------
  const nieve = crearNieve(escena, { cantidad: esMovil ? 220 : 520, quieta: reducirMovimiento });
  const destellos = crearDestellos(escena, { cantidad: esMovil ? 45 : 90, quietos: reducirMovimiento });
  const confeti = crearConfeti(escena, { cantidad: esMovil ? 160 : 280 });

  // -------------------------------------------------------------------
  //  Controles de cámara con límites
  // -------------------------------------------------------------------
  const controles = new OrbitControls(camara, renderer.domElement);
  controles.enableDamping = true;
  controles.dampingFactor = 0.08;
  controles.enablePan = false;
  controles.rotateSpeed = 0.6;
  controles.zoomSpeed = 0.8;
  controles.minPolarAngle = 0.35;
  controles.maxPolarAngle = 1.42;
  controles.minAzimuthAngle = -0.75;
  controles.maxAzimuthAngle = 0.75;

  const vista = { posicion: new THREE.Vector3(), objetivo: new THREE.Vector3(), distancia: 6 };
  let enSecuencia = false;

  /** Calcula la posición de cámara para que quepa todo el tocador en pantalla. */
  function encuadrar(aplicar = true) {
    const ancho = contenedor.clientWidth || innerWidth;
    const alto = contenedor.clientHeight || innerHeight;
    camara.aspect = ancho / alto;
    const vertical = camara.aspect < 0.9;
    if (vertical !== dist.vertical) {
      // Cambio de orientación: nuevo decorado y nueva colocación
      decorado.destruir();
      dist = crearDistribucion(vertical);
      decorado = construirDecorado(escena, dist);
      colocarCasillas();
    }
    // Cámara elevada para separar bien las filas y que los números se lean
    const bajo = !vertical && alto < 520; // móvil apaisado: poca altura disponible
    const direccion = new THREE.Vector3(0, vertical ? 1.15 : bajo ? 0.95 : 0.78, 1).normalize();
    const mitad = dist.anchoMesa / 2 - 0.1;
    const caja = new THREE.Box3(
      new THREE.Vector3(-mitad, -0.1, dist.filas[dist.filas.length - 1].z - 0.45),
      new THREE.Vector3(mitad, vertical ? 1.75 : bajo ? 1.1 : 2.6, dist.zFrente - 0.15),
    );
    const objetivo = caja.getCenter(new THREE.Vector3());
    objetivo.y = vertical ? 0.4 : bajo ? 0.5 : 0.85;
    const esquinas = [];
    for (const x of [caja.min.x, caja.max.x]) for (const y of [caja.min.y, caja.max.y]) for (const z of [caja.min.z, caja.max.z]) esquinas.push(new THREE.Vector3(x, y, z));
    // Margen superior extra porque la cabecera tapa parte del lienzo
    const margenArriba = 1 - (2 * (bajo ? 62 : 96)) / alto;
    const margenAbajo = -1 + (2 * (bajo ? 30 : 56)) / alto;
    const cabe = (d) => {
      camara.position.copy(objetivo).addScaledVector(direccion, d);
      camara.lookAt(objetivo);
      camara.updateProjectionMatrix();
      camara.updateMatrixWorld();
      return esquinas.every((e) => {
        const p = e.clone().project(camara);
        return Math.abs(p.x) < 0.96 && p.y < margenArriba && p.y > margenAbajo && p.z < 1;
      });
    };
    let lo = 2, hi = 40;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (cabe(mid)) hi = mid; else lo = mid;
    }
    vista.distancia = hi;
    vista.posicion.copy(objetivo).addScaledVector(direccion, hi);
    vista.objetivo.copy(objetivo);
    controles.minDistance = hi * 0.42;
    controles.maxDistance = hi * 1.12;

    // Etiquetas más grandes en pantallas estrechas para que se lean bien
    const escalaEtiqueta = vertical ? 0.42 : bajo ? 0.38 : 0.32;
    for (const c of casillas.values()) c.etiqueta.userData.escalaBase = escalaEtiqueta;

    if (aplicar && !enSecuencia) {
      camara.position.copy(vista.posicion);
      controles.target.copy(vista.objetivo);
      controles.update();
    }
    renderer.setSize(ancho, alto, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camara.updateProjectionMatrix();
  }
  encuadrar();

  // -------------------------------------------------------------------
  //  Estados (bloqueado / disponible / hoy) y aspecto visual
  // -------------------------------------------------------------------
  const GRIS = new THREE.Color(0x8d7a80);
  function dibujarEtiqueta(c) {
    const ctx = c.lienzo.getContext('2d');
    const bloqueado = c.estado === 'bloqueado';
    const hoy = c.estado === 'hoy';
    ctx.clearRect(0, 0, 256, 256);
    // Anillo dorado
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, '#fbeeb8'); g.addColorStop(0.4, '#d9ad55'); g.addColorStop(0.7, '#b9862f'); g.addColorStop(1, '#f5dc9b');
    ctx.beginPath(); ctx.arc(128, 128, 120, 0, Math.PI * 2); ctx.fillStyle = bloqueado ? '#b9a59a' : g; ctx.fill();
    // Fondo interior
    const gi = ctx.createRadialGradient(110, 100, 10, 128, 128, 110);
    if (hoy) { gi.addColorStop(0, '#fff3f5'); gi.addColorStop(1, '#f2b6c1'); }
    else if (bloqueado) { gi.addColorStop(0, '#f4eded'); gi.addColorStop(1, '#d9cbcc'); }
    else { gi.addColorStop(0, '#fffdf8'); gi.addColorStop(1, '#f3e2c9'); }
    ctx.beginPath(); ctx.arc(128, 128, 102, 0, Math.PI * 2); ctx.fillStyle = gi; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = bloqueado ? 'rgba(120,90,95,.35)' : 'rgba(185,134,47,.7)';
    ctx.beginPath(); ctx.arc(128, 128, 92, 0, Math.PI * 2); ctx.stroke();
    // Número
    ctx.fillStyle = bloqueado ? '#9a868b' : '#7d2239';
    ctx.font = `700 ${c.dia > 9 ? 118 : 132}px "Playfair Display", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(c.dia), 128, bloqueado ? 122 : 136);
    // Candado
    if (bloqueado) {
      ctx.save();
      ctx.translate(188, 188);
      ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fillStyle = '#7d2239'; ctx.fill();
      ctx.strokeStyle = '#f7e3a3'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, -8, 12, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#f7e3a3'; ctx.fillRect(-17, -8, 34, 26);
      ctx.fillStyle = '#7d2239'; ctx.fillRect(-2.5, 0, 5, 10);
      ctx.restore();
    }
    c.textura.needsUpdate = true;
  }

  function aplicarEstado(c) {
    const bloqueado = c.estado === 'bloqueado';
    for (const { m, color } of c.materiales) {
      m.color.copy(color);
      if (bloqueado) m.color.lerp(GRIS, 0.55).multiplyScalar(0.7);
    }
    dibujarEtiqueta(c);
    c.etiqueta.material.opacity = bloqueado ? 0.82 : 1;
  }

  function actualizarEstados() {
    for (const c of casillas.values()) {
      const nuevo = obtenerEstado(c.dia);
      if (nuevo !== c.estado) {
        c.estado = nuevo;
        aplicarEstado(c);
      }
    }
  }
  actualizarEstados();

  // -------------------------------------------------------------------
  //  Interpolaciones
  // -------------------------------------------------------------------
  const animaciones = [];
  function animar(duracion, alActualizar, suavizado = 'entradaSalida') {
    return new Promise((resolver) => {
      if (reducirMovimiento) duracion = Math.min(duracion, 0.2);
      animaciones.push({ t: 0, duracion, alActualizar, suavizado: suavizados[suavizado], resolver });
    });
  }

  /** Animación al abrir un día: abre la tapa, gira o salta. */
  async function animarApertura(dia) {
    const c = casillas.get(dia);
    if (!c) return;
    const tapa = c.objeto.userData.tapa;
    const a = c.animable;
    const salto = animar(0.6, (t) => {
      a.position.y = Math.sin(t * Math.PI) * 0.28;
      const aplastar = 1 + Math.sin(t * Math.PI * 2) * 0.06;
      a.scale.set(1 / aplastar, aplastar, 1 / aplastar);
    }, 'lineal');
    if (tapa) {
      const desde = tapa.rotation.x;
      const hasta = c.objeto.userData.aperturaTapa;
      await Promise.all([salto, animar(0.7, (t) => { tapa.rotation.x = desde + (hasta - desde) * t; }, 'rebote')]);
    } else {
      const giro0 = c.objeto.rotation.y;
      await Promise.all([salto, animar(0.8, (t) => { c.objeto.rotation.y = giro0 + t * Math.PI * 2; }, 'salida')]);
      c.objeto.rotation.y = giro0;
    }
    a.scale.set(1, 1, 1);
  }

  /** Al cerrar el modal, la tapa vuelve a su sitio. */
  function cerrarDia(dia) {
    const c = casillas.get(dia);
    const tapa = c?.objeto.userData.tapa;
    if (!tapa) return;
    const desde = tapa.rotation.x;
    animar(0.6, (t) => { tapa.rotation.x = desde + (c.anguloTapaInicial - desde) * t; });
  }

  /** Pequeño "no" con la cabeza cuando el día está bloqueado. */
  function animarBloqueado(dia) {
    const c = casillas.get(dia);
    if (!c) return;
    return animar(0.5, (t) => { c.animable.rotation.z = Math.sin(t * Math.PI * 5) * 0.12 * (1 - t); }, 'lineal');
  }

  // -------------------------------------------------------------------
  //  Sorpresa final del día 24
  // -------------------------------------------------------------------
  let brilloGlobal = 0;
  const ORO = new THREE.Color(0xffc870);
  async function secuenciaFinal() {
    enSecuencia = true;
    controles.enabled = false;
    confeti.lanzar(new THREE.Vector3(0, 2.2, 0.3));
    const pos0 = camara.position.clone();
    const obj0 = controles.target.clone();
    const objetivoArbol = dist.arbol.clone().add(new THREE.Vector3(0.55, 0.85, 0.35));
    const vertical = camara.aspect < 0.9;
    const posArbol = objetivoArbol.clone().add(new THREE.Vector3(vertical ? 0.9 : 1.6, vertical ? 3.0 : 2.3, vertical ? 4.8 : 3.9));
    const subirBrillo = animar(1.2, (t) => { brilloGlobal = t; });
    await animar(2.2, (t) => {
      camara.position.lerpVectors(pos0, posArbol, t);
      controles.target.lerpVectors(obj0, objetivoArbol, t);
    });
    await subirBrillo;
    await new Promise((r) => setTimeout(r, reducirMovimiento ? 100 : 700));
  }

  /** Devuelve la cámara a la vista general y apaga el brillo. */
  async function volverCamara() {
    const pos0 = camara.position.clone();
    const obj0 = controles.target.clone();
    animar(1.5, (t) => { brilloGlobal = 1 - t; });
    await animar(1.6, (t) => {
      camara.position.lerpVectors(pos0, vista.posicion, t);
      controles.target.lerpVectors(obj0, vista.objetivo, t);
    });
    enSecuencia = false;
    controles.enabled = true;
  }

  // -------------------------------------------------------------------
  //  Clic / toque con raycasting
  // -------------------------------------------------------------------
  const rayo = new THREE.Raycaster();
  const puntero = new THREE.Vector2();
  let inicioToque = null;
  let diaHover = null;

  function diaBajoPuntero(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    puntero.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    rayo.setFromCamera(puntero, camara);
    // Primero las etiquetas (se dibujan encima de todo), luego los objetos
    const enEtiqueta = rayo.intersectObjects(etiquetas, false);
    if (enEtiqueta.length) return enEtiqueta[0].object.userData.dia;
    const enObjeto = rayo.intersectObjects(proxies, false);
    return enObjeto.length ? enObjeto[0].object.userData.dia : null;
  }

  renderer.domElement.addEventListener('pointerdown', (ev) => {
    inicioToque = { x: ev.clientX, y: ev.clientY, t: performance.now() };
  });
  renderer.domElement.addEventListener('pointerup', (ev) => {
    if (!inicioToque || enSecuencia) return;
    const dx = ev.clientX - inicioToque.x, dy = ev.clientY - inicioToque.y;
    const esToque = Math.hypot(dx, dy) < 9 && performance.now() - inicioToque.t < 700;
    inicioToque = null;
    if (!esToque) return;
    const dia = diaBajoPuntero(ev);
    if (dia) alSeleccionar(dia);
  });
  renderer.domElement.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    diaHover = enSecuencia ? null : diaBajoPuntero(ev);
    renderer.domElement.style.cursor = diaHover ? 'pointer' : 'grab';
  });
  renderer.domElement.addEventListener('pointerleave', () => { diaHover = null; });

  // -------------------------------------------------------------------
  //  Bucle de render
  // -------------------------------------------------------------------
  const reloj = new THREE.Clock();
  let activo = true;
  let tiempo = 0;

  function fotograma() {
    if (!activo) return;
    requestAnimationFrame(fotograma);
    const delta = reloj.getDelta();
    const dt = Math.min(delta, 0.05);        // para partículas (evita saltos bruscos)
    const dtAnim = Math.min(delta, 0.25);    // las animaciones siguen el tiempo real
    tiempo += dt;

    // Interpolaciones en curso
    for (let i = animaciones.length - 1; i >= 0; i--) {
      const a = animaciones[i];
      a.t += dtAnim;
      const p = Math.min(1, a.t / a.duracion);
      a.alActualizar(a.suavizado(p));
      if (p >= 1) { animaciones.splice(i, 1); a.resolver(); }
    }

    // Casillas: hover, día de hoy y brillo final
    for (const c of casillas.values()) {
      const objetivoHover = diaHover === c.dia ? 1 : 0;
      c.hover += (objetivoHover - c.hover) * Math.min(1, dt * 10);
      const esHoy = c.estado === 'hoy';
      const pulso = esHoy && !reducirMovimiento ? 0.5 + 0.5 * Math.sin(tiempo * 3) : esHoy ? 0.6 : 0;
      c.objeto.position.y = c.hover * 0.05 + (esHoy && !reducirMovimiento ? Math.sin(tiempo * 2 + c.fase) * 0.02 + 0.02 : 0);
      const base = c.etiqueta.userData.escalaBase || 0.34;
      const s = base * (1 + c.hover * 0.12 + pulso * 0.1 * (esHoy ? 1 : 0));
      c.etiqueta.scale.set(s, s, 1);
      c.halo.material.opacity = esHoy ? 0.35 + pulso * 0.4 : brilloGlobal * 0.7;
      const sh = base * (esHoy ? 1.55 + pulso * 0.35 : 1.8);
      c.halo.scale.set(sh, sh, 1);
      if (brilloGlobal > 0 || c.brilloPrevio) {
        const k = brilloGlobal * (0.35 + 0.25 * Math.sin(tiempo * 4 + c.fase));
        for (const { m, emisivo } of c.materiales) if (emisivo) m.emissive.copy(emisivo).lerp(ORO, k);
        c.brilloPrevio = brilloGlobal > 0;
      }
    }

    // Decoración animada
    decorado.actualizar(tiempo, brilloGlobal, reducirMovimiento);
    nieve.actualizar(dt);
    destellos.actualizar(dt, renderer.domElement.height);
    destellos.material.uniforms.uIntensidad.value = 1 + brilloGlobal * 1.5;
    confeti.actualizar(dt);

    controles.update();
    renderer.render(escena, camara);
  }

  // Redimensionado (incluye giro de móvil)
  const observador = new ResizeObserver(() => encuadrar(true));
  observador.observe(contenedor);

  // Primer fotograma (lo esperamos para quitar la pantalla de carga)
  renderer.render(escena, camara);
  fotograma();

  return {
    actualizarEstados,
    animarApertura,
    cerrarDia,
    animarBloqueado,
    secuenciaFinal,
    volverCamara,
    pausar() { activo = false; },
    reanudar() {
      if (activo) return;
      activo = true;
      reloj.getDelta();
      encuadrar(true);
      fotograma();
    },
  };
}

// =====================================================================
//  CONSTRUCCIÓN DEL DECORADO
// =====================================================================

/** Construye todo el decorado según la distribución. Devuelve cómo animarlo y destruirlo. */
function construirDecorado(escena, dist) {
  const grupo = new THREE.Group();
  construirHabitacion(grupo, dist);
  construirTocador(grupo, dist);
  const espejo = construirEspejo(grupo, dist);
  const arbol = construirArbol(grupo, dist);
  const guirnalda = construirGuirnaldas(grupo, dist);
  const velas = construirVelas(grupo, dist);
  escena.add(grupo);
  return {
    actualizar(t, brillo, quieto) {
      guirnalda.actualizar(t, brillo);
      arbol.actualizar(t, brillo, quieto);
      velas.actualizar(t, quieto);
      espejo.actualizar(t, brillo);
    },
    destruir() {
      escena.remove(grupo);
      grupo.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose(); m.dispose(); });
      });
    },
  };
}

function mallaSombra(geo, mat, recibe = true, proyecta = true) {
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = recibe;
  m.castShadow = proyecta;
  return m;
}

/** Pared con rayas suaves, suelo y alfombra. */
function construirHabitacion(escena, dist) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e9b9bf';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#f1c9cd';
    ctx.fillRect(i * 64, 0, 30, 256);
    ctx.fillStyle = 'rgba(217,173,85,.45)';
    ctx.fillRect(i * 64 + 30, 0, 2, 256);
  }
  // Pequeños rombos decorativos
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    ctx.save(); ctx.translate(i * 64 + 47, j * 64 + 32); ctx.rotate(Math.PI / 4); ctx.fillRect(-3, -3, 6, 6); ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 4);
  const pared = mallaSombra(new THREE.PlaneGeometry(26, 12), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), true, false);
  pared.position.set(0, 3, dist.zAtras - 0.12);
  escena.add(pared);

  // Zócalo dorado
  const zocalo = mallaSombra(new THREE.BoxGeometry(26, 0.12, 0.05), M.oro(), false, false);
  zocalo.position.set(0, -1.9, dist.zAtras - 0.1);
  escena.add(zocalo);

  const suelo = mallaSombra(new THREE.PlaneGeometry(26, 14), new THREE.MeshStandardMaterial({ color: 0xc99a8e, roughness: 0.85 }), true, false);
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.set(0, -2.0, 3);
  escena.add(suelo);

  const alfombra = mallaSombra(new THREE.CircleGeometry(dist.anchoMesa * 0.55, 64), new THREE.MeshStandardMaterial({ color: 0xd98f9c, roughness: 1 }), true, false);
  alfombra.rotation.x = -Math.PI / 2;
  alfombra.position.set(0, -1.99, dist.zFrente - 0.4);
  escena.add(alfombra);
}

/** Mesa del tocador, cajones, patas y la grada escalonada. */
function construirTocador(escena, dist) {
  const g = new THREE.Group();
  const oro = M.oro();
  const W = dist.anchoMesa;
  const D = dist.zFrente - dist.zAtras;
  const zc = (dist.zFrente + dist.zAtras) / 2;

  // Tablero lacado en rosa nude con canto dorado
  const tablero = mallaSombra(new THREE.BoxGeometry(W, 0.12, D), M.satinado(0xe9c0b9));
  tablero.position.set(0, -0.06, zc);
  g.add(tablero);
  const canto = mallaSombra(new THREE.BoxGeometry(W + 0.04, 0.03, 0.03), oro);
  canto.position.set(0, -0.015, dist.zFrente);
  g.add(canto);

  // Faldón con cajones y tiradores dorados
  const zFaldon = dist.zFrente - 0.2;
  const faldon = mallaSombra(new THREE.BoxGeometry(W - 0.2, 0.42, D - 0.35), M.lacado(0xdfaeb0));
  faldon.position.set(0, -0.33, zc - 0.03);
  g.add(faldon);
  const numCajones = dist.vertical ? 2 : 3;
  const anchoCajon = (W - 0.6) / numCajones - 0.1;
  for (let i = 0; i < numCajones; i++) {
    const x = (i - (numCajones - 1) / 2) * (anchoCajon + 0.1);
    const cajon = mallaSombra(new THREE.BoxGeometry(anchoCajon, 0.3, 0.03), M.lacado(0xf3d6d1));
    cajon.position.set(x, -0.33, zFaldon + 0.01);
    const tirador = mallaSombra(new THREE.SphereGeometry(0.04, 16, 12), oro);
    tirador.position.set(x, -0.33, zFaldon + 0.05);
    const marco = mallaSombra(new THREE.BoxGeometry(anchoCajon + 0.04, 0.34, 0.01), oro);
    marco.position.set(x, -0.33, zFaldon + 0.005);
    g.add(marco, cajon, tirador);
  }

  // Patas torneadas doradas
  const perfilPata = [[0.02, 0], [0.05, 0.05], [0.04, 0.4], [0.07, 1.2], [0.09, 1.4], [0.07, 1.46], [0, 1.46]].map(([r, y]) => new THREE.Vector2(r, y));
  const geoPata = new THREE.LatheGeometry(perfilPata, 20);
  const xp = W / 2 - 0.25, zp1 = dist.zFrente - 0.3, zp2 = dist.zAtras + 0.1;
  for (const [x, z] of [[-xp, zp1], [xp, zp1], [-xp, zp2], [xp, zp2]]) {
    const pata = mallaSombra(geoPata, oro);
    pata.position.set(x, -2.0, z);
    g.add(pata);
  }

  // Grada escalonada con canto dorado (un escalón por fila, menos la delantera)
  const color = new THREE.Color();
  for (let k = 1; k < dist.filas.length; k++) {
    const frente = dist.filas[k].z + 0.33;
    const atras = dist.zAtras + 0.05;
    const fondo = frente - atras;
    const alto = dist.filas[k].y;
    color.setHSL(0.985, 0.5, 0.86 - k * 0.025);
    const esc = mallaSombra(new THREE.BoxGeometry(dist.anchoGrada, alto, fondo), M.satinado(color.getHex()));
    esc.position.set(0, alto / 2, atras + fondo / 2);
    g.add(esc);
    const filo = mallaSombra(new THREE.BoxGeometry(dist.anchoGrada + 0.02, 0.02, 0.02), oro, false, false);
    filo.position.set(0, alto - 0.006, frente);
    g.add(filo);
  }
  escena.add(g);
}

/** Espejo de camerino con bombillas alrededor. */
function construirEspejo(escena, dist) {
  const g = new THREE.Group();
  const ancho = dist.anchoEspejo, alto = dist.altoEspejo, r = 0.5;
  // Marco con esquinas superiores redondeadas
  const forma = (w, h, rr) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, h - rr);
    s.quadraticCurveTo(w / 2, h, w / 2 - rr, h);
    s.lineTo(-w / 2 + rr, h);
    s.quadraticCurveTo(-w / 2, h, -w / 2, h - rr);
    s.closePath();
    return s;
  };
  const exterior = forma(ancho + 0.36, alto + 0.18, r + 0.12);
  const geoMarco = new THREE.ExtrudeGeometry(exterior, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  const marco = mallaSombra(geoMarco, M.oro());
  marco.position.set(0, -0.09, -0.06);
  g.add(marco);
  const luna = new THREE.Mesh(new THREE.ShapeGeometry(forma(ancho, alto, r)),
    new THREE.MeshStandardMaterial({ color: 0xeac6cf, metalness: 1, roughness: 0.08 }));
  luna.position.z = 0.07;
  g.add(luna);
  // Reflejo diagonal suave sobre la luna
  const brilloLuna = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 3.2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08 }));
  brilloLuna.position.set(-0.6, 1.2, 0.075);
  brilloLuna.rotation.z = -0.5;
  g.add(brilloLuna);

  // Bombillas de camerino
  const matBombilla = new THREE.MeshStandardMaterial({ color: 0xfff4de, emissive: 0xffd9a0, emissiveIntensity: 1.6 });
  const geoBombilla = new THREE.SphereGeometry(0.075, 16, 12);
  const puntos = [];
  const nLado = Math.round((alto - 0.4) / 0.45);
  for (let i = 0; i < nLado; i++) { puntos.push([-ancho / 2 - 0.08, 0.25 + i * 0.45]); puntos.push([ancho / 2 + 0.08, 0.25 + i * 0.45]); }
  const nArriba = Math.max(3, Math.round((ancho - 2 * r) / 0.42) + 1);
  for (let i = 0; i < nArriba; i++) puntos.push([-(ancho / 2 - r) + (i * (ancho - 2 * r)) / (nArriba - 1), alto + 0.03]);
  for (const [x, y] of puntos) {
    const b = new THREE.Mesh(geoBombilla, matBombilla);
    b.position.set(x, y, 0.1);
    g.add(b);
  }
  g.position.set(0, dist.alturaFondo, dist.zAtras + 0.07);
  escena.add(g);

  // Guirnalda sobre el espejo
  const a2 = ancho / 2 + 0.3, h = alto + 0.25;
  const curva = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-a2, h - 0.85, 0.15), new THREE.Vector3(-a2 + 0.5, h - 0.3, 0.2), new THREE.Vector3(-a2 * 0.32, h, 0.22),
    new THREE.Vector3(a2 * 0.32, h, 0.22), new THREE.Vector3(a2 - 0.5, h - 0.3, 0.2), new THREE.Vector3(a2, h - 0.85, 0.15),
  ]);
  const ramas = crearRamaje(curva, Math.round(48 * ancho), 0.11);
  ramas.position.copy(g.position);
  escena.add(ramas);
  return {
    actualizar(t, brillo) {
      matBombilla.emissiveIntensity = 1.6 + brillo * 1.5 + Math.sin(t * 1.3) * 0.05;
    },
  };
}

/** Ramaje de abeto a lo largo de una curva (pequeños poliedros verdes + lucecitas). */
function crearRamaje(curva, cantidad, grosor) {
  const grupo = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(grosor * 0.55, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x3f6f58, roughness: 0.75, flatShading: true });
  const inst = new THREE.InstancedMesh(geo, mat, cantidad);
  const ayuda = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < cantidad; i++) {
    const p = curva.getPoint(i / (cantidad - 1));
    ayuda.position.set(p.x + (Math.random() - 0.5) * grosor, p.y + (Math.random() - 0.5) * grosor, p.z + (Math.random() - 0.5) * grosor);
    ayuda.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    ayuda.scale.setScalar(0.7 + Math.random() * 0.6);
    ayuda.updateMatrix();
    inst.setMatrixAt(i, ayuda.matrix);
    inst.setColorAt(i, color.setHSL(0.4 + Math.random() * 0.05, 0.3, 0.25 + Math.random() * 0.12));
  }
  inst.castShadow = true;
  grupo.add(inst);
  // Lucecitas cálidas en tres grupos para que parpadeen alternadas
  const mats = [0xffd27a, 0xffb3c1, 0xfff1d0].map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5 }));
  const geoLuz = new THREE.SphereGeometry(0.03, 8, 6);
  const n = Math.round(cantidad / 5);
  for (let i = 0; i < n; i++) {
    const p = curva.getPoint((i + 0.5) / n);
    const luz = new THREE.Mesh(geoLuz, mats[i % 3]);
    luz.position.set(p.x, p.y - grosor * 0.4, p.z + grosor * 0.5);
    grupo.add(luz);
  }
  grupo.userData.mats = mats;
  return grupo;
}

/** Guirnaldas en el borde delantero de la mesa, con lazos rosas. */
function construirGuirnaldas(escena, dist) {
  const puntos = [];
  const tramos = dist.vertical ? 2 : 3, x0 = -dist.anchoMesa / 2 - 0.02, x1 = -x0, yTop = -0.02, caida = 0.3, z = dist.zFrente + 0.04;
  for (let i = 0; i <= tramos * 8; i++) {
    const t = i / (tramos * 8);
    const x = x0 + (x1 - x0) * t;
    const local = (t * tramos) % 1;
    puntos.push(new THREE.Vector3(x, yTop - Math.sin(local * Math.PI) * caida, z + Math.sin(local * Math.PI) * 0.05));
  }
  const curva = new THREE.CatmullRomCurve3(puntos);
  const ramas = crearRamaje(curva, Math.round(42 * dist.anchoMesa), 0.12);
  escena.add(ramas);
  // Lazos en los puntos de enganche
  const matLazo = M.satinado(COLOR.rosa);
  for (let i = 0; i <= tramos; i++) {
    const x = x0 + ((x1 - x0) * i) / tramos;
    const grupoLazo = new THREE.Group();
    const geoLazada = new THREE.TorusGeometry(0.08, 0.025, 8, 20);
    for (const s of [-1, 1]) {
      const l = new THREE.Mesh(geoLazada, matLazo);
      l.position.set(s * 0.08, 0, 0);
      l.rotation.z = s * -Math.PI / 3;
      l.scale.y = 0.6;
      l.castShadow = true;
      grupoLazo.add(l);
    }
    for (const s of [-1, 1]) {
      const cinta = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.01), matLazo);
      cinta.position.set(s * 0.04, -0.1, 0);
      cinta.rotation.z = s * 0.3;
      grupoLazo.add(cinta);
    }
    grupoLazo.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), matLazo));
    grupoLazo.position.set(Math.max(x0 + 0.07, Math.min(x1 - 0.07, x)), -0.02, z + 0.06);
    escena.add(grupoLazo);
  }
  return {
    actualizar(t, brillo) {
      ramas.userData.mats.forEach((m, i) => { m.emissiveIntensity = 1.1 + Math.sin(t * 2.2 + i * 2.1) * 0.7 + brillo * 1.5; });
    },
  };
}

/** Pequeño árbol de Navidad con bolas, luces y estrella. */
function construirArbol(escena, dist) {
  const g = new THREE.Group();
  g.add(mallaSombra(new THREE.CylinderGeometry(0.2, 0.16, 0.22, 32), M.oro()).translateY(0.11));
  g.add(mallaSombra(new THREE.CylinderGeometry(0.05, 0.05, 0.15, 12), M.mate(0x6b4a3a)).translateY(0.27));
  const matVerde = new THREE.MeshStandardMaterial({ color: 0x356b52, roughness: 0.7, flatShading: true });
  const capas = [[0.44, 0.6, 0.55], [0.36, 0.55, 0.88], [0.28, 0.48, 1.18], [0.18, 0.4, 1.45]];
  for (const [r, h, y] of capas) {
    const cono = mallaSombra(new THREE.ConeGeometry(r, h, 14, 1), matVerde);
    cono.position.y = y;
    g.add(cono);
  }
  // Bolas de colores glam
  const colores = [0xe0b45e, 0xe8a7b1, 0x8e2440, 0xf3dfc0];
  const geoBola = new THREE.SphereGeometry(0.045, 14, 10);
  for (let i = 0; i < 26; i++) {
    const capa = capas[i % 4];
    const ang = i * 2.39;
    const alturaRel = 0.15 + ((i * 0.37) % 0.6);
    const y = capa[2] - capa[1] / 2 + alturaRel * capa[1];
    const radio = capa[0] * (1 - alturaRel) + 0.02;
    const mat = new THREE.MeshStandardMaterial({ color: colores[i % 4], metalness: 0.9, roughness: 0.2 });
    const bola = new THREE.Mesh(geoBola, mat);
    bola.position.set(Math.cos(ang) * radio, y, Math.sin(ang) * radio);
    g.add(bola);
  }
  // Luces en espiral
  const matLuces = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd27a, emissiveIntensity: 2 });
  const geoLuz = new THREE.SphereGeometry(0.022, 8, 6);
  for (let i = 0; i < 40; i++) {
    const t = i / 40;
    const y = 0.32 + t * 1.3;
    const radio = 0.5 * (1 - t) + 0.05;
    const luz = new THREE.Mesh(geoLuz, matLuces);
    luz.position.set(Math.cos(t * 24) * radio, y, Math.sin(t * 24) * radio);
    g.add(luz);
  }
  // Estrella dorada
  const forma = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.16 : 0.07;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) forma.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else forma.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const estrella = new THREE.Mesh(
    new THREE.ExtrudeGeometry(forma, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.01, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: 0xffd479, metalness: 1, roughness: 0.2, emissive: 0xffb84d, emissiveIntensity: 0.6 }),
  );
  estrella.geometry.center();
  estrella.position.y = 1.78;
  g.add(estrella);
  const luzEstrella = new THREE.PointLight(0xffc870, 1.5, 3, 2);
  luzEstrella.position.y = 1.7;
  g.add(luzEstrella);

  g.position.copy(dist.arbol);
  if (dist.vertical) g.scale.setScalar(0.85);
  escena.add(g);
  return {
    actualizar(t, brillo, quieto) {
      if (!quieto) estrella.rotation.y = t * 0.8;
      estrella.material.emissiveIntensity = 0.6 + brillo * 2 + Math.sin(t * 3) * 0.2;
      matLuces.emissiveIntensity = 1.6 + Math.sin(t * 4) * 0.5 + brillo * 2;
      luzEstrella.intensity = 1.5 + brillo * 5;
    },
  };
}

/** Trío de velas con llama parpadeante (detrás a la derecha). */
function construirVelas(escena, dist) {
  const g = new THREE.Group();
  const llamas = [];
  const matLlama = new THREE.MeshStandardMaterial({ color: 0xffd08a, emissive: 0xffa040, emissiveIntensity: 3 });
  [[0, 0.42, 0], [0.22, 0.3, 0.1], [-0.18, 0.24, 0.14]].forEach(([x, h, z]) => {
    g.add(mallaSombra(new THREE.CylinderGeometry(0.1, 0.11, 0.04, 24), M.oro()).translateX(x).translateZ(z).translateY(0.02));
    const vela = mallaSombra(new THREE.CylinderGeometry(0.07, 0.07, h, 24), M.satinado(0xfbf1e6));
    vela.position.set(x, 0.04 + h / 2, z);
    g.add(vela);
    const llama = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), matLlama);
    llama.scale.set(1, 2, 1);
    llama.position.set(x, 0.04 + h + 0.04, z);
    g.add(llama);
    llamas.push(llama);
  });
  const luz = new THREE.PointLight(0xffa24d, 1.2, 2.5, 2);
  luz.position.set(0, 0.7, 0.2);
  g.add(luz);
  g.position.copy(dist.velas);
  escena.add(g);
  return {
    actualizar(t, quieto) {
      if (quieto) return;
      llamas.forEach((l, i) => { l.scale.y = 2 + Math.sin(t * 13 + i * 3) * 0.25 + Math.sin(t * 7.3 + i) * 0.15; });
      luz.intensity = 1.1 + Math.sin(t * 11) * 0.15;
    },
  };
}

/** Textura de halo rosa-dorado (degradado radial). */
function crearTexturaHalo() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,215,150,0.85)');
  g.addColorStop(0.45, 'rgba(240,120,150,0.4)');
  g.addColorStop(1, 'rgba(255,170,190,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
