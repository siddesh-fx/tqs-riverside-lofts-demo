import fs from 'node:fs/promises';
import path from 'node:path';

const out = path.resolve('public/assets/polyhaven');
await fs.mkdir(out, { recursive: true });
const assets = ['concrete_wall_009', 'asphalt_02', 'wood_floor_deck'];
const wanted = ['diffuse', 'rough', 'nor_gl'];

function walk(value, found = []) {
  if (!value || typeof value !== 'object') return found;
  if (Array.isArray(value)) { for (const v of value) walk(v, found); return found; }
  if (typeof value.url === 'string' && typeof value.format === 'string') found.push(value);
  for (const v of Object.values(value)) walk(v, found);
  return found;
}

for (const id of assets) {
  console.log(`Fetching Poly Haven metadata: ${id}`);
  const response = await fetch(`https://api.polyhaven.com/files/${id}`, { headers: { 'User-Agent': 'TQS-Riverside-Lofts/1.0' } });
  if (!response.ok) throw new Error(`Poly Haven API returned ${response.status} for ${id}`);
  const metadata = await response.json();
  const files = walk(metadata).filter(file => file.format === 'jpg' && /1k/i.test(file.url) && wanted.some(map => file.url.toLowerCase().includes(map)));
  for (const map of wanted) {
    const file = files.find(item => item.url.toLowerCase().includes(map));
    if (!file) { console.warn(`  No 1K JPG ${map} map found for ${id}`); continue; }
    const filename = `${id}_${map}_1k.jpg`;
    const assetResponse = await fetch(file.url, { headers: { 'User-Agent': 'TQS-Riverside-Lofts/1.0' } });
    if (!assetResponse.ok) throw new Error(`Download failed (${assetResponse.status}): ${file.url}`);
    await fs.writeFile(path.join(out, filename), Buffer.from(await assetResponse.arrayBuffer()));
    console.log(`  Saved ${filename}`);
  }
}
await fs.writeFile(path.join(out, 'CREDITS.txt'), 'Textures from Poly Haven (CC0 1.0).\nAssets: Concrete Wall 009; Asphalt 02; Wood Floor Deck.\nSource: https://polyhaven.com/\nLicense: https://polyhaven.com/license\n');
console.log('Poly Haven texture download complete.');
