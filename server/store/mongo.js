// MongoDB backend with the same small API as the memory store (official driver).
import { MongoClient } from 'mongodb';
import { newId, now } from './ids.js';

class MongoCollection {
  constructor(col) { this.col = col; }
  createIndex(keys, opts) { return this.col.createIndex(keys, opts); }
  find(filter = {}, { sort, limit, skip } = {}) {
    let c = this.col.find(filter);
    if (sort) c = c.sort(sort);
    if (skip) c = c.skip(skip);
    if (limit) c = c.limit(limit);
    return c.toArray();
  }
  findOne(filter = {}, { sort } = {}) { return this.col.findOne(filter, sort ? { sort } : undefined); }
  countDocuments(filter = {}) { return this.col.countDocuments(filter); }
  distinct(field, filter = {}) { return this.col.distinct(field, filter); }
  async insertOne(doc) {
    const d = { _id: newId(), createdAt: now(), updatedAt: now(), ...doc };
    await this.col.insertOne(d);
    return d;
  }
  async insertMany(docs) {
    const ds = docs.map((doc) => ({ _id: newId(), createdAt: now(), updatedAt: now(), ...doc }));
    if (ds.length) await this.col.insertMany(ds);
    return ds;
  }
  withStamp(update) {
    const u = Object.keys(update).some((k) => k.startsWith('$')) ? { ...update } : { $set: update };
    u.$set = { ...(u.$set || {}), updatedAt: now() };
    return u;
  }
  findOneAndUpdate(filter, update, { sort } = {}) {
    return this.col.findOneAndUpdate(filter, this.withStamp(update), { returnDocument: 'after', sort, includeResultMetadata: false });
  }
  updateOne(filter, update) { return this.col.updateOne(filter, this.withStamp(update)); }
  updateMany(filter, update) { return this.col.updateMany(filter, this.withStamp(update)); }
  deleteOne(filter) { return this.col.deleteOne(filter); }
  deleteMany(filter = {}) { return this.col.deleteMany(filter); }
}

export async function createMongoStore(uri) {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 });
  await client.connect();
  const db = client.db(); // database name comes from the URI (…/pietra_estates)
  await db.command({ ping: 1 });
  const cols = {};
  return {
    mode: 'mongodb',
    client,
    collection: (name) => (cols[name] ||= new MongoCollection(db.collection(name))),
    flush() {},
  };
}
