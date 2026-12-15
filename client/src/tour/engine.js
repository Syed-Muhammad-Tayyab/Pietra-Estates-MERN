// Pietra tour engine — turns residences into one continuous camera timeline.
// Developed by Syed Muhammad Tayyab
//
// Units: 1 unit = one screen height of scrolling (100vh).
// Per building: exterior (a long look at the design) → room → turn → room → turn → …
// Rooms of one house are linked: the camera turns left or right into the next room.
// Only when a building is finished does a short corridor lead on to the next one.

export const CATEGORY_LABELS = {
  entrance: 'Entrance & halls',
  living: 'Living spaces',
  kitchen: 'Kitchen & dining',
  bedroom: 'Bedrooms & suites',
  bath: 'Bathrooms',
  outdoor: 'Outdoor & pool',
};
const ORDER = Object.keys(CATEGORY_LABELS);

export const DUR = { exterior: 5.2, room: 4.4, link: 1.5, corridor: 2.2, final: 1.6 };

const ORDINALS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];
export const ordinal = (i) => ORDINALS[i] || `No. ${i + 1}`;
const short = (name) => String(name || '').replace(/^The /i, '');

// Rooms in walking order: by type, keeping the agent's order inside each type.
export function orderRooms(rooms = []) {
  return rooms
    .map((r, i) => ({ ...r, category: ORDER.includes(r.category) ? r.category : 'living', _i: i }))
    .sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category) || a._i - b._i);
}

// eye level: a little below the middle unless the photo says otherwise, never up at the ceiling
export const focusY = (room) => Math.min(0.72, Math.max(0.45, room?.focus?.y ?? 0.56));

export function buildTimeline(buildings, { final = true } = {}) {
  const shots = [];
  const stops = [];
  const ranges = [];
  let t = 0;
  const add = (shot) => {
    const s = { ...shot, start: t, end: t + shot.dur, id: shots.length };
    shots.push(s);
    t += shot.dur;
    return s;
  };

  buildings.forEach((b, bi) => {
    const rooms = orderRooms(b.rooms);
    const parts = [...new Set(rooms.map((r) => r.category))];
    const bStart = t;
    const info = { building: b, bi, count: buildings.length, rooms: rooms.length, parts: parts.length };

    if (bi > 0) {
      const prev = orderRooms(buildings[bi - 1].rooms);
      add({ type: 'corridor', dur: DUR.corridor, from: prev.at(-1)?.image || buildings[bi - 1].cover, to: b.cover, prevName: buildings[bi - 1].name, ...info });
    }
    const ext = add({ type: 'exterior', dur: DUR.exterior, image: b.cover, fx: b.coverFocus?.x ?? 0, fy: b.coverFocus?.y ?? 0.56, ...info });
    stops.push({ label: buildings.length > 1 ? b.name : 'Exterior', at: bi > 0 ? ext.start - DUR.corridor : ext.start, bi });

    rooms.forEach((room, ri) => {
      const pi = parts.indexOf(room.category);
      // the camera glides towards the side of the photo where the room is, then turns on into the next room that way
      const fx = room.focus?.x ?? 0;
      const dir = Math.abs(fx) >= 0.1 ? Math.sign(fx) : ri % 2 ? -1 : 1;
      if (ri > 0) {
        const newPart = rooms[ri - 1].category !== room.category;
        add({
          type: 'link', dur: DUR.link, from: rooms[ri - 1].image, to: room.image, dir: rooms[ri - 1].dir ?? dir, ...info,
          fromY: focusY(rooms[ri - 1]), toY: focusY(room),
          next: room.name, part: newPart ? { index: pi, label: CATEGORY_LABELS[room.category] } : null,
        });
      }
      const last = ri === rooms.length - 1;
      room.dir = dir;
      const sh = add({
        type: 'room', dur: DUR.room, image: room.image, room, ri, pi, dir, fy: focusY(room), ...info,
        partLabel: CATEGORY_LABELS[room.category], side: dir > 0 ? 'l' : 'r', first: ri === 0,
        exit: !last ? 'link' : bi < buildings.length - 1 ? 'corridor' : 'final',
      });
      if (buildings.length === 1) stops.push({ label: short(room.name), at: sh.start + sh.dur * 0.25, bi });
    });
    ranges.push({ bi, start: bStart, end: t, name: b.name });
  });

  if (final) {
    const last = buildings.at(-1);
    const f = add({ type: 'final', dur: DUR.final, image: orderRooms(last?.rooms).at(-1)?.image || last?.cover, building: last, bi: buildings.length - 1, count: buildings.length });
    stops.push({ label: buildings.length > 1 ? 'The end' : 'Viewing', at: f.end, bi: buildings.length - 1 });
  }
  return { shots, stops, ranges, total: t };
}

// ---------- tiny maths helpers shared by the renderer ----------
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (p, a, b) => cl((p - a) / (b - a));
export const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2); // easeInOutCubic
export const soft = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2); // easeInOutQuad
export const lerp = (a, b, x) => a + (b - a) * x;
