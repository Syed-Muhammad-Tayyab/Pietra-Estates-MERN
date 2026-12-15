import { Router } from 'express';
import { optionalAuth, requireAuth, requireAdmin } from '../lib/auth.js';
import { ah, EMAIL, HttpError, rx } from '../lib/http.js';
import { loadImage, writeFactSheet } from '../lib/factsheet.js';
import { newId } from '../store/ids.js';

export const STATUSES = ['available', 'under-offer', 'sold', 'coming-soon'];
// where the camera should look in a photo: x −1…1, y 0…1
const focusOf = (f) => (f && Number.isFinite(+f.x) && Number.isFinite(+f.y) ? { x: Math.max(-1, Math.min(1, +f.x)), y: Math.max(0.3, Math.min(0.8, +f.y)) } : null);
export const ROOM_CATEGORIES = ['entrance', 'living', 'kitchen', 'bedroom', 'bath', 'outdoor'];
const r = Router();

// GET /api/residences?q=&area=&status=&beds=&max=&sort=   (agents: all=1 includes hidden)
r.get('/', optionalAuth, ah(async (req, res) => {
  const { q, area, status, beds, min, max, sort } = req.query;
  const col = req.db.collection('residences');
  const f = {};
  if (!(req.query.all && req.user?.role === 'admin')) f.published = true;
  if (STATUSES.includes(status)) f.status = status;
  if (area) f.area = String(area);
  if (Number(beds)) f.beds = { $gte: Number(beds) };
  if (Number(min) || Number(max)) f.price = { ...(Number(min) ? { $gte: Number(min) } : {}), ...(Number(max) ? { $lte: Number(max) } : {}) };
  if (String(q || '').trim()) f.$or = ['name', 'area', 'region', 'headline', 'architect', 'tags'].map((k) => ({ [k]: rx(q.trim()) }));
  const order = { 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, new: { createdAt: -1 } }[sort] || { featured: -1, sortOrder: 1 };
  const [residences, areas] = await Promise.all([col.find(f, { sort: order }), col.distinct('area', { published: true })]);
  res.json({ residences, areas: areas.sort(), statuses: STATUSES });
}));

r.get('/featured', ah(async (req, res) => {
  const col = req.db.collection('residences');
  const residence = (await col.findOne({ published: true, featured: true }, { sort: { sortOrder: 1 } })) || (await col.findOne({ published: true }, { sort: { sortOrder: 1 } }));
  res.json({ residence });
}));

r.get('/:slug', optionalAuth, ah(async (req, res) => {
  const residence = await req.db.collection('residences').findOneAndUpdate({ slug: String(req.params.slug).toLowerCase() }, { $inc: { views: 1 } });
  if (!residence || (!residence.published && req.user?.role !== 'admin')) throw new HttpError(404, 'Residence not found');
  res.json({ residence });
}));

// POST /api/residences/:slug/factsheet { email, name } → PDF (also recorded as a lead)
r.post('/:slug/factsheet', ah(async (req, res) => {
  const residence = await req.db.collection('residences').findOne({ slug: String(req.params.slug).toLowerCase(), published: true });
  if (!residence) throw new HttpError(404, 'Residence not found');
  const { email, name } = req.body || {};
  if (!EMAIL.test(email || '')) throw new HttpError(400, 'Enter a valid email to receive the fact sheet');
  await req.db.collection('leads').insertOne({ type: 'factsheet', residence: residence._id, email: email.toLowerCase(), name: String(name || '').slice(0, 80), phone: '', message: '', handled: false });
  const cover = await loadImage(residence.cover, req.db, `${req.protocol}://${req.get('host')}`);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${residence.slug}-fact-sheet.pdf"`);
  writeFactSheet(res, residence, cover);
}));

