import crypto from 'node:crypto';

// 24-hex ids (same shape as MongoDB ObjectIds) stored as strings in every backend,
// so the routes never have to care which database is running.
export const newId = () => crypto.randomBytes(12).toString('hex');
export const isId = (v) => typeof v === 'string' && /^[a-f0-9]{24}$/i.test(v);
export const now = () => new Date().toISOString();
