// Private viewings: Monday–Saturday, five 75-minute appointments a day, one household each.
export const SLOTS = ['10:00', '11:30', '13:00', '14:30', '16:00'];
export const BOOKING_WINDOW_DAYS = 21;
export const MIN_NOTICE_HOURS = 18;

const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function slotDate(date, slot) {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = slot.split(':').map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

// Every bookable (date, slot) pair from now until the end of the booking window.
export function upcomingDays(now = new Date()) {
  const days = [];
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = 0; i <= BOOKING_WINDOW_DAYS; i++) {
    const d = new Date(start.getTime() + i * 864e5);
    if (d.getDay() === 0) continue; // closed on Sundays
    const date = ymd(d);
    const slots = SLOTS.filter((s) => slotDate(date, s).getTime() - now.getTime() >= MIN_NOTICE_HOURS * 36e5);
    if (slots.length) days.push({ date, weekday: d.getDay(), slots });
  }
  return days;
}

export function isBookable(date, slot, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !SLOTS.includes(slot)) return false;
  return upcomingDays(now).some((d) => d.date === date && d.slots.includes(slot));
}
