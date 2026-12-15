// `npm run seed` — puts the nine residences back to their original state (keeps users, viewings and leads).
import { getStore } from '../store/index.js';
import { ensureSeed } from './seed.js';

const db = await getStore();
await ensureSeed(db, { reset: true });
db.flush?.();
await db.client?.close();
console.log('[seed] Done.');
setTimeout(() => process.exit(0), 300);
