import { Router } from 'express';
import { optionalAuth, requireAuth, requireAdmin } from '../lib/auth.js';
import { ah, EMAIL, HttpError, rx } from '../lib/http.js';
import { upcomingDays, isBookable, SLOTS, ymd } from '../lib/slots.js';
import { isId } from '../store/ids.js';

export const VIEWING_STATUSES = ['requested', 'confirmed', 'completed', 'cancelled'];
const HOLDS = ['requested', 'confirmed'];
const BOOKABLE = ['available', 'under-offer'];
const r = Router();

const findResidence = (db, key) => {
  if (!key) return null;
  return db.collection('residences').findOne(isId(key) ? { _id: key } : { slug: String(key).toLowerCase() });
};

// Attach a small residence card to each viewing (works the same on MongoDB and the local store).
async function withResidence(db, list) {
  const ids = [...new Set(list.map((v) => v.residence))];
  const docs = ids.length ? await db.collection('residences').find({ _id: { $in: ids } }) : [];
  const map = new Map(docs.map((d) => [d._id, { _id: d._id, name: d.name, slug: d.slug, area: d.area, cover: d.cover }]));
  return list.map((v) => ({ ...v, residence: map.get(v.residence) || { _id: v.residence, name: 'Removed residence' } }));
}

const reference = () => `PV-${Date.now().toString(36).toUpperCase().slice(-4)}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

// GET /api/viewings/availability?residence=<slug|id>
r.get('/availability', ah(async (req, res) => {
  const residence = await findResidence(req.db, req.query.residence);
  if (!residence || !residence.published) throw new HttpError(404, 'Residence not found');
  if (!BOOKABLE.includes(residence.status)) return res.json({ bookable: false, status: residence.status, days: [] });
  const days = upcomingDays();
  const taken = await req.db.collection('viewings').find({ residence: residence._id, holdsSlot: true, date: { $in: days.map((d) => d.date) } });
  const busy = new Set(taken.map((t) => `${t.date} ${t.slot}`));
  res.json({ bookable: true, slots: SLOTS, days: days.map((d) => ({ ...d, slots: d.slots.map((s) => ({ time: s, free: !busy.has(`${d.date} ${s}`) })) })) });
}));

// POST /api/viewings — book a private viewing
r.post('/', optionalAuth, ah(async (req, res) => {
  const { residence: key, date, slot, name, email, phone, household = 2, notes } = req.body || {};
  const residence = await findResidence(req.db, key);
  if (!residence || !residence.published) throw new HttpError(404, 'Residence not found');
  if (!BOOKABLE.includes(residence.status)) throw new HttpError(400, 'This residence is not open for viewings');
  if (!isBookable(date, slot)) throw new HttpError(400, 'Choose an available date and time');
  const contact = String(req.user?.email || email || '').toLowerCase().trim();
  if (!String(name || '').trim()) throw new HttpError(400, 'Your name is required');
  if (!EMAIL.test(contact)) throw new HttpError(400, 'Enter a valid email');
  if (!String(phone || '').trim()) throw new HttpError(400, 'A phone number is required for the agent');
  const col = req.db.collection('viewings');
  if (await col.findOne({ residence: residence._id, email: contact, holdsSlot: true })) throw new HttpError(409, 'You already have a viewing booked for this residence');
  if (await col.findOne({ residence: residence._id, date, slot, holdsSlot: true })) throw new HttpError(409, 'That time was just taken — please pick another slot');
  try {
    const v = await col.insertOne({
      reference: reference(), residence: residence._id, user: req.user?._id || null,
      name: String(name).trim().slice(0, 80), email: contact, phone: String(phone).trim().slice(0, 40),
      household: Math.max(1, Math.min(6, Number(household) || 2)), date, slot, notes: String(notes || '').slice(0, 600),
      status: 'requested', holdsSlot: true, history: [{ status: 'requested', at: new Date().toISOString() }],
    });
    const [viewing] = await withResidence(req.db, [v]);
    res.status(201).json({ viewing });
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'That time was just taken — please pick another slot');
    throw err;
  }
}));

r.get('/mine', requireAuth, ah(async (req, res) => {
  const list = await req.db.collection('viewings').find({ $or: [{ user: req.user._id }, { email: req.user.email }] }, { sort: { date: -1, slot: -1 } });
  res.json({ viewings: await withResidence(req.db, list) });
}));

// GET /api/viewings/ref/PV-XXXX?email=
r.get('/ref/:reference', optionalAuth, ah(async (req, res) => {
  const v = await req.db.collection('viewings').findOne({ reference: String(req.params.reference).toUpperCase() });
  const ok = v && (req.user?.role === 'admin' || (req.user && v.user === req.user._id) || v.email === String(req.query.email || '').toLowerCase().trim());
  if (!ok) throw new HttpError(404, 'No viewing found with that reference and email');
  const [viewing] = await withResidence(req.db, [v]);
  res.json({ viewing });
}));

// PATCH /api/viewings/ref/PV-XXXX/cancel { email }
r.patch('/ref/:reference/cancel', optionalAuth, ah(async (req, res) => {
  const col = req.db.collection('viewings');
  const v = await col.findOne({ reference: String(req.params.reference).toUpperCase() });
  const ok = v && ((req.user && (v.user === req.user._id || v.email === req.user.email)) || v.email === String(req.body?.email || '').toLowerCase().trim());
  if (!ok) throw new HttpError(404, 'Viewing not found');
  if (!v.holdsSlot) throw new HttpError(400, 'This viewing can no longer be cancelled');
  const updated = await col.findOneAndUpdate({ _id: v._id }, { $set: { status: 'cancelled', holdsSlot: false }, $push: { history: { status: 'cancelled', at: new Date().toISOString() } } });
  const [viewing] = await withResidence(req.db, [updated]);
  res.json({ viewing });
}));

// ---------- agents ----------
r.get('/', requireAuth, requireAdmin, ah(async (req, res) => {
  const f = {};
  if (VIEWING_STATUSES.includes(req.query.status)) f.status = req.query.status;
  if (req.query.when === 'upcoming') f.date = { $gte: ymd(new Date()) };
  if (req.query.q) f.$or = [{ reference: rx(req.query.q) }, { name: rx(req.query.q) }, { email: rx(req.query.q) }];
  const list = await req.db.collection('viewings').find(f, { sort: { date: 1, slot: 1 }, limit: 500 });
  res.json({ viewings: await withResidence(req.db, list), statuses: VIEWING_STATUSES });
}));

r.patch('/:id/status', requireAuth, requireAdmin, ah(async (req, res) => {
  const { status } = req.body || {};
  if (!VIEWING_STATUSES.includes(status)) throw new HttpError(400, 'Unknown status');
  const col = req.db.collection('viewings');
  const v = await col.findOne({ _id: req.params.id });
  if (!v) throw new HttpError(404, 'Viewing not found');
  const holdsSlot = HOLDS.includes(status);
  if (holdsSlot && !v.holdsSlot && (await col.findOne({ residence: v.residence, date: v.date, slot: v.slot, holdsSlot: true }))) {
    throw new HttpError(409, 'Another household already holds this slot');
  }
  try {
    const updated = await col.findOneAndUpdate({ _id: v._id }, { $set: { status, holdsSlot }, $push: { history: { status, at: new Date().toISOString() } } });
    res.json({ viewing: updated });
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'Another household already holds this slot');
    throw err;
  }
}));

export default r;
