# π pi-master

PWA multiplataforma (PC, tablet y móvil) para **aprender y memorizar los 1.000 primeros decimales de π**, con estética **Soft Neo-Brutalism / Tactile 2.5D**: bordes negros duros, sombras sólidas sin difuminado y colores planos.

Stack: **Vite + React 18 (JavaScript) + CSS puro modular**. Sin Tailwind, sin librerías de componentes.

---

## Estructura

```
pi-master/
├── index.html                  # Google Fonts, metas PWA, manifest
├── package.json
├── vite.config.js              # incluye el plugin que genera dist/sw.js
├── eslint.config.js / .prettierrc.json
├── .github/workflows/ci.yml    # lint + formato + tests + build
├── .gitignore
├── public/
│   ├── manifest.json           # instalación como app
│   ├── icon.svg                # icono vectorial
│   ├── icon-192.png            # iconos PNG (Android / iOS)
│   └── icon-512.png
└── src/
    ├── sw.js                   # plantilla del service worker (modo offline)
    ├── main.jsx                # arranque + registro del service worker
    ├── App.jsx                 # orquestación: tema, sonido, teclado, modales
    ├── App.css                 # layout global 100dvh
    ├── styles/
    │   ├── theme.css           # paleta en variables CSS + variantes azules
    │   └── brutalism.css       # .btn-3d .card-3d .input-3d .badge-3d
    ├── data/
    │   └── piDigits.js         # 1.000 decimales verificados
    ├── hooks/
    │   ├── trainerEngine.js    # motor puro: reducer, reglas del récord, sonidos
    │   ├── trainerEngine.test.js
    │   └── usePiTrainer.js     # hook React: persistencia, reloj, efectos
    ├── utils/
    │   ├── soundEngine.js      # sintetizador Web Audio + vibración
    │   ├── storage.js          # localStorage seguro
    │   └── ranks.js            # rangos / medallas
    └── components/
        ├── Header.jsx / .css           # logo, variantes, estudio, teclado, mute
        ├── CollapsibleStats.jsx / .css # stats plegables (modo zen)
        ├── PiDisplay.jsx / .css        # visor con bloques de 5 y autoscroll
        ├── ControlsBar.jsx / .css      # modo, fantasma, ir a #N, pista
        ├── MobileNumpad.jsx / .css     # teclado táctil 3×4 (onPointerDown)
        ├── StudyModal.jsx / .css       # chuleta de 1.000 decimales
        ├── FailureCard.jsx / .css      # tarjeta de fallo / victoria
        └── Icons.jsx                   # iconos SVG en línea
```

---

## Instalación y arranque

Requisitos: **Node.js 18 o superior** (recomendado 20/22) y **Git**.

Windows (PowerShell), con el proyecto descomprimido en `C:\MisProyectosLocal\pi-master`:

```powershell
cd C:\MisProyectosLocal\pi-master
npm install
npm run dev
```

Abre `http://localhost:5173`.

Para probarlo en el móvil dentro de la misma red Wi-Fi:

```powershell
npm run dev:host
```

Abre en el teléfono la URL `Network:` que muestra la terminal (por ejemplo `http://192.168.1.20:5173`).

Build de producción (con service worker y modo offline):

```powershell
npm run build
npm run preview
```

> El service worker sólo se registra en producción. Se genera en cada build con la lista de ficheros
> (modo offline desde la primera visita) y una caché nueva por versión. Las fuentes de Google se cachean
> al primer uso con conexión; sin ella se usa la fuente del sistema.
> Para instalar la app en el móvil
> ("Añadir a pantalla de inicio") se necesita HTTPS: despliega `dist/` en Netlify,
> Vercel, Cloudflare Pages o GitHub Pages.

---

## Publicación multiplataforma (gratis)

Un único código React sirve para las tres plataformas:

| Plataforma                               | Cómo se obtiene                                                                                     | Coste |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- | ----- |
| **Web**                                  | GitHub Pages, desplegado automáticamente en cada push a `main` (`.github/workflows/deploy-web.yml`) | 0 €   |
| **Móvil (Android / iOS)**                | Abrir la web y "Añadir a pantalla de inicio" (PWA, funciona offline)                                | 0 €   |
| **Android APK**                          | Capacitor (`android/`), compilado en GitHub Actions y subido a Releases                             | 0 €   |
| **Escritorio (Windows / macOS / Linux)** | Instalar la PWA desde Chrome/Edge, o los instaladores Tauri (`src-tauri/`) de Releases              | 0 €   |

URL de la web: `https://vvillalbamartinez1501-glitch.github.io/pi-master/`

### Publicar una nueva versión de escritorio + Android

1. Sube el número de versión en `package.json` (Tauri lo lee de ahí).
2. Crea y sube una etiqueta:

```powershell
git tag v0.1.0
git push origin v0.1.0
```

El workflow `.github/workflows/release.yml` crea la release y adjunta `.msi`/`.exe` (Windows),
`.dmg` (macOS), `.AppImage`/`.deb` (Linux) y `Pi-Master-vX.Y.Z.apk` (Android).

> Los instaladores no están firmados (la firma de código es de pago): Windows mostrará
> SmartScreen ("Más información → Ejecutar de todas formas"), macOS pedirá abrirla con
> clic derecho → Abrir, y Android pedirá permitir la instalación de orígenes desconocidos.

### Desarrollo local de las apps nativas (opcional)

