// THE SUNDAY GLOBE — front page for Sunday 6 December 2026.
// Deterministic 1024x1024 PNG generator. Node stdlib only, no network,
// no time, no randomness. Writes $MAKEFUN_OUTPUT_DIR/entry.png.
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

// ---------- tiny 5x7 bitmap font ----------
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "11110", "10001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10000", "10000", "10001", "01110"],
  d: ["00001", "00001", "01111", "10001", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01001", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "11110", "10001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00110", "00010", "00010", "10010", "01100"],
  k: ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "11110", "10001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["00000", "00000", "11110", "10001", "10001", "11110", "10000"],
  q: ["00000", "00000", "01111", "10001", "10001", "01111", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["01000", "01000", "11100", "01000", "01000", "01001", "00110"],
  u: ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10101", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00010", "00100", "00000", "00100"],
  ":": ["00000", "01100", "00000", "00000", "00000", "01100", "00000"],
  ";": ["00000", "01100", "00000", "00000", "01100", "00100", "01000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "*": ["00000", "10101", "01110", "10101", "00000", "00000", "00000"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
  "\u2014": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "\u2019": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "\u00b0": ["01100", "10010", "10010", "01100", "00000", "00000", "00000"],
  "\u2022": ["00000", "00000", "01100", "01100", "00000", "00000", "00000"],
};

// ---------- canvas ----------
const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 3);
const PAPER: [number, number, number] = [247, 242, 231];
const INK: [number, number, number] = [20, 20, 22];
const RED: [number, number, number] = [163, 22, 33];
const BLUE: [number, number, number] = [31, 58, 95];
const GREY: [number, number, number] = [90, 86, 78];

function fill(c: [number, number, number]) {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0];
    px[i * 3 + 1] = c[1];
    px[i * 3 + 2] = c[2];
  }
}
function set(x: number, y: number, c: [number, number, number]) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: [number, number, number]) {
  for (let j = y; j < y + h; j++)
    for (let i = x; i < x + w; i++) set(i, j, c);
}
function hline(x: number, y: number, w: number, c: [number, number, number], t = 1) {
  rect(x, y, w, t, c);
}
function circle(cx: number, cy: number, r: number, c: [number, number, number]) {
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) set(x, y, c);
}

