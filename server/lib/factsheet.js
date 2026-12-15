// Server-side PDF fact sheet for a residence — "every cost on the table".
// Developed by Syed Muhammad Tayyab
import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const NAVY = '#0b1020';
const AMBER = '#c8955a';
const INK = '#1c2233';
const DIM = '#6b7186';
const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
// The built-in PDF fonts only cover WinAnsi, so swap characters they can't draw.
const clean = (t = '') => String(t).replace(/m²/g, 'sq m').replace(/[−–—]/g, '-').replace(/≈/g, '~');

// Find a photo for the PDF: bundled images (client/public or the built dist) or an uploaded one from the database.
export async function loadImage(url, db, origin = null) {
  if (!url) return null;
  if (url.startsWith('/api/images/')) {
    const doc = await db.collection('images').findOne({ _id: url.split('/').pop() });
    return doc && /jpe?g|png/.test(doc.contentType) ? Buffer.from(doc.data, 'base64') : null;
  }
  for (const base of [path.join(ROOT, 'client', 'public'), path.join(ROOT, 'dist'), path.join(process.cwd(), 'client', 'public')]) {
    const p = path.join(base, decodeURIComponent(url));
    if (p.startsWith(base) && fs.existsSync(p) && /\.(jpe?g|png)$/i.test(p)) return p;
  }
  // On Vercel the photo may not be inside the function bundle — fetch it from the site itself.
  if (origin && /\.(jpe?g|png)$/i.test(url)) {
    try {
      const res = await fetch(new URL(url, origin), { signal: AbortSignal.timeout(6000) });
      if (res.ok) return Buffer.from(await res.arrayBuffer());
    } catch { /* PDF is still produced without the photo */ }
  }
  return null;
}

