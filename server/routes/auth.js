import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { requireAuth, safeUser, signToken } from '../lib/auth.js';
import { ah, EMAIL, HttpError } from '../lib/http.js';
import { isId } from '../store/ids.js';

const r = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts — try again in a few minutes' } });

r.post('/register', limiter, ah(async (req, res) => {
  const { name, email, password } = req.body || {};
  const users = req.db.collection('users');
  if (!String(name || '').trim()) throw new HttpError(400, 'Name is required');
  if (!EMAIL.test(email || '')) throw new HttpError(400, 'Enter a valid email');
  if (!password || password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters');
  const mail = email.toLowerCase().trim();
  if (await users.findOne({ email: mail })) throw new HttpError(409, 'An account with this email already exists');
  const user = await users.insertOne({ name: name.trim().slice(0, 80), email: mail, password: await bcrypt.hash(password, 10), role: 'client', phone: '', saved: [] });
  res.status(201).json({ token: signToken(user), user: safeUser(user) });
}));

r.post('/login', limiter, ah(async (req, res) => {
  const { email, password } = req.body || {};
  const user = await req.db.collection('users').findOne({ email: String(email || '').toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(String(password || ''), user.password))) throw new HttpError(401, 'Wrong email or password');
  res.json({ token: signToken(user), user: safeUser(user) });
}));

r.get('/me', requireAuth, (req, res) => res.json({ user: safeUser(req.user) }));

r.put('/me', requireAuth, ah(async (req, res) => {
  const { name, phone } = req.body || {};
  const $set = {};
  if (name !== undefined) {
    if (!String(name).trim()) throw new HttpError(400, 'Name is required');
    $set.name = String(name).trim().slice(0, 80);
  }
  if (phone !== undefined) $set.phone = String(phone).slice(0, 40);
  const user = await req.db.collection('users').findOneAndUpdate({ _id: req.user._id }, { $set });
  res.json({ user: safeUser(user) });
}));

r.put('/password', requireAuth, ah(async (req, res) => {
  const { current, next } = req.body || {};
  if (!(await bcrypt.compare(String(current || ''), req.user.password))) throw new HttpError(400, 'Current password is wrong');
  if (!next || next.length < 8) throw new HttpError(400, 'New password must be at least 8 characters');
  await req.db.collection('users').updateOne({ _id: req.user._id }, { $set: { password: await bcrypt.hash(next, 10) } });
  res.json({ message: 'Password updated' });
}));

r.get('/saved', requireAuth, ah(async (req, res) => {
  const residences = await req.db.collection('residences').find({ _id: { $in: req.user.saved || [] }, published: true });
  res.json({ residences });
}));

r.post('/saved/:id', requireAuth, ah(async (req, res) => {
  const { id } = req.params;
  if (!isId(id) || !(await req.db.collection('residences').findOne({ _id: id }))) throw new HttpError(404, 'Residence not found');
  const has = (req.user.saved || []).includes(id);
  const user = await req.db.collection('users').findOneAndUpdate({ _id: req.user._id }, has ? { $pull: { saved: id } } : { $addToSet: { saved: id } });
  res.json({ saved: !has, user: safeUser(user) });
}));

export default r;
