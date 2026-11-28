import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' permite desplegar la build en cualquier subcarpeta (GitHub Pages, Netlify, etc.)
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
  },
});
