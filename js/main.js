// =====================================================================
//  ARRANQUE, LÓGICA DE FECHAS, MODAL Y VISTA DE CUADRÍCULA
//  Este archivo NO importa Three.js directamente: la escena 3D se carga
//  de forma dinámica. Así, si falla WebGL o el CDN, la vista de
//  cuadrícula sigue funcionando.
// =====================================================================
import { CONFIG } from './config.js';
import { DIAS, NOMBRES_TIPO } from './data.js';
import { crearIlustracion } from './illustrations.js';
import { AudioNavidad } from './audio.js';

const $ = (sel) => document.querySelector(sel);
const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MESES_DIC = 11; // diciembre (los meses de JavaScript empiezan en 0)

// ---------------------------------------------------------------------
//  Fecha actual (con opción de simular una fecha desde config.js)
// ---------------------------------------------------------------------
let desfaseFecha = 0;
if (CONFIG.fechaPruebas) {
  // 'AAAA-MM-DD' → ese día a las 10:00 (hora local). También acepta 'AAAA-MM-DDTHH:MM'.
  const texto = String(CONFIG.fechaPruebas);
  const simulada = new Date(texto.length === 10 ? `${texto}T10:00:00` : texto);
  if (!Number.isNaN(simulada.getTime())) desfaseFecha = simulada.getTime() - Date.now();
}
const ahora = () => new Date(Date.now() + desfaseFecha);

/**
 * Situación del calendario según la fecha local:
 *  - 'antes'   → todavía no es diciembre (todo bloqueado + cuenta atrás)
 *  - 'durante' → del 1 al 24 de diciembre
 *  - 'despues' → del 25 de diciembre al 31 de enero (todo abierto)
 */
function situacion(fecha = ahora()) {
  const mes = fecha.getMonth();
  const dia = fecha.getDate();
  const anio = fecha.getFullYear();
  if (mes === MESES_DIC && dia <= 24) return { fase: 'durante', diaActual: dia, anio };
  if (mes === MESES_DIC || mes === 0) return { fase: 'despues', diaActual: 25, anio };
  return { fase: 'antes', diaActual: 0, anio };
}

/** Estado de un día: 'bloqueado', 'disponible' u 'hoy'. */
function estadoDia(dia) {
  const s = situacion();
  if (s.fase === 'antes') return 'bloqueado';
  if (s.fase === 'despues') return 'disponible';
  if (dia < s.diaActual) return 'disponible';
  if (dia === s.diaActual) return 'hoy';
  return 'bloqueado';
}

// ---------------------------------------------------------------------
//  Textos personalizados
// ---------------------------------------------------------------------
const nombre = CONFIG.nombreDestinataria || 'Nombre';
function personalizar(texto = '') {
  return texto
    .replaceAll('{mensajeFinal}', CONFIG.mensajeFinal || '')
    .replaceAll('{nombre}', nombre)
    .replaceAll('{firma}', CONFIG.firma || '');
}

document.title = `Calendario de Adviento de ${nombre} ✨`;
$('#nombreCabecera').textContent = nombre;
$('#nombreCarga').textContent = nombre;

// ---------------------------------------------------------------------
//  Audio (solo arranca tras la primera interacción)
// ---------------------------------------------------------------------
const audio = new AudioNavidad({ activado: CONFIG.sonidoActivado, volumen: CONFIG.volumen });
const botonSonido = $('#botonSonido');
function pintarBotonSonido() {
  botonSonido.setAttribute('aria-label', audio.activado ? 'Silenciar sonido' : 'Activar sonido');
  botonSonido.title = audio.activado ? 'Silenciar sonido' : 'Activar sonido';
  botonSonido.classList.toggle('silenciado', !audio.activado);
}
pintarBotonSonido();
botonSonido.addEventListener('click', () => {
  audio.iniciar();
  audio.alternar();
  pintarBotonSonido();
});
const primeraInteraccion = () => {
  audio.iniciar();
  window.removeEventListener('pointerdown', primeraInteraccion);
  window.removeEventListener('keydown', primeraInteraccion);
};
window.addEventListener('pointerdown', primeraInteraccion);
window.addEventListener('keydown', primeraInteraccion);

