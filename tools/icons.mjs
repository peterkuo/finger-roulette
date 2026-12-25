// Procedural neon ring icon for Finger Roulette (zero external dependencies).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function clamp(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function blend(bg, col, a) {
  if (a <= 0) return;
  bg[0] = clamp(bg[0] + col[0] * a);
  bg[1] = clamp(bg[1] + col[1] * a);
  bg[2] = clamp(bg[2] + col[2] * a);
}

// Shortest angular distance on circle in radians.
function arcDist(angle, start, end) {
  const span = end - start;
  const mid = start + span * 0.5;
  let d = Math.abs(angle - mid) % (Math.PI * 2);
  if (d > Math.PI) d = Math.PI * 2 - d;
  return Math.max(0, d - span * 0.5);
}

mkdirSync('icons', { recursive: true });
const segs = [
  { start: 0.25, end: 1.82, col: [0, 240, 255] },
  { start: 2.34, end: 3.91, col: [255, 42, 133] },
  { start: 4.44, end: 6.01, col: [255, 230, 0] }
];

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cx = n / 2;
  const cy = n / 2;
  const outerR = n * 0.31;
  const innerR = n * 0.205;
  const outerStroke = n * 0.036;
  const innerStroke = n * 0.015;

  for (let y = 0; y < n; y++) {
    const row = y * (n * 3 + 1);
    data[row] = 0;
    for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const dist = Math.hypot(dx, dy);
      const angle = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2);

      // Deep space OLED background (#05050A)
      const px = [5, 5, 10];

      // Ambient radial aura
      const aura = Math.max(0, 1 - dist / (n * 0.62));
      blend(px, [110, 34, 168], aura * aura * 0.32);
      blend(px, [0, 185, 220], Math.max(0, 1 - dist / (n * 0.42)) * 0.16);

      // Rounded-cap outer glowing 3-segment neon arcs
      for (const s of segs) {
        const da = arcDist(angle, s.start, s.end) * outerR;
        const dr = dist - outerR;
        const dSeg = Math.hypot(dr, da);
        const halo = Math.exp(-(dSeg * dSeg) / (outerStroke * outerStroke * 5.2));
        blend(px, s.col, halo * 0.52);
        const tube = Math.max(0, 1 - Math.max(0, dSeg - outerStroke * 0.48) / (n * 0.008));
        if (dSeg < outerStroke * 0.62) blend(px, s.col, tube * 0.95);
        if (dSeg < outerStroke * 0.28) blend(px, [255, 255, 255], (1 - dSeg / (outerStroke * 0.28)) * 0.62);
      }

      // Crisp inner counter-dashed neon ring (12 thin arcs with rounded ends)
      const segAngle = (Math.PI * 2) / 12;
      const localA = ((angle % segAngle) + segAngle) % segAngle;
      const dashDa = Math.max(0, Math.abs(localA - segAngle * 0.5) - segAngle * 0.24) * innerR;
      const dDash = Math.hypot(dist - innerR, dashDa);
      const mix = (Math.sin(angle) + 1) * 0.5;
      const dashCol = [mix * 255, 240 * (1 - mix) + 42 * mix, 255 * (1 - mix) + 133 * mix];
      blend(px, dashCol, Math.exp(-(dDash * dDash) / (innerStroke * innerStroke * 3.8)) * 0.55);
      if (dDash < innerStroke * 0.85) {
        blend(px, dashCol, Math.min(1, 1 - Math.max(0, dDash - innerStroke * 0.45) / (n * 0.006)) * 0.88);
      }

      // Glowing white-cyan touch core
      const coreGlow = Math.exp(-(dist * dist) / (n * n * 0.007));
      blend(px, [0, 240, 255], coreGlow * 0.68);
      const coreR = n * 0.056;
      if (dist < coreR * 1.25) {
        const coreA = Math.max(0, 1 - Math.max(0, dist - coreR * 0.65) / (coreR * 0.6));
        blend(px, [255, 255, 255], coreA);
      }

      const idx = row + 1 + x * 3;
      data[idx] = px[0];
      data[idx + 1] = px[1];
      data[idx + 2] = px[2];
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated smooth neon Finger Roulette icons (180, 192, 512).');