// ---------- agents ----------
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const slugify = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function clean(b, partial = false) {
  const out = {};
  const str = (k, max = 200) => { if (b[k] !== undefined) out[k] = String(b[k] ?? '').trim().slice(0, max); };
  ['name', 'area', 'region', 'architect', 'photoCredit', 'cover'].forEach((k) => str(k));
  str('headline', 300);
  str('description', 3000);
  if (b.slug !== undefined || (!partial && b.name)) out.slug = slugify(b.slug || b.name);
  if (b.status !== undefined) {
    if (!STATUSES.includes(b.status)) throw new HttpError(400, 'Unknown status');
    out.status = b.status;
  }
  ['price', 'beds', 'baths', 'sqft', 'lotAcres', 'yearBuilt', 'sortOrder'].forEach((k) => { if (b[k] !== undefined) out[k] = num(b[k]); });
  ['featured', 'published'].forEach((k) => { if (b[k] !== undefined) out[k] = !!b[k]; });
  if (b.tags !== undefined) out.tags = (Array.isArray(b.tags) ? b.tags : String(b.tags).split(',')).map((t) => String(t).trim()).filter(Boolean).slice(0, 12);
  if (b.costs !== undefined) out.costs = Object.fromEntries(['propertyTax', 'hoa', 'insurance', 'maintenance'].map((k) => [k, num(b.costs?.[k])]));
  if (b.coverFocus !== undefined) out.coverFocus = focusOf(b.coverFocus);
  if (b.rooms !== undefined) {
    out.rooms = (b.rooms || []).slice(0, 12).map((x) => ({
      _id: x._id || newId(),
      name: String(x.name || '').trim().slice(0, 60),
      text: String(x.text || '').trim().slice(0, 600),
      image: String(x.image || ''),
      category: ROOM_CATEGORIES.includes(x.category) ? x.category : 'living',
      ...(focusOf(x.focus) ? { focus: focusOf(x.focus) } : {}),
      specs: (x.specs || []).filter((sp) => sp.value || sp.label).slice(0, 3).map((sp) => ({ value: String(sp.value || '').slice(0, 20), label: String(sp.label || '').slice(0, 30) })),
    }));
    if (out.rooms.some((x) => !x.name || !x.image)) throw new HttpError(400, 'Every room needs a name and a photo');
  }
  if (!partial) {
    if (!out.name) throw new HttpError(400, 'Name is required');
    if (!out.area) throw new HttpError(400, 'Area is required');
    if (!out.cover) throw new HttpError(400, 'Upload an exterior (cover) photo');
    if (!out.slug) throw new HttpError(400, 'A URL slug is required');
  }
  return out;
}

async function onlyOneFeatured(db, doc) {
  if (doc?.featured) await db.collection('residences').updateMany({ _id: { $ne: doc._id } }, { $set: { featured: false } });
}

r.post('/', requireAuth, requireAdmin, ah(async (req, res) => {
  const data = clean(req.body || {});
  const col = req.db.collection('residences');
  if (await col.findOne({ slug: data.slug })) throw new HttpError(409, `The URL /residences/${data.slug} is already used`);
  const residence = await col.insertOne({
    region: 'California', status: 'available', featured: false, published: true, beds: 0, baths: 0, sqft: 0, lotAcres: 0, tags: [], rooms: [],
    costs: { propertyTax: 0, hoa: 0, insurance: 0, maintenance: 0 }, views: 0, sortOrder: (await col.countDocuments({})) + 1, ...data,
  });
  await onlyOneFeatured(req.db, residence);
  res.status(201).json({ residence });
}));

r.put('/:id', requireAuth, requireAdmin, ah(async (req, res) => {
  const data = clean(req.body || {}, true);
  const col = req.db.collection('residences');
  if (data.slug && (await col.findOne({ slug: data.slug, _id: { $ne: req.params.id } }))) throw new HttpError(409, `The URL /residences/${data.slug} is already used`);
  const residence = await col.findOneAndUpdate({ _id: req.params.id }, { $set: data });
  if (!residence) throw new HttpError(404, 'Residence not found');
  await onlyOneFeatured(req.db, residence);
  res.json({ residence });
}));

r.delete('/:id', requireAuth, requireAdmin, ah(async (req, res) => {
  const { deletedCount } = await req.db.collection('residences').deleteOne({ _id: req.params.id });
  if (!deletedCount) throw new HttpError(404, 'Residence not found');
  res.json({ message: 'Deleted' });
}));

export default r;