export function writeFactSheet(res, r, cover = null) {
  const doc = new PDFDocument({ size: 'A4', margin: 0, info: { Title: `${r.name} — Fact sheet`, Author: 'Pietra Estates · Developed by Syed Muhammad Tayyab' } });
  doc.pipe(res);
  const W = doc.page.width;
  const M = 48;

  // header band
  doc.rect(0, 0, W, 64).fill(NAVY);
  doc.fillColor('#fbf6ee').font('Times-Roman').fontSize(20).text('Pietra Estates', M, 20);
  doc.font('Helvetica').fontSize(8.5).fillColor('#f2c48d').text('DEVELOPED BY SYED MUHAMMAD TAYYAB', M, 28, { width: W - 2 * M, align: 'right', characterSpacing: 1.2 });

  // cover photo
  let y = 64;
  if (cover) {
    doc.save().rect(0, y, W, 250).clip().image(cover, 0, y, { cover: [W, 250], align: 'center', valign: 'center' }).restore();
    y += 250;
  }
  y += 26;
  doc.fillColor(INK).font('Times-Roman').fontSize(30).text(r.name, M, y);
  y = doc.y + 2;
  doc.font('Helvetica').fontSize(11).fillColor(DIM).text(`${r.area}, ${r.region}  ·  ${statusLabel(r.status)}`, M, y);
  doc.font('Helvetica-Bold').fontSize(20).fillColor(INK).text(r.price ? money(r.price) : 'Price on request', M, y - 18, { width: W - 2 * M, align: 'right' });
  y = doc.y + 16;

  // key facts row
  const facts = [[r.beds, 'Bedrooms'], [r.baths, 'Bathrooms'], [(r.sqft || 0).toLocaleString('en-US'), 'Sq ft'], [r.lotAcres || '—', 'Acres'], [r.yearBuilt || '—', 'Built']];
  const cw = (W - 2 * M) / facts.length;
  doc.moveTo(M, y).lineTo(W - M, y).strokeColor('#e3ddd2').stroke();
  facts.forEach(([v, l], i) => {
    doc.font('Helvetica-Bold').fontSize(15).fillColor(INK).text(String(v), M + i * cw, y + 12, { width: cw, align: 'center' });
    doc.font('Helvetica').fontSize(8.5).fillColor(DIM).text(l.toUpperCase(), M + i * cw, y + 32, { width: cw, align: 'center', characterSpacing: 1 });
  });
  y += 54;
  doc.moveTo(M, y).lineTo(W - M, y).strokeColor('#e3ddd2').stroke();
  y += 18;

  // description + costs side by side
  const colW = (W - 2 * M - 30) / 2;
  doc.font('Helvetica-Bold').fontSize(9).fillColor(AMBER).text('THE HOUSE', M, y, { characterSpacing: 1.4 });
  doc.font('Helvetica').fontSize(10).fillColor(INK).text(clean(r.description || r.headline || ''), M, y + 16, { width: colW, lineGap: 2 });
  if (r.architect) doc.moveDown(0.6).fontSize(9).fillColor(DIM).text(`Architect: ${r.architect}`, { width: colW });
  const leftEnd = doc.y;

  const x2 = M + colW + 30;
  doc.font('Helvetica-Bold').fontSize(9).fillColor(AMBER).text('EVERY COST ON THE TABLE · PER YEAR', x2, y, { characterSpacing: 1.4 });
  const c = r.costs || {};
  const rows = [['Property tax (est.)', c.propertyTax], ['HOA / association', c.hoa], ['Insurance (est.)', c.insurance], ['Maintenance (est.)', c.maintenance]];
  let ry = y + 18;
  rows.forEach(([l, v]) => {
    doc.font('Helvetica').fontSize(10).fillColor(INK).text(l, x2, ry);
    doc.text(v ? money(v) : '—', x2, ry, { width: colW, align: 'right' });
    ry += 18;
    doc.moveTo(x2, ry - 4).lineTo(x2 + colW, ry - 4).strokeColor('#efe9df').stroke();
  });
  const total = rows.reduce((s, [, v]) => s + (v || 0), 0);
  doc.font('Helvetica-Bold').fontSize(11).text('Annual running cost', x2, ry + 2);
  doc.text(money(total), x2, ry + 2, { width: colW, align: 'right' });
  doc.font('Helvetica').fontSize(9).fillColor(DIM).text(`About ${money(total / 12)} per month`, x2, ry + 18, { width: colW, align: 'right' });

  y = Math.max(leftEnd, ry + 36) + 18;

  // rooms
  if (r.rooms?.length && y < 700) {
    doc.font('Helvetica-Bold').fontSize(9).fillColor(AMBER).text('ROOM BY ROOM', M, y, { characterSpacing: 1.4 });
    y += 16;
    for (const room of r.rooms) {
      if (y > 760) break;
      doc.font('Times-Roman').fontSize(14).fillColor(INK).text(room.name, M, y);
      const specs = clean((room.specs || []).map((s) => `${s.value} ${s.label}`).join('  ·  '));
      if (specs) doc.font('Helvetica').fontSize(9).fillColor(DIM).text(specs, M, y + 2, { width: W - 2 * M, align: 'right' });
      doc.font('Helvetica').fontSize(9.5).fillColor(INK).text(clean(room.text), M, y + 18, { width: W - 2 * M });
      y = doc.y + 10;
    }
  }

  // footer
  const H = doc.page.height;
  doc.rect(0, H - 40, W, 40).fill(NAVY);
  doc.font('Helvetica').fontSize(8).fillColor('#c9c4bb')
    .text('Viewings by appointment, one household at a time. Figures are estimates.', M, H - 25, { width: (W - 2 * M) * 0.55, align: 'left', lineBreak: false });
  doc.fillColor('#f2c48d').text('Pietra Estates · Developed by Syed Muhammad Tayyab', M, H - 25, { width: W - 2 * M, align: 'right', lineBreak: false });

  doc.end();
}

export const statusLabel = (s) => ({ available: 'Available', 'under-offer': 'Under offer', sold: 'Sold', 'coming-soon': 'Coming soon' }[s] || s);
