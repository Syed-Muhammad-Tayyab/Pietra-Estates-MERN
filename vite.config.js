import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React app lives in client/ and builds to dist/ (served by Vercel or by `npm start`).
const API = `http://localhost:${process.env.PORT || 5050}`;

export default defineConfig({
  root: 'client',
  publicDir: 'public',
  plugins: [react()],
  build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 900 },
  server: {
    port: 5173,
    open: true,
    proxy: { '/api': { target: API, changeOrigin: true } },
  },
  preview: { port: 4173, proxy: { '/api': { target: API, changeOrigin: true } } },
});