// ---------- text ----------
function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}
function drawChar(x: number, y: number, ch: string, scale: number, c: [number, number, number]) {
  const g = FONT[ch] ?? FONT["?"];
  for (let r = 0; r < 7; r++)
    for (let col = 0; col < 5; col++)
      if (g[r][col] === "1")
        rect(x + col * scale, y + r * scale, scale, scale, c);
}
function drawText(x: number, y: number, s: string, scale: number, c: [number, number, number]) {
  let cx = x;
  for (const ch of s) {
    drawChar(cx, y, ch, scale, c);
    cx += 6 * scale;
  }
}
function drawCentered(y: number, s: string, scale: number, c: [number, number, number], cx0 = 0, cx1 = W) {
  drawText(cx0 + Math.floor((cx1 - cx0 - textWidth(s, scale)) / 2), y, s, scale, c);
}
// Wrap text to maxWidth px at given scale; returns lines.
function wrap(s: string, scale: number, maxWidth: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (textWidth(test, scale) <= maxWidth) {
      cur = test;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
// Draw wrapped paragraph; returns y after last line.
function para(x: number, y: number, s: string, scale: number, maxWidth: number, c: [number, number, number], lh?: number): number {
  const lines = wrap(s, scale, maxWidth);
  const lineH = lh ?? 7 * scale + 3;
  for (const ln of lines) {
    drawText(x, y, ln, scale, c);
    y += lineH;
  }
  return y;
}

// ---------- scenes (small colour illustrations) ----------
function sceneLead(x: number, y: number, w: number, h: number) {
  // Fort Hood at dusk: sky, low sun, base buildings, flagpole, fence.
  rect(x, y, w, h, [52, 68, 96]);
  circle(x + Math.floor(w * 0.78), y + 34, 22, [232, 196, 120]);
  rect(x, y + h - 46, w, 46, [38, 44, 40]);
  rect(x + 18, y + h - 96, 120, 50, [74, 78, 74]);
  rect(x + 150, y + h - 80, 90, 34, [88, 90, 86]);
  rect(x + 252, y + h - 108, 60, 62, [64, 68, 66]);
  // flagpole + US flag blocks
  rect(x + 40, y + 18, 4, h - 64, [210, 208, 200]);
  rect(x + 44, y + 18, 52, 30, [178, 34, 52]);
  for (let i = 0; i < 4; i++) rect(x + 44, y + 22 + i * 8, 52, 3, [240, 240, 235]);
  rect(x + 44, y + 18, 22, 14, [31, 58, 95]);
  // fence posts
  for (let i = 0; i < 9; i++) rect(x + 8 + i * 36, y + h - 30, 4, 30, [20, 20, 22]);
  rect(x, y, w, 3, INK);
  rect(x, y + h - 3, w, 3, INK);
  rect(x, y, 3, h, INK);
  rect(x + w - 3, y, 3, h, INK);
}
function sceneMine(x: number, y: number, w: number, h: number) {
  // Desert mountains + mine headframe.
  rect(x, y, w, h, [214, 178, 132]);
  circle(x + Math.floor(w * 0.82), y + 26, 18, [240, 214, 140]);
  // angular mountain peaks
  const peaks: [number, number, number][] = [
    [0, 130, 52],
    [110, 220, 74],
    [210, 330, 58],
    [320, 466, 48],
  ];
  for (const [x0, x1, ph] of peaks) {
    const base = y + h - 34;
    const apex = base - ph;
    const mid = Math.floor((x0 + x1) / 2);
    for (let yy = apex; yy <= base; yy++) {
      const t = (yy - apex) / (base - apex);
      const half = Math.floor(((x1 - x0) / 2) * t);
      rect(x + mid - half, yy, half * 2, 1, [146, 108, 74]);
    }
  }
  rect(x, y + h - 34, w, 34, [120, 88, 58]);
  // headframe tower
  const tx = x + 40;
  rect(tx, y + 26, 8, h - 60, [40, 36, 30]);
  rect(tx + 46, y + 26, 8, h - 60, [40, 36, 30]);
  rect(tx - 6, y + 20, 66, 8, [40, 36, 30]);
  rect(tx + 8, y + 34, 38, 4, [40, 36, 30]);
  rect(tx + 8, y + 52, 38, 4, [40, 36, 30]);
  // cable + bucket
  rect(tx + 26, y + 28, 3, 34, [30, 28, 24]);
  rect(tx + 18, y + 62, 20, 14, [60, 54, 46]);
  rect(x, y, w, 3, INK);
  rect(x, y + h - 3, w, 3, INK);
  rect(x, y, 3, h, INK);
  rect(x + w - 3, y, 3, h, INK);
}
function sceneTunnel(x: number, y: number, w: number, h: number) {
  // Tunnel mouth at night: grey wall, black arched opening, orange fire glow.
  rect(x, y, w, h, [24, 26, 34]);
  // wall
  rect(x + 14, y + 10, w - 28, h - 10, [74, 74, 80]);
  const cx = x + Math.floor(w / 2);
  const base = y + h - 16;
  // arched opening (black), 150 wide, 62 tall
  for (let yy = base - 62; yy <= base; yy++) {
    const t = (base - yy) / 62;
    const hw = Math.floor(75 * (t < 0.5 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.5) / 0.5, 2)))));
    rect(cx - hw, yy, hw * 2, 1, [14, 14, 18]);
  }
  // fire glow low inside the mouth
  circle(cx, base - 8, 26, [200, 110, 40]);
  circle(cx, base - 6, 14, [240, 170, 60]);
  // road
  rect(x, y + h - 16, w, 16, [90, 90, 92]);
  for (let i = 0; i < 6; i++) rect(x + 12 + i * 34, y + h - 9, 18, 3, [240, 220, 120]);
  // truck silhouette emerging from the mouth, lit by the glow
  rect(cx - 36, base - 44, 72, 28, [40, 40, 46]);
  rect(cx - 36, base - 54, 22, 12, [40, 40, 46]);
  rect(cx - 32, base - 52, 14, 8, [150, 160, 170]);
  circle(cx - 24, base - 14, 6, [12, 12, 14]);
  circle(cx + 20, base - 14, 6, [12, 12, 14]);
  rect(x, y, w, 3, INK);
  rect(x, y + h - 3, w, 3, INK);
  rect(x, y, 3, h, INK);
  rect(x + w - 3, y, 3, h, INK);
}
function sceneKyiv(x: number, y: number, w: number, h: number) {
  // City skyline at dusk with smoke columns.
  rect(x, y, w, h, [96, 88, 96]);
  circle(x + Math.floor(w * 0.2), y + 24, 16, [228, 200, 140]);
  const heights = [44, 62, 38, 70, 52, 40, 66, 48];
  let bx = x + 8;
  for (const hh of heights) {
    rect(bx, y + h - 30 - hh, 22, hh + 30, [38, 38, 46]);
    bx += 26;
  }
  // smoke columns
  for (let i = 0; i < 3; i++) {
    const sx = x + 60 + i * 70;
    for (let j = 0; j < 7; j++) circle(sx + (j % 2) * 6 - 3, y + 18 + j * 8, 7, [150, 148, 146]);
  }
  rect(x, y + h - 30, w, 30, [30, 30, 34]);
  rect(x, y, w, 3, INK);
  rect(x, y + h - 3, w, 3, INK);
  rect(x, y, 3, h, INK);
  rect(x + w - 3, y, 3, h, INK);
}
function sceneHeat(x: number, y: number, w: number, h: number) {
  // Blazing sun over dry ground + thermometer.
  rect(x, y, w, h, [244, 196, 120]);
  circle(x + Math.floor(w * 0.5), y + Math.floor(h * 0.42), 34, [220, 90, 30]);
  for (let a = 0; a < 12; a++) {
    const rad = (a * Math.PI) / 6;
    const x1 = x + Math.floor(w * 0.5) + Math.round(Math.cos(rad) * 42);
    const y1 = y + Math.floor(h * 0.42) + Math.round(Math.sin(rad) * 42);
    const x2 = x + Math.floor(w * 0.5) + Math.round(Math.cos(rad) * 52);
    const y2 = y + Math.floor(h * 0.42) + Math.round(Math.sin(rad) * 52);
    for (let t = 0; t <= 10; t++) {
      set(Math.round(x1 + ((x2 - x1) * t) / 10), Math.round(y1 + ((y2 - y1) * t) / 10), [220, 90, 30]);
    }
  }
  rect(x, y + h - 26, w, 26, [196, 140, 70]);
  // thermometer
  rect(x + 16, y + 16, 10, 44, [250, 250, 245]);
  rect(x + 16, y + 16, 10, 44, [250, 250, 245]);
  rect(x + 19, y + 30, 4, 26, [200, 40, 30]);
  circle(x + 21, y + 62, 9, [200, 40, 30]);
  circle(x + 21, y + 62, 9, [200, 40, 30]);
  rect(x, y, w, 3, INK);
  rect(x, y + h - 3, w, 3, INK);
  rect(x, y, 3, h, INK);
  rect(x + w - 3, y, 3, h, INK);
}
function sceneF1(x: number, y: number, w: number, h: number) {
  // Race track, checkered flag, low car.
  rect(x, y, w, h, [52, 96, 130]);
  rect(x, y + h - 44, w, 44, [70, 74, 78]);
  // track curve
  for (let i = 0; i < w; i++) {
    const ty = y + h - 44 + Math.floor(10 * Math.sin(i * 0.02));
    rect(x + i, ty, 1, 3, [240, 240, 235]);
  }
  // checkered flag
  const fx = x + w - 66;
  for (let r = 0; r < 4; r++)
    for (let c2 = 0; c2 < 5; c2++)
      if ((r + c2) % 2 === 0) rect(fx + c2 * 10, y + 14 + r * 10, 10, 10, INK);
      else rect(fx + c2 * 10, y + 14 + r * 10, 10, 10, [245, 245, 240]);
  rect(fx - 3, y + 10, 3, 62, INK);
  // car
  const carX = x + 30;
  const carY = y + h - 34;
  rect(carX, carY, 92, 12, [200, 30, 40]);
  rect(carX + 24, carY - 10, 40, 10, [200, 30, 40]);
  circle(carX + 18, carY + 12, 8, INK);
  circle(carX + 74, carY + 12, 8, INK);
  circle(carX + 18, carY + 12, 3, [200, 200, 200]);
  circle(carX + 74, carY + 12, 3, [200, 200, 200]);
  rect(x, y, w, 3, INK);
  rect(x, y + h - 3, w, 3, INK);
  rect(x, y, 3, h, INK);
  rect(x + w - 3, y, 3, h, INK);
}