// ---------------------------------------------------------------------
//  Aviso flotante (días bloqueados)
// ---------------------------------------------------------------------
let temporizadorAviso;
function mostrarAviso(texto) {
  const aviso = $('#aviso');
  aviso.textContent = texto;
  aviso.classList.add('visible');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove('visible'), 3200);
}

// ---------------------------------------------------------------------
//  Modal del día
// ---------------------------------------------------------------------
const modal = $('#modal');
const tarjeta = modal.querySelector('.modal__tarjeta');
let focoPrevio = null;
let diaAbierto = null;

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto != null) el.textContent = texto;
  return el;
}

function abrirModal(dia) {
  const datos = DIAS.find((d) => d.dia === dia);
  if (!datos) return;
  const esFinal = datos.tipo === 'final';
  diaAbierto = dia;
  focoPrevio = document.activeElement;

  modal.classList.toggle('modal--final', esFinal);
  modal.querySelector('.modal__ilustracion').innerHTML = crearIlustracion(datos.ilustracion, personalizar(datos.titulo));
  modal.querySelector('.modal__dia').textContent = `${dia} de diciembre`;
  modal.querySelector('.modal__tipo').textContent = NOMBRES_TIPO[datos.tipo] || '';
  modal.querySelector('.modal__tipo').dataset.tipo = datos.tipo;
  $('#modalTitulo').textContent = personalizar(datos.titulo);

  const cuerpo = modal.querySelector('.modal__cuerpo');
  cuerpo.replaceChildren();
  cuerpo.append(crear('p', 'modal__texto', personalizar(datos.texto)));
  if (datos.pasos?.length) {
    const bloque = crear('div', 'modal__bloque');
    bloque.append(crear('h3', null, 'Paso a paso'));
    const lista = crear('ol', 'modal__pasos');
    datos.pasos.forEach((p) => lista.append(crear('li', null, personalizar(p))));
    bloque.append(lista);
    cuerpo.append(bloque);
  }
  if (datos.consejo) {
    const bloque = crear('div', 'modal__bloque modal__consejo');
    const titulo = datos.tipo === 'producto' || datos.tipo === 'producto+mensaje' ? 'Cómo usarlo' : 'Truco extra';
    bloque.append(crear('h3', null, `✨ ${titulo}`), crear('p', null, personalizar(datos.consejo)));
    cuerpo.append(bloque);
  }
  const conFirma = ['mensaje', 'producto+mensaje', 'final'].includes(datos.tipo);
  modal.querySelector('.modal__firma').textContent = conFirma && CONFIG.firma ? `— ${CONFIG.firma}` : '';

  modal.hidden = false;
  document.body.classList.add('con-modal');
  // Forzamos un reflow para que la animación de entrada se vea
  void modal.offsetWidth;
  modal.classList.add('abierto');
  tarjeta.scrollTop = 0;
  modal.querySelector('.modal__cerrar').focus({ preventScroll: true });
}

function cerrarModal() {
  if (modal.hidden) return;
  const dia = diaAbierto;
  modal.classList.remove('abierto');
  document.body.classList.remove('con-modal');
  const fin = () => { modal.hidden = true; };
  if (reducirMovimiento) fin(); else setTimeout(fin, 250);
  if (escena && modo === '3d') {
    escena.cerrarDia(dia);
    if (dia === 24) escena.volverCamara();
  }
  diaAbierto = null;
  if (focoPrevio && document.contains(focoPrevio)) focoPrevio.focus({ preventScroll: true });
}

