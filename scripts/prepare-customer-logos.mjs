/**
 * Build the customer logo set from the client's PDF.
 *
 *   node scripts/prepare-customer-logos.mjs "Cutomer Logo.pdf"
 *
 * Needs poppler (`brew install poppler`) for pdfimages. Writes
 * public/assets/customers/logo-NN.webp, NN being the page in the PDF. Names and
 * alt text live in src/content/clients.ts, keyed by file, so this script knows
 * nothing about which company is which.
 *
 * WHAT THE PDF IS. One logo per page, each an embedded raster, some with a
 * separate transparency mask. They arrive at wildly different sizes (228px to
 * 960px wide), some on a plain white page, some on a pale grey box, a few on a
 * solid black tile. Shown side by side they would look like forty-seven
 * screenshots. So each is normalised, never redrawn:
 *
 *  1. Rejoin the mask, if any, and flatten onto white.
 *  2. If the background is a near-white grey (a box, not part of the design),
 *     scale it up to pure white. Black tiles and designed backgrounds are left
 *     alone: they ARE the logo.
 *  3. Trim the white margin, so every logo fills its tile the same way.
 *  4. Fit inside 320x160 without enlarging. The tiles show a logo about 56px
 *     tall, so this is roughly 2x; a source smaller than that stays at its own
 *     size and is shown slightly softer rather than invented upwards.
 *
 * There is no upscaling, sharpening or redrawing anywhere, so a logo is never
 * altered, only framed.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

const pdf = process.argv[2];
if (!pdf) {
  console.error('usage: node scripts/prepare-customer-logos.mjs "Cutomer Logo.pdf"');
  process.exit(1);
}

const OUT = "public/assets/customers";
const BOX = { width: 320, height: 160 };

/**
 * Per-page adjustments, for the few logos the generic rules get wrong.
 * `inset`: fraction trimmed from the left and right after the margin trim. The
 * blue cow logo (page 14) carries a hairline frame down each side that is an
 * artefact of the export, not part of the mark.
 */
const OVERRIDES = { 14: { inset: 0.02 } };

const work = mkdtempSync(path.join(tmpdir(), "logos-"));
try {
  execFileSync("pdfimages", ["-png", "-p", pdf, path.join(work, "img")], { stdio: "inherit" });
} catch {
  console.error("pdfimages failed. Install poppler: brew install poppler");
  process.exit(1);
}

/** page -> { image, mask } from pdfimages' img-PPP-NNN.png names. */
const pages = new Map();
for (const file of readdirSync(work).sort()) {
  const m = /^img-(\d+)-\d+\.png$/.exec(file);
  if (!m) continue;
  const page = Number(m[1]);
  const meta = await sharp(path.join(work, file)).metadata();
  const entry = pages.get(page) ?? {};
  // A mask is a single grey channel; an image has colour.
  if (meta.channels === 1 && entry.image) entry.mask = file;
  else if (!entry.image) entry.image = file;
  else entry.mask = file;
  pages.set(page, entry);
}

mkdirSync(OUT, { recursive: true });

/** Median of the four corners, if they agree: the background colour. */
async function cornerColour(buffer) {
  const { data, info } = await sharp(buffer).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const at = (x, y) => [0, 1, 2].map((c) => data[(y * width + x) * 3 + c]);
  const spots = [at(2, 2), at(width - 3, 2), at(2, height - 3), at(width - 3, height - 3)];
  const channel = (c) => spots.map((s) => s[c]).sort((a, b) => a - b);
  const spread = Math.max(...[0, 1, 2].map((c) => channel(c)[3] - channel(c)[0]));
  return { rgb: [0, 1, 2].map((c) => channel(c)[1]), agree: spread <= 8 };
}

let count = 0;
for (const [page, { image, mask }] of [...pages].sort((a, b) => a[0] - b[0])) {
  let buffer;
  if (mask) {
    // Interleave colour and mask by hand. sharp's joinChannel quietly returned
    // an image with no alpha for some of these, which showed up as black where
    // the logo should have been transparent.
    const rgb = await sharp(path.join(work, image)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const grey = await sharp(path.join(work, mask)).greyscale().raw().toBuffer();
    const { width, height } = rgb.info;
    if (grey.length !== width * height) throw new Error(`page ${page}: mask size does not match image`);
    const rgba = Buffer.alloc(width * height * 4);
    for (let i = 0; i < width * height; i++) {
      rgba[i * 4] = rgb.data[i * 3];
      rgba[i * 4 + 1] = rgb.data[i * 3 + 1];
      rgba[i * 4 + 2] = rgb.data[i * 3 + 2];
      rgba[i * 4 + 3] = grey[i];
    }
    buffer = await sharp(rgba, { raw: { width, height, channels: 4 } })
      .flatten({ background: "#ffffff" })
      .png()
      .toBuffer();
  } else {
    buffer = await sharp(path.join(work, image)).flatten({ background: "#ffffff" }).png().toBuffer();
  }

  // A pale grey box is an export artefact; a dark or coloured ground is the logo.
  const { rgb, agree } = await cornerColour(buffer);
  let lifted = false;
  if (agree && Math.min(...rgb) >= 225 && Math.min(...rgb) < 254) {
    buffer = await sharp(buffer)
      .linear(rgb.map((v) => 255 / v), [0, 0, 0])
      .png()
      .toBuffer();
    lifted = true;
  }

  buffer = await sharp(buffer).trim({ background: "#ffffff", threshold: 14 }).png().toBuffer();

  const override = OVERRIDES[page];
  if (override?.inset) {
    const { width, height } = await sharp(buffer).metadata();
    const cut = Math.round(width * override.inset);
    buffer = await sharp(buffer).extract({ left: cut, top: 0, width: width - 2 * cut, height }).png().toBuffer();
  }

  const name = `logo-${String(page).padStart(2, "0")}.webp`;
  await sharp(buffer)
    .resize({ ...BOX, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile(path.join(OUT, name));
  const out = await sharp(path.join(OUT, name)).metadata();
  console.log(`  ${name}  ${out.width}x${out.height}${lifted ? "  (grey box lifted to white)" : ""}`);
  count++;
}

rmSync(work, { recursive: true, force: true });
console.log(`\n${count} logos written to ${OUT}`);
