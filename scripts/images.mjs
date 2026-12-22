#!/usr/bin/env node
// Image pipeline for the site.
//
//   node scripts/images.mjs build          Scan public/images/{ai,stock} and write lib/images.manifest.json
//   node scripts/images.mjs fetch [--force] Download stock photos from Pexels for empty slots, then build
//                                           (needs PEXELS_API_KEY in the environment or .env.local)
//
// AI or real photos in public/images/ai/<slot>.(jpg|jpeg|png|webp) always win over stock.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dirs = { ai: path.join(root, "public/images/ai"), stock: path.join(root, "public/images/stock") };
const manifestPath = path.join(root, "lib/images.manifest.json");
const creditsPath = path.join(dirs.stock, "credits.json");

// Read slot definitions from lib/images.ts without a TS toolchain.
function readSlots() {
  const src = fs.readFileSync(path.join(root, "lib/images.ts"), "utf8");
  const slots = {};
  const re = /"?([a-z0-9-]+)"?:\s*\{\s*aspect:\s*"([^"]+)",\s*query:\s*"([^"]+)",\s*orientation:\s*"([^"]+)"\s*\}/g;
  for (const m of src.matchAll(re)) slots[m[1]] = { aspect: m[2], query: m[3], orientation: m[4] };
  return slots;
}

// ---- image dimensions (JPEG / PNG / WebP) without dependencies ----
function dimensions(file) {
  const b = fs.readFileSync(file);
  if (b[0] === 0x89 && b.toString("ascii", 1, 4) === "PNG") return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (chunk === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const bits = b.readUInt32LE(21);
      return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
    }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      const len = b.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
      }
      i += 2 + len;
    }
  }
  throw new Error(`Unsupported or corrupt image: ${file}`);
}

function findFile(dir, slot) {
  for (const ext of ["jpg", "jpeg", "png", "webp"]) {
    const f = path.join(dir, `${slot}.${ext}`);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

function build() {
  const slots = readSlots();
  const credits = fs.existsSync(creditsPath) ? JSON.parse(fs.readFileSync(creditsPath, "utf8")) : {};
  const manifest = {};
  let ai = 0, stock = 0, empty = 0;
  for (const slot of Object.keys(slots)) {
    const aiFile = findFile(dirs.ai, slot);
    const stockFile = findFile(dirs.stock, slot);
    const file = aiFile ?? stockFile;
    if (!file) { empty++; continue; }
    const { width, height } = dimensions(file);
    const rel = "/" + path.relative(path.join(root, "public"), file).split(path.sep).join("/");
    manifest[slot] = { src: rel, width, height, source: aiFile ? "ai" : "stock", ...(aiFile ? {} : { credit: credits[slot] ?? null }) };
    if (aiFile) ai++;
    else stock++;
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`[images] manifest: ${ai} ai/own, ${stock} stock, ${empty} empty (of ${Object.keys(slots).length})`);
}

function loadEnvKey() {
  if (process.env.PEXELS_API_KEY) return process.env.PEXELS_API_KEY;
  for (const f of [".env.local", ".env"]) {
    const p = path.join(root, f);
    if (!fs.existsSync(p)) continue;
    const m = fs.readFileSync(p, "utf8").match(/^PEXELS_API_KEY=(.+)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  return null;
}

async function fetchStock(force) {
  const key = loadEnvKey();
  if (!key) {
    console.error("[images] PEXELS_API_KEY is missing. Get a free key at https://www.pexels.com/api/ and add it to .env.local");
    process.exit(1);
  }
  fs.mkdirSync(dirs.stock, { recursive: true });
  const slots = readSlots();
  const credits = fs.existsSync(creditsPath) ? JSON.parse(fs.readFileSync(creditsPath, "utf8")) : {};
  const used = new Set(Object.values(credits).map((c) => c?.id));

  for (const [slot, def] of Object.entries(slots)) {
    if (!force && (findFile(dirs.stock, slot) || findFile(dirs.ai, slot))) continue;
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(def.query)}&orientation=${def.orientation}&per_page=15&size=large`;
    const res = await fetch(url, { headers: { Authorization: key } });
    if (!res.ok) { console.error(`[images] ${slot}: search failed (${res.status})`); continue; }
    const data = await res.json();
    // Skip photos already used in another slot so the site doesn't repeat itself.
    const photo = data.photos?.find((p) => !used.has(p.id));
    if (!photo) { console.warn(`[images] ${slot}: no results for "${def.query}"`); continue; }
    const img = await fetch(photo.src.large2x);
    fs.writeFileSync(path.join(dirs.stock, `${slot}.jpg`), Buffer.from(await img.arrayBuffer()));
    used.add(photo.id);
    credits[slot] = { id: photo.id, photographer: photo.photographer, photographerUrl: photo.photographer_url, url: photo.url, alt: photo.alt };
    console.log(`[images] ${slot}: ${photo.url} (by ${photo.photographer})`);
  }
  fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 2) + "\n");
  build();
}

const [cmd, flag] = process.argv.slice(2);
if (cmd === "fetch") await fetchStock(flag === "--force");
else build();