- Escritorio: requiere [Rust](https://rustup.rs). `npm run desktop:dev` / `npm run desktop:build`.
- Android: requiere Android Studio. `npm run android:sync` y luego `npm run android:open`.
- Iconos: se generan a partir de `public/icon-512.png` con `npx tauri icon public/icon-512.png -o src-tauri/icons`
  (los de Android están en `resources/android-icons/` y se copian a `android/app/src/main/res/`).

---

## Calidad

```powershell
npm test              # tests del motor (Vitest)
npm run lint          # ESLint
npm run format        # Prettier (format:check sólo comprueba)
```

GitHub Actions ejecuta lint, formato, tests y build en cada push a `main` y en cada PR.

---

## Funcionalidades

| Función                | Detalle                                                                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Visor con chunking** | `3.` fijo + bloques de 5 dígitos; el cursor se mantiene centrado con desplazamiento suave.                                          |
| **Supervivencia**      | Un fallo detiene la partida y muestra los **10 dígitos correctos siguientes** para memorizarlos.                                    |
| **Práctica libre**     | El fallo se marca en rojo (se muestra el dígito correcto) y se sigue escribiendo.                                                   |
| **Modo Estudio**       | Los 1.000 decimales en filas de 25 (5 bloques × 5), por tramos de 250, con botón "Practicar" en cada fila.                          |
| **Pista +1**           | Rellena el siguiente dígito (amarillo). No rompe la racha, pero tampoco la suma.                                                    |
| **Fantasma +5**        | Muestra en gris claro los próximos 5 dígitos como guía.                                                                             |
| **Ir a #N**            | Empieza en cualquier decimal (1–1000); los anteriores aparecen atenuados.                                                           |
| **Stats plegables**    | Racha, récord (persistente), velocidad (díg/min), precisión y rango.                                                                |
| **Sonido y háptica**   | Una nota por dígito (pentatónica de Do), tono grave al fallar, arpegio cada 50 aciertos y al batir el récord. Vibración en Android. |
| **Variantes azules**   | Cobalto, Eléctrico y Océano; se guardan en `localStorage`.                                                                          |

### Atajos de teclado (escritorio)

| Tecla   | Acción                   |
| ------- | ------------------------ |
| `0`–`9` | Introducir dígito        |
| `H`     | Pista (+1 dígito)        |
| `F`     | Activar/ocultar fantasma |
| `R`     | Reiniciar la partida     |
| `Enter` | Reintentar tras un fallo |
| `Esc`   | Cerrar el Modo Estudio   |

### Rangos

Novato 0 · **Aprendiz 10** · **Calculista 50** · **Maestro 100** · **Sabio 500** · **Leyenda 1000** (según tu récord personal).

El **récord** cuenta en **ambos modos** (Supervivencia y Libre), empezando en el **decimal #1** y **sin ayudas** (ni pistas ni dígitos fantasma). En Libre los fallos no lo anulan (sólo reinician la racha); en Supervivencia sí, aunque queden vidas. En cualquier otra partida ("Ir a #N", usar una pista, activar el fantasma o fallar en Supervivencia) el visor muestra el aviso _No cuenta para el récord_.

### Móvil

- El layout usa `100dvh`: cabecera, visor y teclado caben sin scroll de página.
- Durante el entrenamiento nunca se usa un `<input>`, así que el teclado del sistema no se abre.
- El teclado táctil aparece solo en pantallas táctiles; en escritorio se abre con el botón **Teclado**.
- Las teclas usan `onPointerDown` (sin el retraso de 300 ms del click) y la clase `.is-pressed` para que la animación de pulsado se vea al instante.
- Tras un fallo el teclado táctil se oculta para que la tarjeta de fallo tenga todo el espacio.

---

## Personalizar los colores

Todos los colores viven en **`src/styles/theme.css`**.

### 1. Cambiar la paleta de una variante

```css
:root[data-theme='cobalto'] {
  --bg-canvas: #dbeafe; /* fondo de la página */
  --bg-card: #ffffff; /* tarjetas */
  --bg-card-alt: #eff6ff; /* tarjetas secundarias */
  --bg-inset: #bfdbfe; /* zonas hundidas, fondo de la tarjeta de fallo */
  --color-primary: #2563eb; /* botones principales, cursor, "3." */
  --color-secondary: #1e3a8a; /* interruptores activos, detalles */
  --color-success: #22c55e;
  --color-error: #ef4444;
  --color-warning: #facc15; /* pista, rango */
  --text-main: #0b1220;
  --text-ghost: #94a3b8; /* dígitos fantasma */
}
```

Las variantes `electrico` y `oceano` sólo sobrescriben las variables que cambian; el resto se hereda de `cobalto`.

### 2. Añadir una variante nueva

1. En `theme.css`, crea el bloque:

   ```css
   :root[data-theme='menta'] {
     --bg-canvas: #d1fae5;
     --bg-card-alt: #ecfdf5;
     --bg-inset: #a7f3d0;
     --color-primary: #059669;
     --color-primary-hover: #047857;
     --color-secondary: #064e3b;
     --text-ghost: #86a99a;
   }
   ```

2. En `src/App.jsx`, añádela a `THEMES`:

   ```js
   { id: 'menta', label: 'Menta', swatch: '#059669', meta: '#059669' },
   ```

Aparecerá automáticamente en el selector de la cabecera.

### 3. Física 2.5D

Grosores de borde, sombras y radios están en los tokens comunes de `theme.css` (`--border-thick`, `--shadow-md`, `--shadow-lg`, `--radius`…). Las reglas de interacción (hover, active, focus) están en `src/styles/brutalism.css`.

---

## Verificación de los decimales

`src/data/piDigits.js` se generó con aritmética entera exacta (fórmula de Machin) y se comprobó contra una segunda fórmula independiente (Gauss). Los 1.000 decimales empiezan por `14159 26535…` y terminan en `…21642 01989`.
