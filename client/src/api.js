const TOKEN_KEY = 'pietra.token';

export const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
};
export const setToken = (t) => {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* storage blocked */ }
};

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Every API call goes through here. On GitHub Pages (`npm run build:pages`) there is no server,
// so the same routes run inside the browser instead; everywhere else this is a plain fetch.
export const request = async (url, opts) => (__PAGES__ ? (await import('../pages-demo/server.js')).handle(url, opts) : fetch(url, opts));

// Small fetch wrapper: JSON in/out, bearer token, readable errors.
export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  let res;
  try {
    res = await request(`/api${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. If you are running it locally, keep `npm run dev` open in the terminal.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fallback = res.status === 404 && path.startsWith('/') && !data.message ? 'The API was not found — check the deployment' : `Request failed (${res.status})`;
    throw new ApiError(res.status, data.message || fallback);
  }
  return data;
}

export const money = (n) => `$${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
export const short = (n) => (n >= 1e6 ? `$${(n / 1e6).toFixed(n % 1e6 ? 2 : 0).replace(/\.?0+$/, '')}M` : money(n));
export const statusLabel = (s) => ({ available: 'Available', 'under-offer': 'Under offer', sold: 'Sold', 'coming-soon': 'Coming soon', requested: 'Requested', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' }[s] || s);
export const prettyDate = (ymd, opts = { weekday: 'long', day: 'numeric', month: 'long' }) => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', opts);
};
export const fmtDate = (d) => new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

// Shrink photos in the browser before upload: keeps them under the 4 MB server limit
// (Vercel's request limit is 4.5 MB) and converts everything to JPEG for the PDF fact sheets.
export async function compressImage(file, maxSide = 2000, quality = 0.84) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality));
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}
