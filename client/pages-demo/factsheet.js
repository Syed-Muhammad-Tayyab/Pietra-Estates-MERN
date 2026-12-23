// Browser version of server/lib/factsheet.js: the PDF is made by the same code on the server and
// pre-rendered for every residence while GitHub Actions builds the site (see vite.config.js).
export const loadImage = async () => null;
export async function writeFactSheet(res, residence) {
  const r = await fetch(`${import.meta.env.BASE_URL}factsheets/${residence.slug}.pdf`);
  if (!r.ok) {
    res.status(404).json({ message: 'The live demo has fact sheets for the nine original residences only' });
    return;
  }
  res.send(await r.blob());
}
