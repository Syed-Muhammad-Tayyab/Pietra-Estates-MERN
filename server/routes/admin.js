import { Router } from 'express';
import { requireAuth, requireAdmin, safeUser } from '../lib/auth.js';
import { ah, HttpError } from '../lib/http.js';
import { ymd } from '../lib/slots.js';
import { ensureSeed } from '../seed/seed.js';

const r = Router();
r.use(requireAuth, requireAdmin);

// Dashboard numbers — computed in JS so they work the same on every database backend.
r.get('/stats', ah(async (req, res) => {
  const db = req.db;
  const today = ymd(new Date());
  const [residences, viewings, leads, users] = await Promise.all([
    db.collection('residences').find({}), db.collection('viewings').find({}), db.collection('leads').find({}), db.collection('users').countDocuments({}),
  ]);
  const name = new Map(residences.map((x) => [x._id, { name: x.name, slug: x.slug }]));
  const upcomingList = viewings.filter((v) => v.holdsSlot && v.date >= today).sort((a, b) => `${a.date}${a.slot}`.localeCompare(`${b.date}${b.slot}`));
  const count = (arr, key) => arr.reduce((m, x) => ({ ...m, [x[key]]: (m[x[key]] || 0) + 1 }), {});
  const per = count(viewings.filter((v) => v.status !== 'cancelled'), 'residence');
  res.json({
    residences: residences.length,
    users,
    upcoming: upcomingList.length,
    requested: viewings.filter((v) => v.status === 'requested').length,
    leadsOpen: leads.filter((l) => !l.handled).length,
    portfolioValue: residences.filter((x) => ['available', 'under-offer'].includes(x.status)).reduce((s, x) => s + (x.price || 0), 0),
    byStatus: count(residences, 'status'),
    leadsByType: count(leads, 'type'),
    nextViewings: upcomingList.slice(0, 8).map((v) => ({ ...v, residence: name.get(v.residence) || { name: '—' } })),
    topViewed: [...residences].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5).map((x) => ({ _id: x._id, name: x.name, slug: x.slug, views: x.views || 0, status: x.status })),
    viewingsPerResidence: Object.entries(per).map(([id, n]) => ({ name: name.get(id)?.name || '—', n })).sort((a, b) => b.n - a.n),
  });
}));

r.get('/users', ah(async (req, res) => {
  const [users, viewings] = await Promise.all([req.db.collection('users').find({}, { sort: { createdAt: -1 } }), req.db.collection('viewings').find({})]);
  const per = viewings.reduce((m, v) => ({ ...m, [v.email]: (m[v.email] || 0) + 1 }), {});
  res.json({ users: users.map((u) => ({ ...safeUser(u), _id: u._id, viewings: per[u.email] || 0, saved: (u.saved || []).length })) });
}));

r.patch('/users/:id/role', ah(async (req, res) => {
  const { role } = req.body || {};
  if (!['client', 'admin'].includes(role)) throw new HttpError(400, 'Unknown role');
  if (req.user._id === req.params.id) throw new HttpError(400, 'You cannot change your own role');
  const user = await req.db.collection('users').findOneAndUpdate({ _id: req.params.id }, { $set: { role } });
  if (!user) throw new HttpError(404, 'User not found');
  res.json({ user: safeUser(user) });
}));

r.delete('/users/:id', ah(async (req, res) => {
  if (req.user._id === req.params.id) throw new HttpError(400, 'You cannot delete yourself');
  await req.db.collection('users').deleteOne({ _id: req.params.id });
  res.json({ message: 'Deleted' });
}));

// Put the nine residences back to their original state (keeps users, viewings and leads).
r.post('/reset-residences', ah(async (req, res) => {
  await ensureSeed(req.db, { reset: true });
  res.json({ message: 'Residences restored' });
}));

export default r;
