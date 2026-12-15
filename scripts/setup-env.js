// Creates .env from .env.example on first install (cross-platform, no shell commands).
// Skipped on Vercel/CI, where settings come from the dashboard.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const example = path.join(root, '.env.example');
const target = path.join(root, '.env');

if (!process.env.VERCEL && !process.env.CI && !fs.existsSync(target) && fs.existsSync(example)) {
  const text = fs.readFileSync(example, 'utf8').replace('change-me-to-a-long-random-string', crypto.randomBytes(32).toString('hex'));
  fs.writeFileSync(target, text);
  console.log('[setup] Created .env with a fresh JWT secret');
}
