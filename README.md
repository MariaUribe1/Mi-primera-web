# 🎄 Calendario de Adviento de maquillaje en 3D

Un tocador navideño en 3D con **24 objetos de maquillaje**, uno por cada día del 1 al 24 de diciembre. Cada objeto esconde un producto, un mensaje personal o un truco de maquillaje. El día 24 trae una sorpresa final.

- Hecho solo con **HTML, CSS y JavaScript** (sin instalar nada ni compilar).
- El 3D usa **Three.js** cargado desde internet (CDN).
- Las ilustraciones, los objetos 3D, la música y los sonidos se generan con código: no hay imágenes ni audios externos.
- Funciona en móvil y en ordenador. Incluye una **vista de cuadrícula** accesible, que se usa sola si el navegador no admite 3D.

---

## 📁 Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página principal |
| `css/styles.css` | Colores, tipografías y diseño |
| `js/config.js` | ✏️ **Nombre, firma y mensaje final** (lo que vas a cambiar) |
| `js/data.js` | ✏️ **Contenido de los 24 días** |
| `js/main.js` | Arranque, fechas, modal y cuadrícula |
| `js/scene.js` | Escena 3D, cámara, luces y clics |
| `js/objects.js` | Los 24 objetos de maquillaje en 3D |
| `js/illustrations.js` | Las ilustraciones de cada día |
| `js/audio.js` | Música y efectos de sonido |
| `js/effects.js` | Nieve, destellos y confeti |

---

## 1. ✏️ Cambiar el nombre y los textos

### Nombre, firma y mensaje final → `js/config.js`

Abre `js/config.js` con cualquier editor de texto (por ejemplo, el Bloc de notas o VS Code) y cambia lo que está **entre comillas**:

```js
nombreDestinataria: 'Nombre',   // ← el nombre de la persona que recibe el regalo
firma: 'Con cariño',            // ← quién lo regala, por ejemplo 'Con cariño, Ane'
mensajeFinal: '…',              // ← el mensaje especial del día 24
```

- El nombre aparece en el título de la pestaña, en la cabecera y en los mensajes que usan `{nombre}`.
- Respeta las comillas simples `' '` y la coma del final de cada línea.
- Si tu texto lleva un apóstrofo (`'`), escríbelo así: `\'`.

### Los 24 días → `js/data.js`

Cada día es un bloque como este:

```js
{
  dia: 2,
  tipo: 'mensaje',                 // 'producto', 'mensaje', 'consejo', 'look' o 'producto+mensaje'
  titulo: 'Para ti, {nombre}',
  texto: 'Texto principal del día…',
  consejo: 'Opcional: consejo de uso o truco extra',
  pasos: ['Opcional', 'lista', 'de pasos'],
  objeto: 'polvera',               // objeto 3D (mejor no cambiarlo)
  ilustracion: 'polvera',          // dibujo del modal
},
```

- Cambia `titulo`, `texto`, `consejo` y `pasos` como quieras. `consejo` y `pasos` son opcionales: si no los quieres, borra esa línea entera.
- `{nombre}` se cambia solo por el nombre de `config.js`.
- Ilustraciones disponibles: `pintalabios`, `polvera`, `perfume`, `paleta`, `mascara`, `pintaunas`, `brochas`, `colorete`, `iluminador`, `esponja`, `crema`, `serum`, `ojo`, `labios`, `tubo`, `espejo`, `neceser`, `regalo`, `carta`, `arbol`, `base`, `bruma` y `estrella`.

### Probar otro día antes de regalarlo

En `js/config.js` hay una opción solo para pruebas:

```js
fechaPruebas: '2026-12-10',   // simula que hoy es el 10 de diciembre
```

Así puedes ver cómo queda cualquier día, la cuenta atrás (pon una fecha de noviembre) o la sorpresa final (pon `'2026-12-24'`).

> ⚠️ **Muy importante:** antes de compartir el enlace, vuelve a dejarlo en `fechaPruebas: null,` para que use la fecha real.

### Cómo funcionan las fechas

