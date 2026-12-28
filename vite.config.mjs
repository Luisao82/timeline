/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Mismo puerto que usaba create-react-app (npm start -> http://localhost:3000).
  server: {
    port: 3000,
  },
  build: {
    // Salida en build/, como antes.
    outDir: 'build',
    // Vite 8 usa por defecto 'baseline-widely-available' (desde chrome111), que es
    // mas moderno que el build de CRA (browserslist ">0.2%, not dead"). Se fija un
    // objetivo mas amplio para no dejar fuera a navegadores que antes funcionaban.
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
  },
  test: {
    environment: 'jsdom',
    // Permite describe/test/expect sin importarlos, como en Jest/CRA.
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
