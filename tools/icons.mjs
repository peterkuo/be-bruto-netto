// Custom Belgian Bruto-Netto Salary icon: sage-green badge with stepped waterfall bars.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.max(x0 + r, Math.min(x1 - r, x));
  const cy = Math.max(y0 + r, Math.min(y1 - r, y));
  return Math.hypot(x - cx, y - cy) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      // Three stepped payroll bars (Gross -> Deductions -> Net) inside warm cream frame
      const bar1 = inRoundedRect(nx, ny, 0.22, 0.26, 0.78, 0.36, 0.03);
      const bar2 = inRoundedRect(nx, ny, 0.22, 0.45, 0.62, 0.55, 0.03);
      const bar3 = inRoundedRect(nx, ny, 0.22, 0.64, 0.70, 0.74, 0.03);
      const accentDot = Math.hypot(nx - 0.72, ny - 0.50) <= 0.06;
      let color = 0x345747;
      if (bar1 || bar2 || bar3) color = 0xf5f3ec;
      else if (accentDot) color = 0xd9a85f;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
