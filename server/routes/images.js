// Agent photo uploads are stored in the database (works on Vercel, whose disk is read-only)
// and served back from /api/images/:id with long cache headers.
import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireAdmin } from '../lib/auth.js';
import { ah, HttpError } from '../lib/http.js';

const r = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // Vercel accepts request bodies up to 4.5 MB
  fileFilter: (_req, file, cb) => (/^image\/(jpeg|png|webp)$/.test(file.mimetype) ? cb(null, true) : cb(new HttpError(400, 'Images only (jpg, png, webp)'))),
});

r.post('/', requireAuth, requireAdmin, upload.single('image'), ah(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'No image received');
  const doc = await req.db.collection('images').insertOne({ contentType: req.file.mimetype, size: req.file.size, data: req.file.buffer.toString('base64') });
  res.status(201).json({ url: `/api/images/${doc._id}` });
}));

r.get('/:id', ah(async (req, res) => {
  const doc = await req.db.collection('images').findOne({ _id: req.params.id });
  if (!doc) throw new HttpError(404, 'Image not found');
  res.setHeader('Content-Type', doc.contentType);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(Buffer.from(doc.data, 'base64'));
}));

export default r;
