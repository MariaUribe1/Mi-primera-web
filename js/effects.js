// =====================================================================
//  EFECTOS: nieve, destellos dorados y confeti de la sorpresa final
//  Pensados para ser ligeros: un único "Points" para cada efecto y un
//  InstancedMesh para el confeti.
// =====================================================================
import * as THREE from 'three';

/** Textura circular difuminada generada con canvas (para partículas). */
function texturaPunto(colorCentro = 'rgba(255,255,255,1)', colorBorde = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, colorCentro);
  g.addColorStop(0.35, colorCentro.replace(/[\d.]+\)$/, '0.7)'));
  g.addColorStop(1, colorBorde);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------------------------------------------------------------
//  NIEVE
// ---------------------------------------------------------------------
export function crearNieve(escena, { cantidad = 500, ancho = 14, alto = 8, fondo = 8, quieta = false } = {}) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(cantidad * 3);
  const vel = new Float32Array(cantidad);
  const fase = new Float32Array(cantidad);
  for (let i = 0; i < cantidad; i++) {
    pos[i * 3] = (Math.random() - 0.5) * ancho;
    pos[i * 3 + 1] = Math.random() * alto - 2;
    pos[i * 3 + 2] = (Math.random() - 0.5) * fondo + 1;
    vel[i] = 0.25 + Math.random() * 0.35;
    fase[i] = Math.random() * Math.PI * 2;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.06, map: texturaPunto(), transparent: true, depthWrite: false, opacity: 0.85, color: 0xffffff,
  });
  const puntos = new THREE.Points(geo, mat);
  puntos.frustumCulled = false;
  escena.add(puntos);

  let tiempo = 0;
  return {
    objeto: puntos,
    actualizar(dt) {
      if (quieta) return;
      tiempo += dt;
      for (let i = 0; i < cantidad; i++) {
        const k = i * 3;
        pos[k + 1] -= vel[i] * dt;
        pos[k] += Math.sin(tiempo * 0.8 + fase[i]) * 0.12 * dt;
        if (pos[k + 1] < -2) {
          pos[k + 1] = alto - 2;
          pos[k] = (Math.random() - 0.5) * ancho;
        }
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

// ---------------------------------------------------------------------
//  DESTELLOS DORADOS (shader propio para que cada punto parpadee)
// ---------------------------------------------------------------------
export function crearDestellos(escena, { cantidad = 80, centro = new THREE.Vector3(0, 1.2, 0), radio = 4, quietos = false } = {}) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(cantidad * 3);
  const fase = new Float32Array(cantidad);
  const tam = new Float32Array(cantidad);
  for (let i = 0; i < cantidad; i++) {
    pos[i * 3] = centro.x + (Math.random() - 0.5) * radio * 2;
    pos[i * 3 + 1] = centro.y + (Math.random() - 0.3) * radio;
    pos[i * 3 + 2] = centro.z + (Math.random() - 0.5) * radio;
    fase[i] = Math.random() * Math.PI * 2;
    tam[i] = 0.5 + Math.random();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('fase', new THREE.BufferAttribute(fase, 1));
  geo.setAttribute('tam', new THREE.BufferAttribute(tam, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTiempo: { value: 0 },
      uEscala: { value: window.innerHeight / 2 },
      uIntensidad: { value: 1 },
      uMapa: { value: texturaPunto('rgba(255,236,180,1)') },
    },
    vertexShader: /* glsl */ `
      attribute float fase;
      attribute float tam;
      uniform float uTiempo;
      uniform float uEscala;
      varying float vBrillo;
      void main() {
        vec3 p = position;
        p.y += sin(uTiempo * 0.4 + fase) * 0.12;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vBrillo = pow(0.5 + 0.5 * sin(uTiempo * 2.0 + fase * 3.0), 3.0);
        gl_PointSize = tam * (0.05 + 0.07 * vBrillo) * uEscala / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMapa;
      uniform float uIntensidad;
      varying float vBrillo;
      void main() {
        vec4 t = texture2D(uMapa, gl_PointCoord);
        // Destello en cruz: dos franjas finas sobre el círculo
        vec2 d = abs(gl_PointCoord - 0.5);
        float cruz = max(1.0 - smoothstep(0.0, 0.05, d.x), 1.0 - smoothstep(0.0, 0.05, d.y)) * (1.0 - length(gl_PointCoord - 0.5) * 2.0);
        float a = (t.a * 0.7 + cruz) * (0.25 + 0.75 * vBrillo) * uIntensidad;
        gl_FragColor = vec4(vec3(1.0, 0.86, 0.55) * (0.8 + cruz), a);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const puntos = new THREE.Points(geo, mat);
  puntos.frustumCulled = false;
  escena.add(puntos);

  return {
    objeto: puntos,
    material: mat,
    actualizar(dt, alto) {
      if (!quietos) mat.uniforms.uTiempo.value += dt;
      if (alto) mat.uniforms.uEscala.value = alto / 2;
    },
  };
}

// ---------------------------------------------------------------------
//  CONFETI (sorpresa final del día 24)
// ---------------------------------------------------------------------
export function crearConfeti(escena, { cantidad = 260 } = {}) {
  const geo = new THREE.PlaneGeometry(0.06, 0.035);
  const mat = new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide });
  const malla = new THREE.InstancedMesh(geo, mat, cantidad);
  malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  malla.frustumCulled = false;
  malla.visible = false;
  const colores = [0xe0b45e, 0xf3dfc0, 0xe8a7b1, 0xf4c9cf, 0xa83b56, 0xfff6e0];
  const c = new THREE.Color();
  for (let i = 0; i < cantidad; i++) malla.setColorAt(i, c.set(colores[i % colores.length]));
  escena.add(malla);

  const piezas = Array.from({ length: cantidad }, () => ({
    p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), vr: new THREE.Vector3(),
  }));
  const ayuda = new THREE.Object3D();
  let vida = 0;

  return {
    objeto: malla,
    /** Lanza el confeti desde un punto (por ejemplo, el árbol). */
    lanzar(origen = new THREE.Vector3(0, 3, 0)) {
      vida = 7;
      malla.visible = true;
      for (const pz of piezas) {
        pz.p.set(origen.x + (Math.random() - 0.5) * 5, origen.y + Math.random() * 2.5, origen.z + (Math.random() - 0.5) * 3);
        pz.v.set((Math.random() - 0.5) * 0.6, -0.4 - Math.random() * 0.6, (Math.random() - 0.5) * 0.4);
        pz.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        pz.vr.set(Math.random() * 6 - 3, Math.random() * 6 - 3, Math.random() * 6 - 3);
      }
    },
    actualizar(dt) {
      if (vida <= 0) return;
      vida -= dt;
      const escalaFinal = Math.min(1, vida); // se desvanece al final encogiendo
      piezas.forEach((pz, i) => {
        pz.p.addScaledVector(pz.v, dt);
        pz.p.x += Math.sin(vida * 2 + i) * 0.15 * dt;
        pz.r.x += pz.vr.x * dt;
        pz.r.y += pz.vr.y * dt;
        pz.r.z += pz.vr.z * dt;
        ayuda.position.copy(pz.p);
        ayuda.rotation.copy(pz.r);
        ayuda.scale.setScalar(escalaFinal);
        ayuda.updateMatrix();
        malla.setMatrixAt(i, ayuda.matrix);
      });
      malla.instanceMatrix.needsUpdate = true;
      if (vida <= 0) malla.visible = false;
    },
  };
}
