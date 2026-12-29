// Cuts the founder portrait out of its flat studio background and writes a
// transparent WebP, so it can stand on the page's own decoration.
// Run with: node scripts/cutout-founder.mjs
import sharp from "sharp";
import path from "node:path";

const SRC = path.join(process.cwd(), "assets", "source-images", "nilesh gawad image.jpeg");
const DEST = path.join(process.cwd(), "public", "media", "founder-cutout.webp");

/** How far from the background colour still counts as background (JPEG noise). */
const TOLERANCE = 7;
/** Width in pixels of the soft edge that gets partial transparency. */
const EDGE = 4;

const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const bg = [data[0], data[1], data[2]];

// Distance of every pixel from the background colour.
const diff = new Uint8Array(w * h);
for (let i = 0; i < w * h; i++) {
  diff[i] = Math.max(...[0, 1, 2].map((c) => Math.abs(data[i * 3 + c] - bg[c])));
}

// Flood in from the borders, so light areas inside the figure are never touched.
const depth = new Uint8Array(w * h).fill(255);
let frontier = [];
const seed = (i) => {
  if (depth[i] === 255 && diff[i] <= TOLERANCE) {
    depth[i] = 0;
    frontier.push(i);
  }
};
for (let x = 0; x < w; x++) [x, (h - 1) * w + x].forEach(seed);
for (let y = 0; y < h; y++) [y * w, y * w + w - 1].forEach(seed);
const neighbours = (i) => {
  const x = i % w;
  return [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w].filter((n) => n >= 0 && n < w * h);
};
const background = [];
while (frontier.length) {
  const i = frontier.pop();
  background.push(i);
  neighbours(i).forEach(seed);
}

// Grow a thin band into the figure: these are the blended edge pixels.
frontier = background;
for (let d = 1; d <= EDGE; d++) {
  const next = [];
  for (const i of frontier) {
    for (const n of neighbours(i)) {
      if (depth[n] !== 255) continue;
      depth[n] = d;
      next.push(n);
    }
  }
  frontier = next;
}

const out = Buffer.alloc(w * h * 4);
for (let i = 0; i < w * h; i++) {
  let alpha = depth[i] === 0 ? 0 : 1;
  if (depth[i] > 0 && depth[i] <= EDGE) {
    // Compare with the most solid pixel nearby to estimate the coverage.
    const x = i % w;
    const y = (i - x) / w;
    let solid = 1;
    for (let yy = Math.max(0, y - EDGE); yy <= Math.min(h - 1, y + EDGE); yy++)
      for (let xx = Math.max(0, x - EDGE); xx <= Math.min(w - 1, x + EDGE); xx++) solid = Math.max(solid, diff[yy * w + xx]);
    alpha = Math.min(1, diff[i] / (solid * 0.85));
  }
  // Take the background's share back out of the colour, or a pale halo remains.
  for (let c = 0; c < 3; c++) {
    const v = alpha > 0 ? (data[i * 3 + c] - (1 - alpha) * bg[c]) / alpha : 0;
    out[i * 4 + c] = Math.max(0, Math.min(255, Math.round(v)));
  }
  out[i * 4 + 3] = Math.round(alpha * 255);
}

const result = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 86, alphaQuality: 95, effort: 5 }).toFile(DEST);
console.log(`founder-cutout.webp ${result.width}x${result.height} ${Math.round(result.size / 1024)} KB`);
