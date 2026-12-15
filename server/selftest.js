// `npm test` — checks the parts that matter most, with no database to install.
// Developed by Syed Muhammad Tayyab
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { upcomingDays, isBookable, SLOTS } from './lib/slots.js';
import { loadImage, writeFactSheet } from './lib/factsheet.js';
import { residences } from './seed/data.js';
import { MemoryStore } from './store/memory.js';
import { ensureIndexes, ensureSeed } from './seed/seed.js';
import { ROOM_CATEGORIES } from './routes/residences.js';
import { buildTimeline, orderRooms } from '../client/src/tour/engine.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

// 0. The tour: every room has a type, and the timeline walks every room in order
for (const r of residences) for (const x of r.rooms) assert.ok(ROOM_CATEGORIES.includes(x.category), `${r.name} · ${x.name} has a room type`);
const tour = buildTimeline(residences);
const roomCount = residences.reduce((n, r) => n + r.rooms.length, 0);
const count = (type) => tour.shots.filter((s) => s.type === type).length;
assert.equal(count('room'), roomCount, 'every room is on the grand tour');
assert.equal(count('exterior'), residences.length, 'every building has a long exterior look');
assert.equal(count('link'), roomCount - residences.length, 'rooms of one house are linked by a turn, not a corridor');
assert.equal(count('corridor'), residences.length - 1, 'one corridor only between two buildings');
for (let i = 1; i < tour.shots.length; i++) assert.equal(tour.shots[i].start, tour.shots[i - 1].end, 'no gaps in the camera');
for (const r of residences) {
  assert.ok(r.coverFocus, `${r.name}: exterior focus point`);
  for (const x of r.rooms) assert.ok(x.focus && x.focus.y >= 0.4, `${r.name} · ${x.name}: focus at eye level`);
}
for (const s of tour.shots.filter((x) => x.type === 'room' && Math.abs(x.room.focus.x) >= 0.1)) assert.equal(s.dir, Math.sign(s.room.focus.x), 'the camera heads to the side where the room is');
for (const s of tour.shots.filter((x) => x.type === 'link')) assert.equal(s.from, tour.shots[s.id - 1].image, 'a turn starts from the room before it');
const marea = orderRooms(residences.find((r) => r.slug === 'casa-marea').rooms).map((x) => x.category);
assert.deepEqual(marea, ['entrance', 'living', 'kitchen', 'bedroom', 'bath'], 'rooms grouped by type');
console.log(`✓ grand tour: ${residences.length} buildings, ${roomCount} rooms, ${tour.total.toFixed(1)} screens of walking`);

// 1. Viewing diary rules
const now = new Date(2026, 11, 15, 9, 0); // Tuesday 15 Dec 2026, 09:00
const days = upcomingDays(now);
assert.ok(days.length > 10, 'booking window has days');
assert.ok(!days.some((d) => d.weekday === 0), 'closed on Sundays');
assert.equal(isBookable('2026-12-15', '16:00', now), false, '18-hour minimum notice');
assert.equal(isBookable('2026-12-16', '10:00', now), true, 'next morning is bookable');
assert.equal(isBookable('2026-12-16', '09:00', now), false, 'only published slots');
assert.equal(SLOTS.length, 5);
console.log('✓ viewing diary rules');

// 2. Every seeded photo exists
assert.equal(new Set(residences.map((r) => r.slug)).size, residences.length, 'unique slugs');
let photos = 0;
for (const r of residences) {
  for (const url of [r.cover, ...r.rooms.map((x) => x.image)]) {
    assert.ok(fs.existsSync(path.join(root, 'client', 'public', url)), `${r.slug}: ${url} exists`);
    photos++;
  }
}
console.log(`✓ ${residences.length} residences, ${photos} photographs present`);

// 3. The local store: seeding, queries, updates and the no-double-booking rule
const db = new MemoryStore();
await ensureIndexes(db);
await ensureSeed(db);
assert.equal(await db.collection('residences').countDocuments({}), residences.length);
assert.equal(await db.collection('users').countDocuments({ role: 'admin' }), 1);
const malibu = await db.collection('residences').find({ area: { $regex: 'mali', $options: 'i' } });
assert.equal(malibu.length, 1);
const sorted = await db.collection('residences').find({ published: true }, { sort: { price: -1 } });
assert.ok(sorted[0].price >= sorted[1].price, 'sorting works');
const bumped = await db.collection('residences').findOneAndUpdate({ slug: 'casa-pietra' }, { $inc: { views: 2 } });
assert.equal(bumped.views, 2);
const v = { residence: bumped._id, date: '2026-12-16', slot: '10:00', holdsSlot: true, reference: 'PV-TEST1' };
await db.collection('viewings').insertOne(v);
await assert.rejects(db.collection('viewings').insertOne({ ...v, reference: 'PV-TEST2' }), (e) => e.code === 11000, 'second household is refused');
await db.collection('viewings').updateOne({ reference: 'PV-TEST1' }, { $set: { holdsSlot: false, status: 'cancelled' } });
await db.collection('viewings').insertOne({ ...v, reference: 'PV-TEST3' }); // slot is free again after cancelling
console.log('✓ local store: seed, queries, updates, one household per slot');

// 4. PDF fact sheet
const out = path.join(os.tmpdir(), 'pietra-selftest.pdf');
const stream = fs.createWriteStream(out);
writeFactSheet(stream, residences[0], await loadImage(residences[0].cover, db));
await new Promise((res) => stream.on('finish', res));
assert.equal(fs.readFileSync(out).subarray(0, 5).toString(), '%PDF-', 'fact sheet is a PDF');
console.log(`✓ fact sheet PDF with photo (${Math.round(fs.statSync(out).size / 1024)} KB)`);
console.log('All checks passed.');
