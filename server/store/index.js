// Chooses the database once per process (or per serverless instance):
//   MONGO_URI set  → MongoDB (local, Docker or Atlas)
//   no MONGO_URI   → local JSON data file (server/data/db.json) — works instantly, nothing to install
//   on Vercel without MONGO_URI → in-memory demo data (resets on cold start)
// If MongoDB can't be reached the app still starts on the fallback and reports why in /api/health.
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { MemoryStore } from './memory.js';
import { createMongoStore } from './mongo.js';
import { ensureIndexes, ensureSeed } from '../seed/seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ON_VERCEL = !!process.env.VERCEL;
export const DATA_FILE = process.env.DATA_FILE || (ON_VERCEL ? path.join(os.tmpdir(), 'pietra-db.json') : path.join(__dirname, '..', 'data', 'db.json'));

let pending = null;
export const storeInfo = { mode: 'starting', warning: null };

async function open() {
  const uri = (process.env.MONGO_URI || '').trim();
  let store = null;
  if (uri) {
    try {
      store = await createMongoStore(uri);
      console.log('[store] Connected to MongoDB');
    } catch (err) {
      storeInfo.warning = `MongoDB unreachable (${err.message.split('\n')[0]}). Using ${ON_VERCEL ? 'temporary memory' : 'the local data file'} instead — check MONGO_URI.`;
      console.warn('[store]', storeInfo.warning);
    }
  }
  if (!store) {
    store = new MemoryStore({ file: DATA_FILE, label: ON_VERCEL ? 'memory' : 'file' });
    if (ON_VERCEL && !uri) storeInfo.warning = 'Demo mode: no MONGO_URI set on Vercel, so data resets when the server sleeps. Add a MongoDB Atlas URI to keep it.';
    console.log(store.mode === 'file' ? `[store] Using local data file ${path.relative(process.cwd(), DATA_FILE)}` : '[store] Using in-memory data');
  }
  storeInfo.mode = store.mode;
  await ensureIndexes(store);
  await ensureSeed(store);
  return store;
}

export function getStore() {
  if (!pending) {
    pending = open().catch((err) => {
      pending = null; // retry on the next request
      throw err;
    });
  }
  return pending;
}