- **Antes del 1 de diciembre:** todo está bloqueado y aparece una cuenta atrás.
- **Del 1 al 24 de diciembre:** se abren el día de hoy (que brilla) y los anteriores. Los días futuros se ven atenuados y con candado.
- **Del 25 de diciembre al 31 de enero:** todo abierto, para volver a verlo cuando quiera.
- Se usa la fecha del dispositivo de quien lo abre. No se guarda qué casillas se han abierto.

---

## 2. 💻 Probarlo en tu ordenador

Los módulos de JavaScript **no funcionan si abres `index.html` con doble clic** (el navegador lo bloquea por seguridad). Necesitas un servidor local sencillo. La forma más fácil:

### Opción A: VS Code + Live Server (recomendada)

1. Instala [Visual Studio Code](https://code.visualstudio.com/) (gratis).
2. Abre VS Code → icono de **Extensiones** (los cuatro cuadraditos de la izquierda) → busca **Live Server** (de Ritwick Dey) → **Instalar**.
3. **Archivo → Abrir carpeta…** y elige la carpeta del calendario.
4. Haz clic derecho sobre `index.html` → **Open with Live Server**.
5. Se abrirá el navegador con el calendario (en una dirección tipo `http://127.0.0.1:5500`). Cada vez que guardes un cambio, se recarga solo.

### Opción B: con Python (si ya lo tienes instalado)

Abre una terminal dentro de la carpeta del calendario y ejecuta:

```bash
python -m http.server 8000
```

Después abre `http://localhost:8000` en el navegador.

> Necesitas conexión a internet: Three.js y las tipografías se descargan de internet.

---

## 3. 🌐 Publicarlo en GitHub Pages (enlace para regalar)

### Paso 1: crear el repositorio

1. Entra en [github.com](https://github.com) e inicia sesión (o crea una cuenta gratuita).
2. Arriba a la derecha, pulsa **+** → **New repository**.
3. Ponle un nombre, por ejemplo `calendario-adviento`.
4. Marca **Public** (GitHub Pages gratis necesita repositorio público).
5. Pulsa **Create repository**.

> Ten en cuenta que, al ser público, cualquiera con el enlace al repositorio podría leer los textos de `data.js`.

### Paso 2: subir los archivos

1. En la página del repositorio recién creado, pulsa **uploading an existing file** (o **Add file → Upload files**).
2. Arrastra **todo el contenido** de la carpeta: `index.html`, `README.md`, `.nojekyll` y las carpetas `css` y `js`.
   - `index.html` tiene que quedar en la raíz del repositorio, no dentro de otra carpeta.
   - `.nojekyll` es un archivo oculto: si no lo ves al arrastrar, no pasa nada, la web funciona igual.
3. Abajo, pulsa **Commit changes**.

### Paso 3: activar GitHub Pages

1. En el repositorio, ve a **Settings** (Configuración) → en el menú de la izquierda, **Pages**.
2. En **Build and deployment → Source**, elige **Deploy from a branch**.
3. En **Branch**, elige `main` y la carpeta `/ (root)`. Pulsa **Save**.
4. Espera uno o dos minutos y recarga la página. Arriba aparecerá:
   **Your site is live at `https://TU-USUARIO.github.io/calendario-adviento/`**
5. ¡Ese es el enlace para regalar! 🎁

### Hacer cambios después de publicarlo

Edita el archivo en GitHub (abre el archivo → icono del lápiz → cambia el texto → **Commit changes**) o vuelve a subirlo. En un par de minutos la web se actualiza. Si no ves el cambio, recarga con `Ctrl + F5` (o `Cmd + Shift + R` en Mac).

---

## ✨ Detalles de uso

- **Girar:** arrastrar con el dedo o el ratón. **Acercar:** pellizcar o usar la rueda del ratón (con límites para no perder la escena).
- **Abrir un día:** tocar el objeto o su número.
- **Sonido:** empieza con el primer toque (los navegadores no permiten sonido automático). El botón del altavoz lo silencia o lo activa.
- **Ver como cuadrícula:** vista 2D más sencilla, manejable con teclado (Tab y Enter). El modal se cierra con **Esc** o con el botón.
- Si el dispositivo tiene activado "reducir movimiento", las animaciones se simplifican.
