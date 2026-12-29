// Derives the full-colour + white-knockout logo variants from the raw brand PNG.
import sharp from "sharp";
import path from "node:path";

const SRC = path.join(process.cwd(), "assets", "source-images", "LAXMI DEVELOPERS Green Monogram Logo.png");
const OUT = path.join(process.cwd(), "public", "media");
const WIDTH = 720;

// The source already has a transparent ground, but its background removal left
// near-invisible specks around the artwork. Clear them so they neither show up
// in the white knockout nor throw off the trim.
const NOISE_ALPHA = 32;

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const px = Buffer.from(data);
for (let i = 0; i < px.length; i += 4) {
  if (px[i + 3] < NOISE_ALPHA) px.fill(0, i, i + 4);
}

const trimmed = await sharp(px, { raw: { width: info.width, height: info.height, channels: 4 } })
  .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
  .png()
  .toBuffer();

const mark = await sharp(trimmed)
  .resize({ width: WIDTH })
  .png({ compressionLevel: 9 })
  .toFile(path.join(OUT, "logo-mark.png"));

// White knockout: keep the shape's alpha, flood every visible pixel to white.
await sharp(trimmed)
  .resize({ width: WIDTH })
  .composite([{ input: { create: { width: mark.width, height: mark.height, channels: 3, background: "#ffffff" } }, blend: "in" }])
  .png({ compressionLevel: 9 })
  .toFile(path.join(OUT, "logo-white.png"));

console.log(`logo-mark.png + logo-white.png at ${mark.width}x${mark.height}`);
