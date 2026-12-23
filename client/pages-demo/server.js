// The Pietra API, running inside the visitor's browser (GitHub Pages build only).
// GitHub Pages serves static files and cannot run Express or MongoDB, so this mounts the real
// route files on a small in-browser router. Data is saved in this browser's localStorage.
// Developed by Syed Muhammad Tayyab
import authRoutes from '../../server/routes/auth.js';
import residenceRoutes from '../../server/routes/residences.js';
import viewingRoutes from '../../server/routes/viewings.js';
import leadRoutes from '../../server/routes/leads.js';
import adminRoutes from '../../server/routes/admin.js';
import imageRoutes from '../../server/routes/images.js';
import { MemoryStore } from '../../server/store/memory.js';
import { ensureIndexes, ensureSeed } from '../../server/seed/seed.js';
import { SLOTS, BOOKING_WINDOW_DAYS, MIN_NOTICE_HOURS } from '../../server/lib/slots.js';

const KEY = 'pietra.demo.db';
const BASE = import.meta.env.BASE_URL; // "/Pietra-Estates-MERN/"
const NOTE = 'GitHub Pages demo: everything you add is saved in this browser only.';
const mounts = Object.entries({ auth: authRoutes, residences: residenceRoutes, viewings: viewingRoutes, leads: leadRoutes, admin: adminRoutes, images: imageRoutes });

const store = new MemoryStore({ label: 'browser' });
store.flush = () => {
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(store.cols).map(([n, c]) => [n, c.docs])))); } catch { /* storage full or blocked: keep going in memory */ }
};
store.changed = () => { clearTimeout(store.timer); store.timer = setTimeout(store.flush, 100); };
addEventListener('pagehide', () => store.flush());

const ready = (async () => {
  try {
    for (const [name, docs] of Object.entries(JSON.parse(localStorage.getItem(KEY)) || {})) store.collection(name).docs = docs;
  } catch { /* first visit, or unreadable data: start fresh */ }
  await ensureIndexes(store);
  await ensureSeed(store);
})();

// The database keeps plain "/residences/x.jpg" and "/api/images/<id>" paths, as on the real server.
// Translate them to addresses that work here on the way out, and back again on the way in.
const urls = new Map(); // image id → blob: URL
const outgoing = (json) => json
  .replace(/"\/(residences\/[\w.-]+\.(?:jpe?g|png|webp|svg))"/g, (_m, p) => `"${BASE}${p}"`)
  .replace(/"\/api\/images\/(\w+)"/g, (m, id) => {
    const doc = store.collection('images').docs.find((d) => d._id === id);
    if (!doc) return m;
    if (!urls.has(id)) urls.set(id, URL.createObjectURL(new Blob([Uint8Array.from(atob(doc.data), (c) => c.charCodeAt(0))], { type: doc.contentType })));
    return `"${urls.get(id)}"`;
  });
const incoming = (json) => {
  let out = json.replaceAll(`"${BASE}residences/`, '"/residences/');
  for (const [id, url] of urls) out = out.replaceAll(`"${url}"`, `"/api/images/${id}"`);
  return out;
};

const reply = (status, data) => new Response(outgoing(JSON.stringify(data)), { status, headers: { 'Content-Type': 'application/json' } });

// Same signature as fetch('/api/…') and returns a real Response.
export async function handle(url, { method = 'GET', headers = {}, body } = {}) {
  await ready;
  const { pathname, searchParams } = new URL(url, location.origin);
  const [, , group, ...rest] = pathname.split('/'); // ['', 'api', group, …]
  if (group === 'health') return reply(200, { ok: true, store: 'browser', warning: NOTE, time: new Date().toISOString() });
  if (group === 'config') return reply(200, { slots: SLOTS, bookingWindowDays: BOOKING_WINDOW_DAYS, minNoticeHours: MIN_NOTICE_HOURS, currency: 'USD' });

  const isForm = body instanceof FormData;
  const req = {
    method, path: `/${rest.join('/')}`, originalUrl: url, protocol: 'https', db: store, get: () => location.host,
    headers: { authorization: headers.Authorization },
    query: Object.fromEntries(searchParams),
    form: isForm ? body : null,
    body: !isForm && body ? JSON.parse(incoming(body)) : {},
  };
  let done;
  const answered = new Promise((ok) => { done = ok; });
  let status = 200;
  const res = {
    status(s) { status = s; return res; },
    setHeader() { return res; },
    json(data) { done(reply(status, data)); return res; },
    send(data) { done(new Response(data, { status })); return res; },
  };
  try {
    const router = mounts.find(([name]) => name === group)?.[1];
    if (!router || !(await router.handle(req, res))) return reply(404, { message: `Not found: ${url}` });
  } catch (err) {
    if (err.code === 11000) return reply(409, { message: 'That already exists' });
    if (!err.status) console.error('[demo api]', err);
    return reply(err.status || 500, { message: err.status ? err.message : 'Something went wrong — please try again' });
  }
  return answered;
}