// ---------- PNG encode ----------
function crc32(buf: Buffer): number {
  let table = (crc32 as unknown as { t?: Int32Array }).t;
  if (!table) {
    table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
    (crc32 as unknown as { t: Int32Array }).t = table;
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- page ----------
fill(PAPER);
const MX = 36;
const CW = W - 2 * MX; // 952

// Masthead
drawCentered(26, "THE SUNDAY GLOBE", 5, INK);
drawCentered(84, "THE WORLD IN ONE PAGE", 1, RED);
hline(MX, 104, CW, INK, 3);
hline(MX, 109, CW, INK, 1);
drawText(MX, 120, "SUNDAY 6 DECEMBER 2026", 1, INK);
drawCentered(120, "WORLD NEWS  •  ONE DAY  •  ONE PAGE", 1, GREY);
const rightTag = "PRICE: FREE";
drawText(W - MX - textWidth(rightTag, 1), 120, rightTag, 1, INK);
hline(MX, 136, CW, INK, 1);

// Lead story
let y = 152;
drawText(MX, y, "LEAD STORY  —  UNITED STATES", 1, RED);
y += 16;
drawText(MX, y, "FORT HOOD GUNMAN", 3, INK);
y += 26;
drawText(MX, y, "EXECUTED BY FIRING SQUAD", 3, INK);
y += 30;
drawText(MX, y, "First US military execution in decades ends 17-year wait for justice", 1, GREY);
y += 18;
const leadTextY = y;
const leadBody =
  "Former US Army Major Nidal Hasan was executed by firing squad on Saturday at Fort Hood, Texas, the base where he shot dead 13 people in 2009. The US Supreme Court turned down a final appeal, clearing the way for the sentence, the first carried out by the US military in more than 60 years. Army officials said the execution was carried out on Saturday.";
const leadBodyW = 600;
y = para(MX, leadTextY, leadBody, 1, leadBodyW, INK);
drawText(MX, y + 2, "Source: Reuters, 6 December 2026", 1, RED);
sceneLead(MX + 624, leadTextY, 328, 118);
drawText(MX + 624, leadTextY + 126, "Fort Hood, Texas.", 1, GREY);
y = Math.max(y + 22, leadTextY + 146);

// Rule
hline(MX, y, CW, INK, 2);
y += 14;

// Row 2: Pakistan | China tunnel
const colW = 466;
const col2X = MX + colW + 20;
drawText(MX, y, "PAKISTAN", 1, RED);
drawText(col2X, y, "CHINA", 1, RED);
y += 14;
const h2y = y;
const h2a = wrap("EIGHT HOSTAGES KILLED IN MINE SIEGE", 2, colW);
const h2b = wrap("TUNNEL FIRE IN CHINA KILLS 26", 2, colW);
for (const ln of h2a) { drawText(MX, y, ln, 2, INK); y += 18; }
let yb = h2y;
for (const ln of h2b) { drawText(col2X, yb, ln, 2, INK); yb += 18; }
const bodyY = Math.max(y, yb) + 4;
const pakBody =
  "Separatist gunmen stormed Barrick Mining's Reko Diq copper-gold camp in Balochistan and seized hostages. Eight hostages were killed, among them an Australian and two South Africans, before troops killed all seven attackers and freed more than 1,000 workers. Barrick has suspended work at the site.";
const chiBody =
  "A truck caught fire late on Friday in the Jikeng tunnel on the Shenyang-Haikou expressway in Fujian province. State media said 26 people trapped inside the tunnel were killed in the blaze, one of China's deadliest road tunnel fires in years.";
const yA = para(MX, bodyY, pakBody, 1, colW, INK);
const yB = para(col2X, bodyY, chiBody, 1, colW, INK);
const sceneY = Math.max(yA, yB) + 6;
sceneMine(MX, sceneY, colW, 96);
sceneTunnel(col2X, sceneY, colW, 96);
drawText(MX, sceneY + 102, "The Reko Diq camp, Balochistan.", 1, GREY);
drawText(col2X, sceneY + 102, "The Jikeng tunnel, Fujian.", 1, GREY);
drawText(MX, sceneY + 116, "Source: Reuters / AP, 6 December 2026", 1, RED);
drawText(col2X, sceneY + 116, "Source: Xinhua / state media, 6 December 2026", 1, RED);
y = sceneY + 138;

// Rule
hline(MX, y, CW, INK, 2);
y += 14;

// Row 3: MI6 | Australia heatwave
drawText(MX, y, "UKRAINE WAR", 1, RED);
drawText(col2X, y, "AUSTRALIA", 1, RED);
y += 14;
const h3y = y;
const h3a = wrap("MI6 CHIEF: 600,000 RUSSIAN TROOPS KILLED", 2, colW);
const h3b = wrap("AUSTRALIA SWEATS IN 40-DEGREE HEATWAVE", 2, colW);
for (const ln of h3a) { drawText(MX, y, ln, 2, INK); y += 18; }
let y3b = h3y;
for (const ln of h3b) { drawText(col2X, y3b, ln, 2, INK); y3b += 18; }
const body3Y = Math.max(y, y3b) + 4;
const mi6Body =
  "More than 600,000 Russian troops have been killed in Ukraine since the full-scale invasion, MI6 chief Blaise Metreweli said on Saturday at the Doha Forum. Russia has suffered over 1.6 million casualties, with about 50,000 killed or wounded each month.";
const heatBody =
  "Temperatures soared past 40 degrees Celsius across a huge stretch of eastern Australia on Sunday as a heatwave rolled on. States issued fire warnings as the scorching conditions continued into the weekend.";
const y3A = para(MX, body3Y, mi6Body, 1, colW, INK);
const y3B = para(col2X, body3Y, heatBody, 1, colW, INK);
const scene3Y = Math.max(y3A, y3B) + 6;
sceneKyiv(MX, scene3Y, colW, 84);
sceneHeat(col2X, scene3Y, colW, 84);
drawText(MX, scene3Y + 90, "Source: Associated Press, 6 December 2026", 1, RED);
drawText(col2X, scene3Y + 90, "Source: Australian media, 6 December 2026", 1, RED);
y = scene3Y + 112;

// Rule
hline(MX, y, CW, INK, 2);
y += 12;

// Sport strip
drawText(MX, y, "SPORT", 1, RED);
y += 14;
const sportY = y;
para(MX, sportY, "FORMULA 1: Isack Hadjar takes a maiden pole at the Abu Dhabi Grand Prix.", 1, colW, INK);
para(col2X, sportY, "FOOTBALL: Brentford 1-1 Man City — Thiago's late leveller denies Haaland.", 1, colW, INK);
y = sportY + 24;
drawText(MX, y, "Source: Dateline Wire, 6 December 2026", 1, RED);
y += 20;
y = para(MX, y, "IN BRIEF: Trump names UN ambassador Mike Waltz as White House press secretary from 1 January. (White House, 6 December 2026)", 1, CW, INK);
y = para(MX, y, "IN BRIEF: Hezbollah vows open-ended protests as unrest in Beirut enters a fifth day. (Beirut reports, 6 December 2026)", 1, CW, INK);
y += 6;

// Footer
hline(MX, y, CW, INK, 1);
y += 8;
drawCentered(y, "All stories reported on Sunday 6 December 2026. Sources: Reuters, Associated Press, Xinhua, Australian media, Dateline Wire.", 1, GREY);
y += 12;
drawCentered(y, "THE SUNDAY GLOBE  •  ONE DAY, ONE PAGE", 1, GREY);

// ---------- write ----------
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.png`, encodePNG());
