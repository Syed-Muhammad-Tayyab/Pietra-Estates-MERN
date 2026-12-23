import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React app lives in client/ and builds to dist/ (served by Vercel or by `npm start`).
const API = `http://localhost:${process.env.PORT || 5050}`;
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const demo = (f) => path.join(ROOT, 'client', 'pages-demo', f);

// `npm run build:pages` (vite --mode pages) makes the GitHub Pages version: a static site under
// /Pietra-Estates-MERN/ whose API runs in the browser. Vercel and local builds are not affected.
const pagesAliases = [
  { find: /^express$/, replacement: demo('express.js') },
  { find: /^express-rate-limit$/, replacement: demo('rate-limit.js') },
  { find: /^(dotenv\/config|jsonwebtoken|multer|node:crypto|node:fs|node:path)$/, replacement: demo('shims.js') },
  { find: /^.*\/lib\/factsheet\.js$/, replacement: demo('factsheet.js') },
];

// GitHub Pages has no rewrites: give each public route its own index.html, plus a 404.html
// fallback so every other link (admin, viewing references…) still opens the app.
// The PDF fact sheets are rendered here too, by the real server code.
function pagesFiles() {
  return {
    name: 'pietra-pages-files',
    apply: 'build',
    async closeBundle() {
      const { residences } = await import('./server/seed/data.js');
      const { loadImage, writeFactSheet } = await import('./server/lib/factsheet.js');
      const dist = path.join(ROOT, 'dist');
      const html = fs.readFileSync(path.join(dist, 'index.html'));
      const routes = ['residences', 'tour', 'viewing', 'login', 'register', 'account', 'admin', 'admin/residences', 'admin/viewings', 'admin/leads', 'admin/users', ...residences.map((r) => `residences/${r.slug}`)];
      for (const r of routes) {
        fs.mkdirSync(path.join(dist, r), { recursive: true });
        fs.writeFileSync(path.join(dist, r, 'index.html'), html);
      }
      fs.writeFileSync(path.join(dist, '404.html'), html);
      fs.writeFileSync(path.join(dist, '.nojekyll'), '');
      fs.mkdirSync(path.join(dist, 'factsheets'), { recursive: true });
      for (const r of residences) {
        const cover = await loadImage(r.cover);
        await new Promise((ok, fail) => {
          const out = fs.createWriteStream(path.join(dist, 'factsheets', `${r.slug}.pdf`));
          out.on('finish', ok).on('error', fail);
          writeFactSheet(out, r, cover);
        });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages';
  return {
    root: 'client',
    publicDir: 'public',
    base: pages ? process.env.PAGES_BASE || '/Pietra-Estates-MERN/' : '/',
    plugins: [react(), pages && pagesFiles()],
    resolve: { alias: pages ? pagesAliases : [] },
    define: {
      __PAGES__: JSON.stringify(pages),
      ...(pages ? { 'process.env': JSON.stringify({ JWT_SECRET: 'browser-demo' }) } : {}),
    },
    build: { outDir: '../dist', emptyOutDir: true, chunkSizeWarningLimit: 900 },
    server: {
      port: 5173,
      open: true,
      proxy: { '/api': { target: API, changeOrigin: true } },
    },
    preview: { port: 4173, proxy: { '/api': { target: API, changeOrigin: true } } },
  };
});
