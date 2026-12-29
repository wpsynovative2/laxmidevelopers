// Builds the browser-tab and home-screen icons from the "LD" part of the logo.
// The full logo is unreadable at 16px, so the company name is cropped away.
// Run after scripts/make-logos.mjs: node scripts/make-favicon.mjs [output folder]
import sharp from "sharp";
import { writeFile } from "node:fs/promises";
import path from "node:path";

const SRC = path.join(process.cwd(), "public", "media", "logo-mark.png");
const OUT = path.resolve(process.argv[2] ?? "app");

/** Share of the logo's width taken by the monogram, before the name starts. */
const MARK_WIDTH = 0.4597;

const { width, height } = await sharp(SRC).metadata();
const { data, info } = await sharp(SRC)
  .extract({ left: 0, top: 0, width: Math.round(width * MARK_WIDTH), height })
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

// The lime line under the company name starts inside the crop. Wipe that stub,
// telling it apart from the dark green "D" beside it by how bright it is.
for (let y = Math.floor(info.height * 0.96); y < info.height; y++) {
  for (let x = Math.floor(info.width * 0.66); x < info.width; x++) {
    const i = (y * info.width + x) * 4;
    if (data[i + 1] > 100 || y > info.height * 0.99) data[i + 3] = 0;
  }
}
const mark = await sharp(data, { raw: info }).png().toBuffer();

/** The mark on a white tile, so the dark green still shows on a dark browser tab. */
async function tile(size, { padding, radius }) {
  const inner = Math.round(size * (1 - padding * 2));
  const art = await sharp(mark).resize({ width: inner, height: inner, fit: "contain", background: "#ffffff00" }).toBuffer();
  const r = Math.round(size * radius);
  const base = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="#fff"/></svg>`);
  return sharp(base).composite([{ input: art, gravity: "centre" }]).png({ compressionLevel: 9 }).toBuffer();
}

/** An .ico is a small directory followed by the images, which may be PNGs. */
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const at = 6 + i * 16;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.png)]);
}

const small = { padding: 0.03, radius: 0.16 };
const images = await Promise.all([16, 32, 48].map(async (size) => ({ size, png: await tile(size, small) })));
await writeFile(path.join(OUT, "favicon.ico"), ico(images));
await writeFile(path.join(OUT, "icon.png"), await tile(192, { padding: 0.07, radius: 0.18 }));
// iOS rounds the corners itself.
await writeFile(path.join(OUT, "apple-icon.png"), await tile(180, { padding: 0.13, radius: 0 }));
console.log(`favicon.ico, icon.png and apple-icon.png written to ${OUT}`);
