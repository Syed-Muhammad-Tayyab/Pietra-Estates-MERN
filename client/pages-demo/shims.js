// Browser stand-ins for the few Node-only packages the API routes import (GitHub Pages build only).

// node:crypto
export const randomBytes = (n) => ({ toString: () => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('') });

// node:fs / node:path (the demo store saves to localStorage instead, see server.js)
export const existsSync = () => false;

// jsonwebtoken: the "session" never leaves this browser, so it only needs to be readable.
export const sign = (payload) => btoa(JSON.stringify(payload));
export const verify = (token) => JSON.parse(atob(token));

// multer: keep the uploaded file in memory as base64
const single = (field) => async (req, _res, next) => {
  const file = req.form?.get(field);
  if (!file) return next();
  const bytes = new Uint8Array(await file.arrayBuffer());
  let bin = '';
  for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
  req.file = { mimetype: file.type, size: file.size, buffer: { toString: () => btoa(bin) } };
  next();
};
const shim = Object.assign(() => ({ single }), { memoryStorage: () => null, randomBytes, existsSync, sign, verify });
export default shim;
