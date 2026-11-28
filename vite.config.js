import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Sustituye __BUILD_ID__ en dist/sw.js para que cada despliegue use una caché nueva
// y los usuarios con la PWA instalada reciban la actualización.
function swBuildId() {
  let outDir = 'dist';
  return {
    name: 'sw-build-id',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const file = resolve(outDir, 'sw.js');
      if (!existsSync(file)) return;
      const id = Date.now().toString(36);
      writeFileSync(file, readFileSync(file, 'utf8').replaceAll('__BUILD_ID__', id));
    },
  };
}

// base: './' permite desplegar la build en cualquier subcarpeta (GitHub Pages),
// y también cargarla desde archivos locales (Tauri en escritorio, Capacitor en Android).
export default defineConfig({
  base: './',
  plugins: [react(), swBuildId()],
  server: {
    port: 5173,
    strictPort: true,
  },
});
