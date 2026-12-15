// Local server: `npm run dev` (with Vite) or `npm start` (serves the built site from dist/).
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './app.js';
import { PORT } from './lib/config.js';
import { getStore, storeInfo } from './store/index.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

if (fs.existsSync(path.join(dist, 'index.html'))) {
  app.use(express.static(dist, { maxAge: '1h' }));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const server = app.listen(PORT, async () => {
  console.log(`[api] Pietra Estates API on http://localhost:${PORT}`);
  try {
    await getStore(); // open + seed straight away so the first page load is instant
    console.log(`[api] Ready · database: ${storeInfo.mode}${storeInfo.warning ? ` · ${storeInfo.warning}` : ''}`);
    if (fs.existsSync(path.join(dist, 'index.html')) && process.env.npm_lifecycle_event === 'start') console.log(`[api] Open http://localhost:${PORT}`);
  } catch (err) {
    console.error('[api] Database failed to open:', err.message);
  }
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[api] Port ${PORT} is already in use. Close the other app or set PORT=5051 in .env (and restart).`);
    process.exit(1);
  }
  throw err;
});

// Save the local data file before exiting (Ctrl+C / nodemon restart)
const bye = async () => {
  try { (await getStore()).flush?.(); } catch { /* ignore */ }
  process.exit(0);
};
process.on('SIGINT', bye);
process.on('SIGTERM', bye);
process.on('SIGUSR2', bye);
