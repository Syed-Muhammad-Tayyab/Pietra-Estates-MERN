// In-memory collections with a MongoDB-like API (queries powered by mingo).
// Used when no MONGO_URI is set: persisted to a JSON file locally, or kept in memory on Vercel.
import fs from 'node:fs';
import path from 'node:path';
import { Query } from 'mingo';
import { newId, now } from './ids.js';

const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const get = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
function set(o, p, v) {
  const ks = p.split('.');
  let cur = o;
  ks.slice(0, -1).forEach((k) => { if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {}; cur = cur[k]; });
  cur[ks.at(-1)] = v;
}

export function applyUpdate(doc, update) {
  const ops = Object.keys(update).some((k) => k.startsWith('$')) ? update : { $set: update };
  for (const [op, fields] of Object.entries(ops)) {
    for (const [p, v] of Object.entries(fields || {})) {
      if (op === '$set') set(doc, p, clone(v));
      else if (op === '$unset') { const ks = p.split('.'); const parent = ks.length > 1 ? get(doc, ks.slice(0, -1).join('.')) : doc; if (parent) delete parent[ks.at(-1)]; }
      else if (op === '$inc') set(doc, p, (Number(get(doc, p)) || 0) + v);
      else if (op === '$push') { const arr = get(doc, p) || []; arr.push(...(v?.$each ? clone(v.$each) : [clone(v)])); set(doc, p, arr); }
      else if (op === '$addToSet') { const arr = get(doc, p) || []; if (!arr.some((x) => JSON.stringify(x) === JSON.stringify(v))) arr.push(clone(v)); set(doc, p, arr); }
      else if (op === '$pull') { const arr = get(doc, p) || []; set(doc, p, arr.filter((x) => (typeof v === 'object' && v !== null ? !new Query(v).test(x) : x !== v))); }
      else throw new Error(`Unsupported update operator ${op}`);
    }
  }
  return doc;
}

function sorter(sort) {
  const keys = Object.entries(sort || {});
  return (a, b) => {
    for (const [k, dir] of keys) {
      const x = get(a, k); const y = get(b, k);
      if (x === y) continue;
      if (x === undefined || x === null) return 1 * dir;
      if (y === undefined || y === null) return -1 * dir;
      return (x > y ? 1 : -1) * dir;
    }
    return 0;
  };
}

class DupError extends Error {
  constructor(keys) { super(`E11000 duplicate key: ${keys.join(', ')}`); this.code = 11000; this.keyValue = Object.fromEntries(keys.map((k) => [k, true])); }
}

export class MemoryCollection {
  constructor(name, db) { this.name = name; this.db = db; this.docs = []; this.indexes = []; }

  createIndex(keys, opts = {}) {
    if (opts.unique) this.indexes.push({ keys: Object.keys(keys), partial: opts.partialFilterExpression ? new Query(opts.partialFilterExpression) : null });
  }

  checkUnique(doc, exceptId) {
    for (const ix of this.indexes) {
      if (ix.partial && !ix.partial.test(doc)) continue;
      const clash = this.docs.find((d) => d._id !== exceptId && (!ix.partial || ix.partial.test(d)) && ix.keys.every((k) => JSON.stringify(get(d, k)) === JSON.stringify(get(doc, k))));
      if (clash) throw new DupError(ix.keys);
    }
  }

  match(filter) { const q = new Query(filter || {}); return this.docs.filter((d) => q.test(d)); }

  async find(filter = {}, { sort, limit, skip } = {}) {
    let out = this.match(filter);
    if (sort) out = [...out].sort(sorter(sort));
    if (skip) out = out.slice(skip);
    if (limit) out = out.slice(0, limit);
    return clone(out);
  }

  async findOne(filter = {}, opts = {}) { return (await this.find(filter, { ...opts, limit: 1 }))[0] || null; }
  async countDocuments(filter = {}) { return this.match(filter).length; }
  async distinct(field, filter = {}) { return [...new Set(this.match(filter).map((d) => get(d, field)).filter((v) => v !== undefined))]; }

  async insertOne(doc) {
    const d = { _id: newId(), createdAt: now(), updatedAt: now(), ...clone(doc) };
    this.checkUnique(d);
    this.docs.push(d);
    this.db.changed();
    return clone(d);
  }

  async insertMany(docs) { const out = []; for (const d of docs) out.push(await this.insertOne(d)); return out; }

  async findOneAndUpdate(filter, update, { sort } = {}) {
    let hits = this.match(filter);
    if (sort) hits = [...hits].sort(sorter(sort));
    const target = hits[0];
    if (!target) return null;
    const next = applyUpdate(clone(target), update);
    next.updatedAt = now();
    this.checkUnique(next, target._id);
    Object.keys(target).forEach((k) => delete target[k]);
    Object.assign(target, next);
    this.db.changed();
    return clone(target);
  }

  async updateOne(filter, update) {
    const r = await this.findOneAndUpdate(filter, update);
    return { matchedCount: r ? 1 : 0, modifiedCount: r ? 1 : 0 };
  }

  async updateMany(filter, update) {
    const hits = this.match(filter);
    for (const t of hits) {
      const next = applyUpdate(clone(t), update);
      next.updatedAt = now();
      Object.assign(t, next);
    }
    if (hits.length) this.db.changed();
    return { matchedCount: hits.length, modifiedCount: hits.length };
  }

  async deleteOne(filter) {
    const t = this.match(filter)[0];
    if (!t) return { deletedCount: 0 };
    this.docs = this.docs.filter((d) => d !== t);
    this.db.changed();
    return { deletedCount: 1 };
  }

  async deleteMany(filter = {}) {
    const hits = new Set(this.match(filter));
    this.docs = this.docs.filter((d) => !hits.has(d));
    if (hits.size) this.db.changed();
    return { deletedCount: hits.size };
  }
}

// A set of memory collections, optionally saved to a JSON file after each change.
export class MemoryStore {
  constructor({ file = null, label = 'memory' } = {}) {
    this.file = file;
    this.mode = label;
    this.cols = {};
    this.timer = null;
    if (file && fs.existsSync(file)) {
      try {
        const data = JSON.parse(fs.readFileSync(file, 'utf8'));
        for (const [name, docs] of Object.entries(data)) this.collection(name).docs = docs;
      } catch (e) {
        console.warn(`[store] Could not read ${file} (${e.message}) — starting fresh`);
      }
    }
  }

  collection(name) { return (this.cols[name] ||= new MemoryCollection(name, this)); }

  changed() {
    if (!this.file) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 150);
  }

  flush() {
    if (!this.file) return;
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      const data = Object.fromEntries(Object.entries(this.cols).map(([n, c]) => [n, c.docs]));
      const tmp = `${this.file}.tmp`;
      const json = JSON.stringify(data);
      fs.writeFileSync(tmp, json);
      try {
        fs.renameSync(tmp, this.file);
      } catch {
        // Windows can refuse the swap while an antivirus or editor holds the file: write it directly instead.
        fs.writeFileSync(this.file, json);
        fs.rmSync(tmp, { force: true });
      }
    } catch (e) {
      console.warn('[store] Could not save data file:', e.message);
    }
  }
}
