// =====================================================================
//  MÚSICA Y EFECTOS DE SONIDO CON WEB AUDIO API
//  Todo se sintetiza en el navegador: no hay archivos de audio.
//  El audio solo arranca tras la primera interacción (norma de los navegadores).
// =====================================================================

// Frecuencia de una nota a partir de su número MIDI.
const freq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// Notas (MIDI) que usamos en la melodía.
const N = { C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71, C5: 72, D5: 74, E5: 76, F5: 77, G5: 79 };

// «Noche de paz» (dominio público) en compás de 6/8. Duraciones en corcheas.
const MELODIA = [
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['B4', 6], ['C5', 4], ['C5', 2], ['G4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2], ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['F5', 3], ['D5', 1], ['B4', 2], ['C5', 6], ['E5', 6],
  ['C5', 3], ['G4', 1], ['E4', 2], ['G4', 3], ['F4', 1], ['D4', 2], ['C4', 12],
  [null, 6], // pequeño silencio antes de repetir
];

// Acordes por compás (6 corcheas): notas MIDI graves.
const ACORDES = {
  C: [48, 55, 64], F: [41, 53, 57], G: [43, 50, 59],
};
const PROGRESION = ['C', 'C', 'C', 'C', 'G', 'G', 'C', 'C', 'F', 'F', 'C', 'C', 'F', 'F', 'C', 'C', 'G', 'G', 'C', 'C', 'C', 'G', 'C', 'C', 'C'];

const CORCHEA = 0.3; // segundos por corchea (tempo tranquilo)

export class AudioNavidad {
  constructor({ activado = true, volumen = 0.6 } = {}) {
    this.ctx = null;
    this.activado = activado;
    this.volumen = volumen;
    this.temporizador = null;
  }

  /** Crea el contexto de audio. Llamar dentro de un gesto del usuario. */
  iniciar() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();

    // Cadena: instrumentos → (seco + eco) → maestro → altavoces
    this.maestro = this.ctx.createGain();
    this.maestro.gain.value = this.activado ? this.volumen : 0;
    this.maestro.connect(this.ctx.destination);

    this.busMusica = this.ctx.createGain();
    this.busMusica.gain.value = 0.55;
    this.busEfectos = this.ctx.createGain();
    this.busEfectos.gain.value = 0.9;

    // Eco suave (delay con realimentación filtrada) para dar ambiente.
    const retardo = this.ctx.createDelay(1);
    retardo.delayTime.value = 0.36;
    const realim = this.ctx.createGain();
    realim.gain.value = 0.32;
    const filtro = this.ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 2400;
    const humedo = this.ctx.createGain();
    humedo.gain.value = 0.28;
    retardo.connect(filtro).connect(realim).connect(retardo);
    filtro.connect(humedo).connect(this.maestro);

    for (const bus of [this.busMusica, this.busEfectos]) {
      bus.connect(this.maestro);
      bus.connect(retardo);
    }

    this.ctx.resume();
    this.arrancarMusica();
  }

  /** Activa o silencia todo el sonido. Devuelve el nuevo estado. */
  alternar() {
    this.activado = !this.activado;
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.maestro.gain.cancelScheduledValues(t);
      this.maestro.gain.setTargetAtTime(this.activado ? this.volumen : 0, t, 0.08);
      if (this.ctx.state === 'suspended') this.ctx.resume();
    }
    return this.activado;
  }

  // -------------------------------------------------------------------
  //  Instrumentos
  // -------------------------------------------------------------------

  /** Campanita: seno + armónico agudo con caída rápida. */
  campana(midi, t, dur, vol = 0.18, destino = this.busMusica) {
    const c = this.ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.4, dur * 1.6));
    g.connect(destino);

    const o1 = c.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = freq(midi);
    const o2 = c.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = freq(midi + 12);
    const g2 = c.createGain();
    g2.gain.value = 0.18;
    const o3 = c.createOscillator();
    o3.type = 'sine';
    o3.frequency.value = freq(midi) * 4.2; // parcial inarmónico tipo celesta
    const g3 = c.createGain();
    g3.gain.setValueAtTime(0.08, t);
    g3.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);

    o1.connect(g);
    o2.connect(g2).connect(g);
    o3.connect(g3).connect(g);
    const fin = t + Math.max(0.5, dur * 1.7);
    for (const o of [o1, o2, o3]) { o.start(t); o.stop(fin); }
  }

  /** Colchón de acordes muy suave. */
  colchon(notas, t, dur) {
    const c = this.ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.5);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    g.connect(f).connect(this.busMusica);
    for (const n of notas) {
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.value = freq(n);
      o.detune.value = (Math.random() - 0.5) * 8;
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  }

  // -------------------------------------------------------------------
  //  Música en bucle (programación con antelación para que no se corte)
  // -------------------------------------------------------------------
  arrancarMusica() {
    // Convertimos la melodía en eventos con su instante de inicio (en corcheas).
    this.eventos = [];
    let pos = 0;
    for (const [nota, d] of MELODIA) {
      if (nota) this.eventos.push({ pos, midi: N[nota], d });
      pos += d;
    }
    this.longitud = pos;
    this.compases = Math.ceil(pos / 6);
    // Melodía y acordes llevan cada uno su propio "inicio de vuelta".
    this.inicioMelodia = this.ctx.currentTime + 0.4;
    this.inicioAcordes = this.inicioMelodia;
    this.indice = 0;
    this.compasProgramado = 0;
    const duracionVuelta = this.longitud * CORCHEA;

    const programar = () => {
      const ahora = this.ctx.currentTime;
      const horizonte = ahora + 0.6;
      // Notas de la melodía
      while (true) {
        if (this.indice >= this.eventos.length) {
          this.inicioMelodia += duracionVuelta; // nueva vuelta del bucle
          this.indice = 0;
        }
        const ev = this.eventos[this.indice];
        const t = this.inicioMelodia + ev.pos * CORCHEA;
        if (t > horizonte) break;
        if (t >= ahora - 0.05) this.campana(ev.midi, Math.max(t, ahora), ev.d * CORCHEA);
        this.indice++;
      }
      // Acordes por compás
      while (true) {
        if (this.compasProgramado >= this.compases) {
          this.inicioAcordes += duracionVuelta;
          this.compasProgramado = 0;
        }
        const t = this.inicioAcordes + this.compasProgramado * 6 * CORCHEA;
        if (t > horizonte) break;
        const acorde = ACORDES[PROGRESION[this.compasProgramado] || 'C'];
        if (t >= ahora - 0.05) this.colchon(acorde, Math.max(t, ahora), 6 * CORCHEA);
        this.compasProgramado++;
      }
    };
    programar();
    this.temporizador = setInterval(programar, 150);
  }

  // -------------------------------------------------------------------
  //  Efectos de sonido
  // -------------------------------------------------------------------

  /** Al abrir un día: arpegio ascendente brillante. */
  abrir() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.02;
    [N.C5, N.E5, N.G5, N.C5 + 12].forEach((n, i) => this.campana(n, t + i * 0.07, 0.5, 0.2, this.busEfectos));
    this.purpurina(t + 0.15, 0.6, 0.05);
  }

  /** Al pulsar un día bloqueado: dos notas graves y suaves. */
  bloqueado() {
    if (!this.ctx) return;
    const c = this.ctx;
    const t = c.currentTime + 0.02;
    [[N.E4, 0], [N.C4, 0.14]].forEach(([n, d]) => {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq(n), t + d);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.22, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
      o.connect(g).connect(this.busEfectos);
      o.start(t + d);
      o.stop(t + d + 0.35);
    });
  }

  /** Sorpresa final: fanfarria de campanas + purpurina. */
  final() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.05;
    const notas = [N.C5, N.E5, N.G5, N.C5 + 12, N.G5, N.C5 + 12, N.E5 + 12];
    notas.forEach((n, i) => this.campana(n, t + i * 0.12, 0.8, 0.2, this.busEfectos));
    this.colchon([48, 60, 64, 67], t, 3);
    this.purpurina(t + 0.2, 2.2, 0.07);
  }

  /** Ruido filtrado muy agudo con muchas notitas: sensación de brillo. */
  purpurina(t, dur, vol) {
    const c = this.ctx;
    for (let i = 0; i < 18; i++) {
      const tt = t + Math.random() * dur;
      this.campana(84 + Math.floor(Math.random() * 14), tt, 0.15, vol * (0.5 + Math.random() * 0.5), this.busEfectos);
    }
    const buffer = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const datos = buffer.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / datos.length, 2);
    const fuente = c.createBufferSource();
    fuente.buffer = buffer;
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 7000;
    const g = c.createGain();
    g.gain.value = vol * 0.35;
    fuente.connect(f).connect(g).connect(this.busEfectos);
    fuente.start(t);
  }
}
