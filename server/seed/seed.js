import bcrypt from 'bcryptjs';
import { residences } from './data.js';
import { ADMIN } from '../lib/config.js';
import { newId } from '../store/ids.js';

export async function ensureIndexes(db) {
  await db.collection('residences').createIndex({ slug: 1 }, { unique: true });
  await db.collection('users').createIndex({ email: 1 }, { unique: true });
  await db.collection('viewings').createIndex({ reference: 1 }, { unique: true });
  // One household at a time: a slot can only be held once per residence.
  await db.collection('viewings').createIndex({ residence: 1, date: 1, slot: 1 }, { unique: true, partialFilterExpression: { holdsSlot: true } });
}

export async function ensureSeed(db, { reset = false } = {}) {
  const col = db.collection('residences');
  if (reset) await col.deleteMany({});
  if (!(await col.countDocuments({}))) {
    await col.insertMany(residences.map((r) => ({ ...r, rooms: r.rooms.map((x) => ({ _id: newId(), ...x })) })));
    console.log(`[seed] Added ${residences.length} residences`);
  } else {
    // Upgrade data saved by v2: give every room a type so the tour can group it.
    const byImage = new Map(residences.flatMap((r) => r.rooms.map((x) => [x.image, x.category])));
    const bySlug = new Map(residences.map((r) => [r.slug, r]));
    for (const doc of await col.find({ 'rooms.0': { $exists: true } })) {
      const seed = bySlug.get(doc.slug);
      const seedImages = new Set(seed?.rooms.map((x) => x.image));
      // v4 adds rooms from the same photo shoots: add them if the agent hasn't changed this house's rooms
      if (seed && seed.rooms.length > doc.rooms.length && doc.rooms.every((x) => seedImages.has(x.image))) {
        const have = new Set(doc.rooms.map((x) => x.image));
        const rooms = seed.rooms.map((x) => { const d = doc.rooms.find((y) => y.image === x.image); return d ? { focus: x.focus, ...d } : { _id: newId(), ...x }; });
        await col.updateOne({ _id: doc._id }, { $set: { rooms: rooms.map((x) => ({ ...x, category: x.category || byImage.get(x.image) || 'living' })), ...(doc.coverFocus ? {} : { coverFocus: seed.coverFocus }) } });
        console.log(`[seed] ${doc.name}: added ${seed.rooms.filter((x) => !have.has(x.image)).length} rooms`);
        continue;
      }
      // give rooms (and the exterior) a type and a focus point if they lack one
      const focusOf = new Map(residences.flatMap((r) => r.rooms.map((x) => [x.image, x.focus])));
      const coverFocus = residences.find((r) => r.cover === doc.cover)?.coverFocus;
      if (doc.rooms.every((x) => x.category && (x.focus || !focusOf.get(x.image))) && (doc.coverFocus || !coverFocus)) continue;
      const rooms = doc.rooms.map((x) => ({ ...x, category: x.category || byImage.get(x.image) || 'living', ...(!x.focus && focusOf.get(x.image) ? { focus: focusOf.get(x.image) } : {}) }));
      await col.updateOne({ _id: doc._id }, { $set: { rooms, ...(!doc.coverFocus && coverFocus ? { coverFocus } : {}) } });
    }
  }
  const users = db.collection('users');
  if (!(await users.countDocuments({ role: 'admin' }))) {
    const existing = await users.findOne({ email: ADMIN.email });
    if (existing) await users.updateOne({ _id: existing._id }, { $set: { role: 'admin' } });
    else await users.insertOne({ name: ADMIN.name, email: ADMIN.email, password: await bcrypt.hash(ADMIN.password, 10), role: 'admin', phone: '', saved: [] });
    console.log(`[seed] Agent login → ${ADMIN.email} / ${ADMIN.password}`);
  }
  db.flush?.();
}
