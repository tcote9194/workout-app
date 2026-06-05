// Generates branded PWA icons (no external deps) — a green dumbbell on the dark
// app background. Run: node scripts/gen-icons.mjs
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const BG = [11, 15, 20]; // #0b0f14
const FG = [74, 222, 128]; // #4ade80

// CRC32
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function rect(px, S, x0, y0, x1, y1, color) {
  for (let y = Math.floor(y0 * S); y < Math.ceil(y1 * S); y++) {
    for (let x = Math.floor(x0 * S); x < Math.ceil(x1 * S); x++) {
      const i = (y * S + x) * 4;
      px[i] = color[0];
      px[i + 1] = color[1];
      px[i + 2] = color[2];
      px[i + 3] = 255;
    }
  }
}

function makePng(S) {
  const px = Buffer.alloc(S * S * 4);
  // background
  rect(px, S, 0, 0, 1, 1, BG);
  // dumbbell
  rect(px, S, 0.3, 0.455, 0.7, 0.545, FG); // handle
  rect(px, S, 0.18, 0.34, 0.3, 0.66, FG); // left inner weight
  rect(px, S, 0.7, 0.34, 0.82, 0.66, FG); // right inner weight
  rect(px, S, 0.12, 0.4, 0.18, 0.6, FG); // left outer plate
  rect(px, S, 0.82, 0.4, 0.88, 0.6, FG); // right outer plate

  // add PNG filter byte (0) per scanline
  const raw = Buffer.alloc(S * (S * 4 + 1));
  for (let y = 0; y < S; y++) {
    raw[y * (S * 4 + 1)] = 0;
    px.copy(raw, y * (S * 4 + 1) + 1, y * S * 4, (y + 1) * S * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(S, 0);
  ihdr.writeUInt32BE(S, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

mkdirSync("public/icons", { recursive: true });
for (const size of [192, 512]) {
  writeFileSync(`public/icons/icon-${size}.png`, makePng(size));
  console.log(`wrote public/icons/icon-${size}.png`);
}
