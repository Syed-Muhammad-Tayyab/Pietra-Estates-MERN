import jwt from 'jsonwebtoken';
import { JWT_EXPIRES, JWT_SECRET } from './config.js';

export const signToken = (user) => jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

export const safeUser = (u) => u && ({ id: u._id, name: u.name, email: u.email, role: u.role, phone: u.phone || '', saved: u.saved || [], createdAt: u.createdAt });

async function readUser(req) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  try {
    const { id } = jwt.verify(h.slice(7), JWT_SECRET);
    return await req.db.collection('users').findOne({ _id: id });
  } catch {
    return null;
  }
}

export async function optionalAuth(req, _res, next) {
  try { req.user = await readUser(req); next(); } catch (e) { next(e); }
}

export async function requireAuth(req, res, next) {
  try {
    req.user = await readUser(req);
    if (!req.user) return res.status(401).json({ message: 'Please sign in' });
    next();
  } catch (e) { next(e); }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Agents only' });
  next();
}
