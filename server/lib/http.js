// Wraps async route handlers so thrown errors reach the error middleware.
export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const escapeRx = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const rx = (s) => ({ $regex: escapeRx(s), $options: 'i' });
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Server error';
  if (err.code === 11000) {
    status = 409;
    message = 'That already exists';
  } else if (err.name === 'MulterError') {
    status = 400;
    if (err.code === 'LIMIT_FILE_SIZE') message = 'That image is too large (max 4 MB)';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request too large';
  }
  if (status >= 500) console.error('[api]', err);
  res.status(status).json({ message: status >= 500 ? 'Something went wrong on the server — please try again' : message });
}
