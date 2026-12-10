import sharp from 'sharp';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const src = resolve(root, 'public/media/ui/Logo_Amy.png');
const out = resolve(root, 'public');

const BG = { r: 15, g: 118, b: 110 }; // #0f766e

async function icon(size, filename, padding = 0) {
  const logoSize = size - padding * 2;
  const logo = await sharp(src)
    .resize(logoSize, logoSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  await sharp({ create: { width: size, height: size, channels: 4, background: { ...BG, alpha: 255 } } })
    .composite([{ input: logo, left: padding, top: padding }])
    .png()
    .toFile(resolve(out, filename));

  console.log(`✓ ${filename} (${size}×${size}, padding=${padding})`);
}

// Standard icons — no padding
await icon(192, 'icon-192.png');
await icon(512, 'icon-512.png');

// Maskable icons — 10% safe zone per spec (W3C recommends icon fills to safe zone edge)
// Safe zone = 80% of icon size, so padding = 10% on each side
await icon(192, 'icon-maskable-192.png', Math.round(192 * 0.1));
await icon(512, 'icon-maskable-512.png', Math.round(512 * 0.1));

// Apple touch icon
await icon(180, 'apple-touch-icon.png');

console.log('\nAll icons generated.');
