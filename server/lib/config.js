import 'dotenv/config';
import crypto from 'node:crypto';

export const PORT = Number(process.env.PORT) || 5050;
export const IS_PROD = process.env.NODE_ENV === 'production' || !!process.env.VERCEL;

// JWT secret: from .env / Vercel settings. If it's missing we derive a stable one so logins
// still work, and say so loudly — set JWT_SECRET for any real deployment.
export const JWT_SECRET = process.env.JWT_SECRET
  || crypto.createHash('sha256').update(`pietra-estates:${process.env.MONGO_URI || 'local-demo'}`).digest('hex');
if (!process.env.JWT_SECRET) console.warn('[config] JWT_SECRET is not set — using a derived development secret.');

export const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';
export const ADMIN = {
  name: process.env.ADMIN_NAME || 'Listing Agent',
  email: (process.env.ADMIN_EMAIL || 'admin@pietra.estate').toLowerCase(),
  password: process.env.ADMIN_PASSWORD || 'Admin@12345',
};
