import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const SW_TEMPLATE = fileURLToPath(new URL('./src/sw.js', import.meta.url));

/**
 * Emite dist/sw.js a partir de src/sw.js con la lista de ficheros del build y un id
 * derivado de su contenido, para que el modo offline funcione desde la primera visita
 * y cada versión nueva invalide la caché anterior.
 */
function piMasterServiceWorker() {
  return {
    name: 'pi-master-sw',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const files = Object.values(bundle)
        .filter((item) => !item.fileName.endsWith('.map'))
        .sort((a, b) => a.fileName.localeCompare(b.fileName));
      const hash = createHash('sha256');
      files.forEach((item) => hash.update(item.fileName).update(item.type === 'chunk' ? item.code : item.source));
      const buildId = hash.digest('hex').slice(0, 12);
      const precache = files.map((item) => `./${item.fileName}`);

      const source = readFileSync(SW_TEMPLATE, 'utf8')
        .replace(/__BUILD_ID__/g, JSON.stringify(buildId))
        .replace(/__PRECACHE__/g, JSON.stringify(precache));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

// base: './' permite desplegar la build en cualquier subcarpeta (GitHub Pages),
// y también cargarla desde archivos locales (Tauri en escritorio, Capacitor en Android).
export default defineConfig({
  base: './',
  plugins: [react(), piMasterServiceWorker()],
  server: {
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'node',
  },
});
