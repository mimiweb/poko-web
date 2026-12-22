// 테마별 공유 미리보기(OG) 이미지 1200×630 PNG를 만듭니다. 소원 내용은 들어가지 않습니다.
import zlib from 'node:zlib';
import fs from 'node:fs';
import { buildScene, objSprite, hstr, SAMPLE, fm, shadow, POKO1 } from '../src/engine.js';

const W = 1200, H = 630;
function canvas() { const b = Buffer.alloc(W * H * 4); return { b, fill(x, y, w, h, col) {
  const m = col.match(/^#([0-9a-f]{6})$/i) || null; let r, g, bl, a;
  if (m) { const n = parseInt(m[1], 16); r = n >> 16; g = (n >> 8) & 255; bl = n & 255; a = 1; }
  else { const p = col.match(/rgba\(([^)]+)\)/); if (!p) return; [r, g, bl, a] = p[1].split(',').map(Number); }
  const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(W, Math.round(x + w)), y1 = Math.min(H, Math.round(y + h));
  for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const i = (yy * W + xx) * 4;
    b[i] = b[i] * (1 - a) + r * a; b[i + 1] = b[i + 1] * (1 - a) + g * a; b[i + 2] = b[i + 2] * (1 - a) + bl * a; b[i + 3] = 255; }
} }; }
const RE = /(-?[\d.]+)px (-?[\d.]+)px 0 (#[0-9a-fA-F]{6}|rgba\([^)]*\))/g;
function drawShadow(c, sh, ox, oy, p) { if (!sh || sh === 'none') return; for (const m of sh.matchAll(RE)) c.fill(ox + +m[1], oy + +m[2], p, p, m[3]); }

const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (buf) => { let c = -1; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function chunk(type, data) { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); }
function png(c) {
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; c.b.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

fs.mkdirSync('public/og', { recursive: true });
for (const theme of ['tree', 'garden', 'sky', 'bowl', 'island', 'village']) {
  const c = canvas(), px = 7, names = SAMPLE.slice(0, 22), ox = 130, oy = 35;
  c.fill(0, 0, W, H, '#ECE6FF');
  for (let y = 10; y < H; y += 20) for (let x = 10; x < W; x += 20) c.fill(x - 2, y - 2, 4, 4, '#DCD2FF');
  const sc = buildScene(theme, px, 72, 80, 3, 'day');
  c.fill(ox - 6, oy - 6, sc.W + 12, sc.H + 12, '#3B2C4A');
  const layers = [];
  sc.bands.forEach((b) => layers.push({ z: -3, f: () => c.fill(ox, oy + b.top, sc.W, Math.min(b.h, sc.H - b.top), b.c) }));
  sc.back.forEach((s) => layers.push({ z: -2, f: () => drawShadow(c, s.sh, ox + s.x, oy + s.y, px) }));
  sc.clouds.forEach((s, i) => layers.push({ z: -1, f: () => drawShadow(c, s.sh, ox + [30, 260, 350, 150][i] , oy + s.y, px) }));
  sc.scene.forEach((s) => layers.push({ z: s.z || 1, f: () => drawShadow(c, s.sh, ox + s.x, oy + s.y, px) }));
  if (sc.tree) layers.push({ z: 5, f: () => sc.canopy.forEach((s) => drawShadow(c, s.sh, ox + sc.tree.x + s.x, oy + sc.tree.y + s.y, px)) });
  sc.slots.slice(0, names.length).forEach((s, i) => { const sh = objSprite(sc, s, (hstr(names[i]) + i) % 6, px);
    const bx = s.layer === 'c' ? sc.tree.x : 0, by = s.layer === 'c' ? sc.tree.y : 0;
    layers.push({ z: s.layer === 'c' ? 5.5 : s.z, f: () => drawShadow(c, sh, ox + bx + s.x * px, oy + by + s.y * px, px) }); });
  layers.push({ z: 30, f: () => drawShadow(c, sc.signSh, ox + sc.signX, oy + sc.signY, px) });
  layers.push({ z: 50, f: () => drawShadow(c, sc.poko1, ox + sc.walkL + 40, oy + sc.walkT, px) });
  layers.sort((a, b) => a.z - b.z).forEach((l) => l.f());
  // 오른쪽: 큰 포코
  drawShadow(c, shadow(fm(POKO1), { k: '#3B2C4A', m: '#FFE9A8', M: '#F2C46D', o: '#3B2C4A', c: '#FF9EB5', l: '#5CCB72' }, 22), 800, 180, 22);
  fs.writeFileSync(`public/og/${theme}.png`, png(c));
  console.log('og', theme);
}