modal.addEventListener('click', (ev) => { if (ev.target.closest('[data-cerrar]')) cerrarModal(); });
document.addEventListener('keydown', (ev) => {
  if (modal.hidden) return;
  if (ev.key === 'Escape') { ev.preventDefault(); cerrarModal(); }
  // Mantener el foco dentro del modal
  if (ev.key === 'Tab') {
    const enfocables = [...tarjeta.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')];
    const primero = enfocables[0], ultimo = enfocables[enfocables.length - 1];
    if (ev.shiftKey && document.activeElement === primero) { ev.preventDefault(); ultimo.focus(); }
    else if (!ev.shiftKey && document.activeElement === ultimo) { ev.preventDefault(); primero.focus(); }
  }
});

// ---------------------------------------------------------------------
//  Selección de un día (desde 3D o cuadrícula)
// ---------------------------------------------------------------------
let ocupado = false;
async function seleccionarDia(dia) {
  if (ocupado || !modal.hidden) return;
  audio.iniciar();
  const estado = estadoDia(dia);
  if (estado === 'bloqueado') {
    audio.bloqueado();
    if (escena && modo === '3d') escena.animarBloqueado(dia);
    mostrarAviso(`Todavía no… vuelve el ${dia} de diciembre ✨`);
    return;
  }
  ocupado = true;
  try {
    if (dia === 24) {
      audio.final();
      if (escena && modo === '3d') await escena.secuenciaFinal();
      else lanzarConfetiCSS();
      abrirModal(24);
    } else {
      audio.abrir();
      if (escena && modo === '3d') {
        // El modal aparece mientras termina la animación del objeto
        const anim = escena.animarApertura(dia);
        await Promise.race([anim, new Promise((r) => setTimeout(r, reducirMovimiento ? 50 : 550))]);
      }
      abrirModal(dia);
    }
  } finally {
    ocupado = false;
  }
}

/** Confeti con HTML/CSS para la vista de cuadrícula. */
function lanzarConfetiCSS() {
  if (reducirMovimiento) return;
  const capa = crear('div', 'confeti');
  capa.setAttribute('aria-hidden', 'true');
  const colores = ['#e0b45e', '#f3dfc0', '#e8a7b1', '#f4c9cf', '#a83b56', '#fff6e0'];
  for (let i = 0; i < 90; i++) {
    const p = crear('span');
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = colores[i % colores.length];
    p.style.animationDelay = `${Math.random() * 1.2}s`;
    p.style.animationDuration = `${3 + Math.random() * 2.5}s`;
    p.style.setProperty('--giro', `${Math.random() > 0.5 ? '' : '-'}${360 + Math.random() * 540}deg`);
    capa.append(p);
  }
  document.body.append(capa);
  setTimeout(() => capa.remove(), 7000);
}

// ---------------------------------------------------------------------
//  Vista de cuadrícula (alternativa accesible y respaldo sin WebGL)
// ---------------------------------------------------------------------
const lista = $('#listaDias');
const ICONO_CANDADO = '<svg class="casilla__candado" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/><rect x="5" y="10" width="14" height="11" rx="2.5" fill="currentColor"/></svg>';

function pintarCuadricula() {
  const foco = document.activeElement?.dataset?.dia;
  lista.replaceChildren();
  for (const d of DIAS) {
    const estado = estadoDia(d.dia);
    const li = crear('li');
    const b = crear('button', `casilla casilla--${estado}`);
    b.type = 'button';
    b.dataset.dia = d.dia;
    const etiqueta = estado === 'bloqueado'
      ? `Día ${d.dia}, bloqueado hasta el ${d.dia} de diciembre`
      : `Día ${d.dia}${estado === 'hoy' ? ', hoy' : ''}: abrir`;
    b.setAttribute('aria-label', etiqueta);
    b.innerHTML = `
      <span class="casilla__arte" aria-hidden="true">${estado === 'bloqueado' ? '' : crearIlustracion(d.ilustracion, '')}</span>
      <span class="casilla__numero" aria-hidden="true">${d.dia}</span>
      ${estado === 'bloqueado' ? ICONO_CANDADO : ''}
      ${estado === 'hoy' ? '<span class="casilla__hoy" aria-hidden="true">Hoy</span>' : ''}`;
    b.addEventListener('click', () => seleccionarDia(d.dia));
    li.append(b);
    lista.append(li);
  }
  if (foco) lista.querySelector(`[data-dia="${foco}"]`)?.focus();
}

// ---------------------------------------------------------------------
//  Cambio de vista 3D ⇄ cuadrícula
// ---------------------------------------------------------------------
let escena = null;
let modo = '3d';
const botonVista = $('#botonVista');

function ponerModo(nuevo) {
  modo = nuevo;
  const cuadricula = nuevo === 'cuadricula';
  document.body.classList.toggle('modo-cuadricula', cuadricula);
  $('#vistaCuadricula').hidden = !cuadricula;
  $('#escena3d').hidden = cuadricula;
  $('#pista').hidden = cuadricula;
  botonVista.textContent = cuadricula ? 'Ver en 3D' : 'Ver como cuadrícula';
  botonVista.setAttribute('aria-pressed', String(cuadricula));
  if (cuadricula) {
    pintarCuadricula();
    escena?.pausar();
  } else {
    escena?.reanudar();
  }
}
botonVista.addEventListener('click', () => {
  ponerModo(modo === '3d' ? 'cuadricula' : '3d');
  if (modo === 'cuadricula') lista.querySelector('button')?.focus();
});

// ---------------------------------------------------------------------
//  Cuenta atrás y cambio de día a medianoche
// ---------------------------------------------------------------------
let claveActual = '';
function tic() {
  const s = situacion();
  const cuenta = $('#cuentaAtras');
  if (s.fase === 'antes') {
    const objetivo = new Date(s.anio, MESES_DIC, 1, 0, 0, 0);
    let resto = Math.max(0, Math.floor((objetivo - ahora()) / 1000));
    const d = Math.floor(resto / 86400); resto %= 86400;
    const h = Math.floor(resto / 3600); resto %= 3600;
    const m = Math.floor(resto / 60); const sg = resto % 60;
    const dos = (n) => String(n).padStart(2, '0');
    $('#cuentaDias').textContent = d;
    $('#cuentaEtiquetaDias').textContent = d === 1 ? 'día' : 'días';
    $('#cuentaReloj').textContent = `${dos(h)}:${dos(m)}:${dos(sg)}`;
    cuenta.hidden = false;
  } else {
    cuenta.hidden = true;
  }
  document.body.classList.toggle('con-cuenta', !cuenta.hidden);
  // ¿Ha cambiado el día? (por ejemplo, a medianoche) → actualizar todo
  const clave = `${s.fase}-${s.diaActual}`;
  if (clave !== claveActual) {
    const primera = claveActual === '';
    claveActual = clave;
    if (!primera) {
      escena?.actualizarEstados();
      if (modo === 'cuadricula') pintarCuadricula();
    }
  }
}
tic();
setInterval(tic, 1000);

// ---------------------------------------------------------------------
//  Arranque de la escena 3D (o cuadrícula si no hay WebGL)
// ---------------------------------------------------------------------
function soportaWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function ocultarCarga() {
  const carga = $('#carga');
  carga.classList.add('oculta');
  setTimeout(() => carga.remove(), 800);
}

async function iniciar() {
  const inicio = performance.now();
  // Esperamos a las fuentes para que los números de las etiquetas salgan con la tipografía bonita
  try {
    await Promise.race([
      Promise.all([document.fonts.load('700 64px "Playfair Display"'), document.fonts.ready]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch { /* sin fuentes: seguimos con la de respaldo */ }

  if (!soportaWebGL()) {
    sinTresD('Tu navegador no admite 3D, así que te mostramos el calendario en cuadrícula.');
  } else {
    try {
      const { crearEscena } = await import('./scene.js');
      escena = await crearEscena({
        contenedor: $('#escena3d'),
        dias: DIAS,
        obtenerEstado: estadoDia,
        alSeleccionar: seleccionarDia,
        reducirMovimiento,
      });
      ponerModo('3d');
    } catch (error) {
      console.error('No se pudo iniciar la escena 3D:', error);
      sinTresD('No se ha podido cargar la vista 3D, así que te mostramos el calendario en cuadrícula.');
    }
  }
  // Pantalla de carga visible al menos un instante, para que no "parpadee"
  const espera = Math.max(0, 700 - (performance.now() - inicio));
  setTimeout(ocultarCarga, espera);
}

function sinTresD(mensaje) {
  botonVista.hidden = true;
  ponerModo('cuadricula');
  const nota = $('#notaCuadricula');
  nota.textContent = mensaje;
  nota.hidden = false;
}

iniciar();
