import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth, requireAdmin } from '../lib/auth.js';
import { ah, EMAIL, HttpError } from '../lib/http.js';
import { isId } from '../store/ids.js';

const TYPES = ['enquiry', 'factsheet', 'interest'];
const r = Router();
const limiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many messages — try again shortly' } });

// POST /api/leads { type: 'enquiry'|'interest', residence?, name, email, phone, message }
r.post('/', limiter, ah(async (req, res) => {
  const { type = 'enquiry', residence, name, email, phone, message } = req.body || {};
  if (!['enquiry', 'interest'].includes(type)) throw new HttpError(400, 'Unknown request');
  if (!EMAIL.test(email || '')) throw new HttpError(400, 'Enter a valid email');
  if (type === 'enquiry' && !String(message || '').trim()) throw new HttpError(400, 'Tell the agent what you would like to know');
  let rid = null;
  if (residence) {
    const doc = await req.db.collection('residences').findOne(isId(residence) ? { _id: residence } : { slug: String(residence).toLowerCase() });
    rid = doc?._id || null;
  }
  await req.db.collection('leads').insertOne({
    type, residence: rid, name: String(name || '').slice(0, 80), email: email.toLowerCase().trim(),
    phone: String(phone || '').slice(0, 40), message: String(message || '').slice(0, 1500), handled: false,
  });
  res.status(201).json({
    message: type === 'interest'
      ? "You're on the private list. We'll write before new residences are shown publicly."
      : 'Thank you — the listing agent will reply within one working day.',
  });
}));

// ---------- agents ----------
r.get('/', requireAuth, requireAdmin, ah(async (req, res) => {
  const f = {};
  if (TYPES.includes(req.query.type)) f.type = req.query.type;
  if (req.query.open) f.handled = false;
  const leads = await req.db.collection('leads').find(f, { sort: { createdAt: -1 }, limit: 500 });
  const ids = [...new Set(leads.map((l) => l.residence).filter(Boolean))];
  const docs = ids.length ? await req.db.collection('residences').find({ _id: { $in: ids } }) : [];
  const names = new Map(docs.map((d) => [d._id, { name: d.name, slug: d.slug }]));
  res.json({ leads: leads.map((l) => ({ ...l, residence: l.residence ? names.get(l.residence) || null : null })) });
}));

r.patch('/:id', requireAuth, requireAdmin, ah(async (req, res) => {
  const lead = await req.db.collection('leads').findOneAndUpdate({ _id: req.params.id }, { $set: { handled: !!req.body?.handled } });
  if (!lead) throw new HttpError(404, 'Lead not found');
  res.json({ lead });
}));

r.delete('/:id', requireAuth, requireAdmin, ah(async (req, res) => {
  await req.db.collection('leads').deleteOne({ _id: req.params.id });
  res.json({ message: 'Deleted' });
}));

export default r;
