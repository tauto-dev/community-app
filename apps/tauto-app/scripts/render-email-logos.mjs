// Rasterize the Tauto lockup into the 2x PNGs the API's transactional emails
// load (Gmail and Outlook drop SVG). Run once from the front root after a logo
// change, then commit the PNGs:
//   node apps/tauto-app/scripts/render-email-logos.mjs
// Never rename or delete the output: sent emails keep pointing at it. Version
// the filename instead.
// ponytail: sharp comes in through Next, not a direct dependency; fine for a one-off script.
import { readFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const front = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const assets = join(front, 'packages/ui/src/assets');
const out = join(front, 'apps/tauto-app/public/assets/images/email');

// 108x44 display box at 2x; the 96x32 lockup sits inset by 6px (12px at 2x).
const W = 216, H = 88, INSET = 12;

await mkdir(out, { recursive: true });
await Promise.all(['light', 'dark'].map(async (variant) => {
  const svg = await readFile(join(assets, `tauto-lockup-${variant}.svg`));
  const lockup = await sharp(svg, { density: 300 }).resize(W - 2 * INSET, H - 2 * INSET).png().toBuffer();
  // Light keeps a white chip so the dark ink survives Gmail's forced dark mode,
  // which inverts the email background but not images.
  const chip = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="16" fill="#ffffff"/></svg>`;
  const base = variant === 'light'
    ? sharp(Buffer.from(chip))
    : sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
  await base
    .composite([{ input: lockup, left: INSET, top: INSET }])
    .png()
    .toFile(join(out, `tauto-email-lockup-${variant}@2x.png`));
}));
