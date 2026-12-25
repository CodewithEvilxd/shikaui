/* Z-Impact #01 \u00b7 Impact Slider (<impact-slider>) \u2014 ShikaUI Vol. 04.
   100% original zero-dependency custom element by codewithevilxd (MIT). */
(() => {
'use strict';

function makeRng(seed) {
  let s = seed | 0 || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return (s >>> 0) / 4294967296;
  };
}

// Catmull-Rom spline sampler over [x, y, width] control points
function evalSpline(pts, steps = 8) {
  const n = pts.length;
  if (n < 2) return pts.slice();
  const out = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    const count = i === n - 2 ? steps + 1 : steps;
    for (let j = 0; j < count; j++) {
      const t = j / steps, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      const w = 0.5 * (2 * p1[2] + (-p0[2] + p2[2]) * t + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * t2 + (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * t3);
      out.push([x, y, Math.max(8, w)]);
    }
  }
  return out;
}

// Convert pressure polyline into bold, crisp Shonen manga lettering polygon:
// heavy chisel ink mass, subtle 3-5px organic tooth, clean angled heel, sharp harai sweep (no blobby sawteeth).
function ribbonPoly(pts, opts = {}) {
  const rng = makeRng(opts.seed || 42);
  const samples = evalSpline(pts, opts.steps || 8);
  const rough = opts.rough ?? 4.5;
  const head = opts.head || 'chisel';
  const tail = opts.tail || 'stop';
  const left = [], right = [];
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i];
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(samples.length - 1, i + 1)];
    const dx = next[0] - prev[0], dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const u = i / Math.max(1, samples.length - 1);
    let r = p[2] * 0.5;
    if (head === 'chisel' && u < 0.08) r *= 1.06 - 0.06 * (u / 0.08);
    if (head === 'taper' && u < 0.24) r *= 0.25 + 0.75 * (u / 0.24);
    if (tail === 'flick' && u > 0.52) r *= Math.max(0.08, 1 - ((u - 0.52) / 0.48) ** 1.45);
    if (tail === 'point' && u > 0.72) r *= Math.max(0.14, 1 - ((u - 0.72) / 0.28) ** 1.25);
    const jL = (rng() - 0.5) * rough * (u > 0.78 && tail === 'flick' ? 0.3 : 1);
    const jR = (rng() - 0.5) * rough * (u > 0.78 && tail === 'flick' ? 0.3 : 1);
    left.push([p[0] + nx * (r + jL), p[1] + ny * (r + jL)]);
    right.push([p[0] - nx * (r + jR), p[1] - ny * (r + jR)]);
  }
  // Authentic Japanese fude dry-brush bristle splits (razor-fine hair tips, never bulky sawteeth)
  const endCap = [];
  if (tail === 'stop' && samples.length > 1) {
    const a = samples[samples.length - 1], b = samples[samples.length - 2];
    const tx = a[0] - b[0], ty = a[1] - b[1], tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl, uy = ty / tl, nx = -uy, ny = ux, r0 = a[2] * 0.49;
    const bristles = Math.max(7, Math.min(13, Math.round(a[2] / 18)));
    const flare = clampBristle(a[2] / 180, 0.35, 1.3);
    for (let k = 0; k < bristles; k++) {
      const f = 0.9 - 1.8 * (k / (bristles - 1));
      const ext = k % 2 === 0 ? (18 + rng() * 34) * flare : -(6 + rng() * 14) * flare;
      endCap.push([a[0] + nx * r0 * f + ux * ext, a[1] + ny * r0 * f + uy * ext]);
    }
  }
  const startCap = [];
  if (head === 'chisel' && samples.length > 1) {
    const a = samples[0], b = samples[1];
    const tx = a[0] - b[0], ty = a[1] - b[1], tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl, uy = ty / tl, nx = -uy, ny = ux, r0 = a[2] * 0.5;
    const bristles = Math.max(7, Math.min(11, Math.round(a[2] / 20)));
    const flare = clampBristle(a[2] / 180, 0.35, 1.2);
    for (let k = 0; k < bristles; k++) {
      const f = -0.86 + 1.72 * (k / (bristles - 1));
      const slant = f * 18 * flare;
      const ext = k % 2 === 0 ? -(14 + rng() * 26) * flare : (4 + rng() * 12) * flare;
      startCap.push([a[0] + nx * r0 * f + ux * (slant + ext), a[1] + ny * r0 * f + uy * (slant + ext)]);
    }
  }
  return [...left, ...endCap, ...right.reverse(), ...startCap];
}
function clampBristle(v, a, b) { return v < a ? a : v > b ? b : v; }

// Straight chisel polygon bar (ideal for razor-sharp manga angles like \u30ec, \u30b4, \u30ab, \u30af!)
function chiselBar(x0, y0, x1, y1, w0, w1, seed = 1) {
  return ribbonPoly([[x0, y0, w0], [(x0 + x1) * 0.5, (y0 + y1) * 0.5, (w0 + w1) * 0.49], [x1, y1, w1]], {
    head: 'chisel', tail: w1 < w0 * 0.45 ? 'flick' : 'stop', seed, rough: 4, steps: 4,
  });
}

function polyToPath(poly, map) {
  const p = new Path2D();
  if (!poly.length) return p;
  for (let i = 0; i < poly.length; i++) {
    const pt = map ? map(poly[i][0], poly[i][1]) : poly[i];
    if (i === 0) p.moveTo(pt[0], pt[1]);
    else p.lineTo(pt[0], pt[1]);
  }
  p.closePath();
  return p;
}

const S = (p, head = 'chisel', tail = 'stop', seed = 17, rough = 4.5) => ({ p, head, tail, seed, rough });

// Shared heavy sharp-wedged dakuten & handakuten marks
const DAK = [
  S([[645, 72, 138], [735, 215, 118], [790, 325, 42]], 'chisel', 'flick', 701, 3.5),
  S([[810, 12, 138], [898, 156, 116], [952, 268, 40]], 'chisel', 'flick', 702, 3.5),
];

function ringPoly(cx, cy, ro = 132, ri = 56, seed = 709) {
  const rng = makeRng(seed);
  const outer = [], inner = [], seg = 20;
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const j1 = (rng() - 0.5) * 8, j2 = (rng() - 0.5) * 6;
    outer.push([cx + Math.cos(a) * (ro + j1), cy + Math.sin(a) * (ro + j1)]);
    inner.push([cx + Math.cos(a) * (ri + j2), cy + Math.sin(a) * (ri + j2)]);
  }
  return [outer, inner.reverse()];
}

// Heavy bold Shonen manga Katakana skeletons (0..1000 space, widths 190-290 for unmistakable comic weight!)
const GLYPH_SPEC = {
  // \u30c8 / \u30c9 (chunky tapered main pillar + sharp right spur arm + bold twin dakuten)
  to: [
    S([[265, 58, 252], [278, 460, 224], [288, 912, 228]], 'chisel', 'stop', 11, 5),
    S([[352, 388, 198], [555, 472, 184], [748, 560, 108]], 'chisel', 'flick', 12, 4),
  ],
  do: [
    S([[202, 58, 248], [218, 465, 222], [232, 918, 226]], 'chisel', 'stop', 13, 5),
    S([[288, 392, 196], [478, 472, 180], [662, 558, 96]], 'chisel', 'flick', 14, 4),
    ...DAK,
  ],
  // \u30f3 (bold slanted wedge + huge sweeping harai arc!)
  n: [
    S([[128, 148, 212], [282, 272, 192], [386, 398, 72]], 'chisel', 'flick', 21, 4),
    S([[112, 818, 228], [412, 682, 214], [712, 438, 182], [908, 138, 44]], 'chisel', 'flick', 22, 5),
  ],
  // ! (heavy angled exclamation wedge + fat round impact drop)
  e: [
    S([[478, 42, 278], [398, 360, 196], [322, 650, 74]], 'chisel', 'flick', 31, 4),
    S([[232, 810, 192], [268, 888, 198], [212, 922, 162]], 'chisel', 'stop', 32, 4),
  ],
  // \u30fc (long brush dash)
  bar: [
    S([[18, 505, 224], [320, 488, 204], [690, 474, 208], [978, 462, 146]], 'chisel', 'point', 41, 6),
  ],
  // \u30ab / \u30ac (ultra-bold block-brush shoulders + tight curving diagonal)
  ka: [
    S([[86, 302, 210], [492, 266, 202], [818, 238, 234], [748, 608, 208], [648, 898, 192], [492, 832, 62]], 'chisel', 'flick', 51, 5),
    S([[478, 68, 220], [398, 436, 196], [262, 726, 152], [98, 926, 46]], 'chisel', 'flick', 52, 4),
  ],
  ga: [
    S([[68, 320, 196], [428, 286, 188], [702, 258, 216], [640, 616, 194], [552, 898, 178], [412, 836, 56]], 'chisel', 'flick', 53, 5),
    S([[416, 78, 206], [344, 444, 184], [218, 732, 142], [72, 928, 42]], 'chisel', 'flick', 54, 4),
    ...DAK,
  ],
  // \u30c1 (crisp katakana sweep)
  chi: [
    S([[768, 84, 196], [488, 168, 182], [178, 228, 86]], 'chisel', 'flick', 61, 4),
    S([[62, 476, 212], [488, 434, 200], [928, 396, 214]], 'chisel', 'stop', 62, 5),
    S([[508, 196, 216], [488, 540, 198], [388, 772, 148], [198, 938, 46]], 'chisel', 'flick', 63, 4),
  ],
  // \u30c3 (tight heavy double ticks + bold diagonal slash)
  tu: [
    S([[102, 192, 184], [196, 360, 166], [254, 492, 68]], 'chisel', 'flick', 71, 3.5),
    S([[398, 128, 184], [470, 302, 166], [516, 440, 68]], 'chisel', 'flick', 72, 3.5),
    S([[868, 186, 218], [732, 502, 198], [526, 748, 148], [228, 916, 44]], 'chisel', 'flick', 73, 4.5),
  ],
  // \u30bf / \u30c0
  ta: [
    S([[428, 72, 208], [286, 316, 178], [116, 542, 60]], 'chisel', 'flick', 81, 4),
    S([[362, 206, 202], [630, 182, 208], [848, 174, 228], [692, 506, 196], [456, 770, 146], [160, 938, 48]], 'chisel', 'flick', 82, 5),
    S([[288, 434, 166], [472, 532, 170], [608, 628, 78]], 'chisel', 'flick', 83, 4),
  ],
  da: [
    S([[364, 84, 190], [236, 324, 164], [84, 544, 54]], 'chisel', 'flick', 84, 4),
    S([[314, 214, 188], [548, 192, 192], [728, 184, 208], [596, 512, 178], [392, 772, 134], [134, 938, 44]], 'chisel', 'flick', 85, 5),
    S([[252, 438, 154], [412, 534, 158], [528, 626, 72]], 'chisel', 'flick', 86, 4),
    ...DAK,
  ],
  // \u30b3 / \u30b4 (heavy architectural manga dread!)
  ko: [
    S([[126, 208, 224], [520, 182, 212], [834, 174, 242], [802, 504, 220], [776, 804, 228]], 'chisel', 'stop', 91, 5),
    S([[102, 810, 228], [468, 792, 214], [822, 782, 232]], 'chisel', 'stop', 92, 5),
  ],
  go: [
    S([[80, 226, 212], [416, 198, 202], [682, 190, 228], [656, 512, 206], [634, 810, 216]], 'chisel', 'stop', 93, 5),
    S([[64, 816, 218], [382, 798, 204], [678, 788, 222]], 'chisel', 'stop', 94, 5),
    ...DAK,
  ],
  // \u30ec (RAZOR-SHARP V-hook Japanese checkmark \u2014 steep straight vertical heel -> crisp upward needle!)
  re: [
    S([[212, 92, 236], [202, 530, 218], [198, 868, 246]], 'chisel', 'stop', 101, 4),
    S([[168, 892, 242], [452, 708, 210], [734, 464, 148], [946, 206, 46]], 'chisel', 'flick', 102, 4),
  ],
  // \u30b5
  sa: [
    S([[74, 342, 214], [492, 314, 202], [916, 286, 224]], 'chisel', 'stop', 111, 4.5),
    S([[286, 128, 210], [292, 386, 196], [290, 622, 148]], 'chisel', 'stop', 112, 4),
    S([[658, 78, 226], [636, 434, 208], [546, 712, 162], [344, 938, 48]], 'chisel', 'flick', 113, 4.5),
  ],
  // \u30b7 / \u30b8
  shi: [
    S([[138, 138, 196], [304, 222, 186], [428, 306, 78]], 'chisel', 'flick', 121, 3.5),
    S([[82, 392, 196], [244, 476, 186], [372, 558, 76]], 'chisel', 'flick', 122, 3.5),
    S([[154, 876, 228], [438, 716, 208], [708, 462, 168], [916, 172, 48]], 'chisel', 'flick', 123, 5),
  ],
  ji: [
    S([[102, 152, 182], [254, 232, 172], [362, 308, 70]], 'chisel', 'flick', 124, 3.5),
    S([[62, 402, 182], [208, 480, 172], [322, 556, 68]], 'chisel', 'flick', 125, 3.5),
    S([[126, 874, 212], [386, 720, 192], [628, 476, 156], [812, 208, 44]], 'chisel', 'flick', 126, 4.5),
    ...DAK,
  ],
  // \u30db / \u30dd / \u30dc
  ho: [
    S([[84, 322, 212], [492, 294, 198], [898, 278, 220]], 'chisel', 'stop', 131, 4.5),
    S([[498, 72, 228], [494, 496, 210], [486, 916, 210]], 'chisel', 'stop', 132, 4.5),
    S([[262, 486, 188], [174, 656, 162], [86, 816, 68]], 'chisel', 'flick', 133, 4),
    S([[716, 486, 188], [806, 656, 162], [896, 818, 68]], 'chisel', 'flick', 134, 4),
  ],
  po: [
    S([[62, 336, 196], [430, 310, 186], [778, 292, 206]], 'chisel', 'stop', 135, 4.5),
    S([[432, 86, 212], [428, 504, 196], [420, 912, 196]], 'chisel', 'stop', 136, 4.5),
    S([[212, 498, 174], [140, 662, 150], [64, 816, 62]], 'chisel', 'flick', 137, 4),
    S([[642, 498, 174], [718, 662, 150], [796, 816, 62]], 'chisel', 'flick', 138, 4),
    '__ring__',
  ],
  bo: [
    S([[62, 336, 196], [430, 310, 186], [778, 292, 206]], 'chisel', 'stop', 139, 4.5),
    S([[432, 86, 212], [428, 504, 196], [420, 912, 196]], 'chisel', 'stop', 140, 4.5),
    S([[212, 498, 174], [140, 662, 150], [64, 816, 62]], 'chisel', 'flick', 141, 4),
    S([[642, 498, 174], [718, 662, 150], [796, 816, 62]], 'chisel', 'flick', 142, 4),
    ...DAK,
  ],
  // \u30af / \u30b0
  ku: [
    S([[434, 78, 212], [278, 308, 184], [104, 522, 60]], 'chisel', 'flick', 151, 4),
    S([[348, 202, 204], [620, 180, 208], [848, 174, 228], [692, 506, 192], [450, 780, 146], [174, 938, 46]], 'chisel', 'flick', 152, 5),
  ],
  gu: [
    S([[362, 90, 196], [228, 316, 172], [78, 526, 56]], 'chisel', 'flick', 153, 4),
    S([[296, 214, 188], [532, 192, 192], [720, 186, 210], [592, 514, 178], [386, 782, 134], [144, 938, 42]], 'chisel', 'flick', 154, 4.5),
    ...DAK,
  ],
  // \u30eb / \u30e9 / \u30b9 / \u30ba
  ru: [
    S([[314, 118, 214], [286, 460, 196], [214, 730, 154], [88, 922, 48]], 'chisel', 'flick', 161, 4),
    S([[584, 96, 224], [584, 512, 208], [586, 836, 228]], 'chisel', 'stop', 162, 4),
    S([[570, 846, 220], [790, 686, 162], [932, 446, 54]], 'chisel', 'flick', 163, 4),
  ],
  ra: [
    S([[208, 154, 208], [488, 136, 202], [758, 126, 216]], 'chisel', 'stop', 171, 4),
    S([[98, 400, 210], [498, 372, 204], [848, 358, 228], [696, 628, 188], [488, 814, 140], [262, 936, 48]], 'chisel', 'flick', 172, 5),
  ],
  su: [
    S([[132, 206, 214], [492, 182, 204], [816, 172, 232], [622, 496, 194], [382, 728, 148], [116, 902, 48]], 'chisel', 'flick', 181, 5),
    S([[526, 536, 202], [704, 692, 192], [892, 872, 96]], 'chisel', 'flick', 182, 4),
  ],
  zu: [
    S([[102, 218, 200], [420, 194, 190], [696, 184, 214], [534, 502, 180], [326, 730, 136], [92, 904, 44]], 'chisel', 'flick', 183, 4.5),
    S([[446, 544, 188], [608, 696, 178], [774, 872, 88]], 'chisel', 'flick', 184, 4),
    ...DAK,
  ],
  // \u30d2 / \u30d3 / \u30d4
  hi: [
    S([[262, 434, 202], [568, 352, 190], [826, 276, 138]], 'chisel', 'flick', 191, 4),
    S([[250, 102, 226], [244, 482, 208], [250, 792, 224], [552, 826, 204], [866, 808, 214]], 'chisel', 'stop', 192, 4.5),
  ],
  bi: [
    S([[212, 448, 188], [482, 366, 178], [706, 294, 128]], 'chisel', 'flick', 193, 4),
    S([[204, 118, 210], [198, 488, 194], [204, 794, 208], [478, 828, 190], [752, 810, 198]], 'chisel', 'stop', 194, 4.5),
    ...DAK,
  ],
  pi: [
    S([[212, 448, 188], [482, 366, 178], [706, 294, 128]], 'chisel', 'flick', 195, 4),
    S([[204, 118, 210], [198, 488, 194], [204, 794, 208], [478, 828, 190], [752, 810, 198]], 'chisel', 'stop', 196, 4.5),
    '__ring__',
  ],
  // \u30e8 / \u30e4 / \u30e6
  yo: [
    S([[158, 192, 212], [528, 174, 202], [826, 166, 232], [806, 518, 214], [786, 836, 224]], 'chisel', 'stop', 201, 4.5),
    S([[182, 502, 200], [506, 488, 192], [800, 480, 204]], 'chisel', 'stop', 202, 4),
    S([[138, 838, 214], [488, 822, 204], [806, 814, 220]], 'chisel', 'stop', 203, 4.5),
  ],
  ya: [
    S([[78, 448, 212], [478, 352, 202], [882, 276, 232], [776, 472, 166], [648, 622, 74]], 'chisel', 'flick', 211, 4.5),
    S([[376, 76, 224], [452, 456, 206], [552, 888, 200]], 'chisel', 'point', 212, 4.5),
  ],
  yu: [
    S([[188, 228, 210], [512, 208, 200], [768, 200, 230], [724, 524, 206], [682, 816, 214]], 'chisel', 'stop', 221, 4.5),
    S([[68, 828, 220], [488, 810, 208], [918, 800, 224]], 'chisel', 'stop', 222, 4.5),
  ],
  // \u30cf / \u30d1 / \u30d0
  ha: [
    S([[358, 206, 218], [244, 536, 190], [92, 842, 76]], 'chisel', 'flick', 231, 4),
    S([[616, 200, 218], [756, 530, 192], [912, 846, 82]], 'chisel', 'flick', 232, 4),
  ],
  pa: [
    S([[296, 222, 202], [198, 544, 176], [70, 842, 68]], 'chisel', 'flick', 233, 4),
    S([[536, 216, 202], [662, 538, 178], [798, 846, 74]], 'chisel', 'flick', 234, 4),
    '__ring__',
  ],
  ba: [
    S([[296, 222, 202], [198, 544, 176], [70, 842, 68]], 'chisel', 'flick', 235, 4),
    S([[536, 216, 202], [662, 538, 178], [798, 846, 74]], 'chisel', 'flick', 236, 4),
    ...DAK,
  ],
  // \u30d8 / \u30da / \u30ad / \u30ea / \u30ef / \u30bd / \u30d5 / \u30d6 / \u30ed
  he: [
    S([[74, 538, 206], [246, 386, 218], [362, 290, 242]], 'chisel', 'stop', 241, 4),
    S([[342, 292, 236], [592, 488, 204], [922, 768, 96]], 'chisel', 'flick', 242, 4.5),
  ],
  pe: [
    S([[62, 566, 190], [216, 412, 204], [322, 322, 226]], 'chisel', 'stop', 243, 4),
    S([[302, 324, 220], [532, 514, 190], [834, 782, 86]], 'chisel', 'flick', 244, 4.5),
    '__ring__',
  ],
  ki: [
    S([[140, 308, 206], [482, 264, 196], [820, 218, 214]], 'chisel', 'stop', 251, 4),
    S([[82, 592, 216], [488, 540, 204], [912, 482, 224]], 'chisel', 'stop', 252, 4.5),
    S([[410, 74, 224], [514, 476, 206], [634, 916, 192]], 'chisel', 'point', 253, 4.5),
  ],
  ri: [
    S([[262, 142, 216], [266, 378, 200], [266, 592, 152]], 'chisel', 'stop', 261, 4),
    S([[706, 94, 226], [686, 446, 208], [566, 724, 162], [344, 938, 48]], 'chisel', 'flick', 262, 4.5),
  ],
  wa: [
    S([[174, 174, 212], [180, 358, 196], [182, 526, 156]], 'chisel', 'stop', 271, 4),
    S([[176, 192, 208], [524, 172, 202], [848, 164, 232], [702, 520, 196], [526, 770, 148], [298, 938, 48]], 'chisel', 'flick', 272, 5),
  ],
  so: [
    S([[182, 142, 200], [282, 308, 186], [346, 462, 82]], 'chisel', 'flick', 281, 3.5),
    S([[826, 152, 226], [686, 490, 204], [488, 746, 156], [218, 922, 46]], 'chisel', 'flick', 282, 4.5),
  ],
  hu: [
    S([[138, 214, 216], [516, 188, 206], [848, 180, 234], [668, 538, 196], [462, 778, 148], [202, 928, 48]], 'chisel', 'flick', 291, 5),
  ],
  bu: [
    S([[102, 226, 202], [432, 198, 192], [722, 190, 218], [564, 542, 182], [382, 778, 136], [160, 928, 44]], 'chisel', 'flick', 292, 4.5),
    ...DAK,
  ],
  ro: [
    S([[164, 198, 218], [524, 178, 206], [826, 174, 230], [798, 524, 210], [772, 826, 218]], 'chisel', 'stop', 301, 4.5),
    S([[172, 188, 218], [190, 528, 206], [208, 836, 218]], 'chisel', 'stop', 302, 4),
    S([[192, 826, 212], [502, 812, 202], [786, 804, 218]], 'chisel', 'stop', 303, 4),
  ],
  // Ultra-thin whisper silence \u30b7\u30fc\u30fc\u30f3 strokes
  qs: [
    S([[260, 210, 44], [390, 275, 48]], 'taper', 'flick', 401, 3),
    S([[210, 415, 44], [340, 480, 48]], 'taper', 'flick', 402, 3),
    S([[240, 825, 52], [495, 690, 46], [745, 440, 36], [855, 240, 18]], 'chisel', 'flick', 403, 4),
  ],
  qu: [S([[86, 520, 46], [500, 504, 40], [914, 494, 28]], 'taper', 'flick', 404, 3)],
  qn: [
    S([[240, 220, 44], [370, 325, 48]], 'taper', 'flick', 405, 3),
    S([[225, 795, 52], [495, 660, 44], [790, 315, 22]], 'chisel', 'flick', 406, 4),
  ],
  // Bold italic hand-inked comic digits 0-9 (solid closed strokes!)
  0: [S([[500, 108, 208], [218, 282, 198], [198, 712, 204], [504, 892, 212], [792, 718, 200], [792, 282, 200], [500, 108, 204]], 'taper', 'stop', 500, 4)],
  1: [S([[288, 258, 190], [534, 114, 222], [516, 878, 228]], 'chisel', 'stop', 501, 4), S([[262, 882, 200], [752, 874, 204]], 'chisel', 'stop', 502, 4)],
  2: [S([[196, 266, 202], [520, 110, 212], [812, 294, 216], [612, 558, 192], [202, 870, 212], [836, 862, 220]], 'chisel', 'stop', 503, 4.5)],
  3: [S([[208, 186, 206], [786, 168, 218], [496, 468, 198], [812, 652, 218], [526, 886, 212], [192, 804, 178]], 'chisel', 'stop', 504, 4.5)],
  4: [S([[636, 892, 220], [628, 122, 216], [176, 612, 206], [866, 596, 212]], 'chisel', 'stop', 505, 4.5)],
  5: [S([[792, 148, 210], [262, 162, 210], [236, 470, 202], [636, 464, 214], [812, 678, 212], [510, 886, 206], [202, 800, 174]], 'chisel', 'stop', 506, 4.5)],
  6: [S([[742, 152, 198], [316, 262, 206], [204, 652, 212], [522, 886, 212], [812, 682, 206], [522, 466, 196], [220, 588, 176]], 'chisel', 'stop', 507, 4.5)],
  7: [S([[168, 184, 212], [828, 158, 230], [540, 520, 204], [372, 892, 196]], 'chisel', 'point', 508, 4.5)],
  8: [S([[500, 464, 198], [248, 286, 198], [500, 114, 206], [762, 286, 202], [500, 464, 200], [204, 688, 208], [506, 892, 210], [804, 688, 208], [500, 464, 194]], 'taper', 'stop', 509, 4)],
  9: [S([[760, 452, 200], [480, 506, 198], [220, 322, 202], [496, 114, 208], [782, 294, 210], [742, 638, 204], [572, 876, 184], [268, 868, 152]], 'chisel', 'point', 510, 4.5)],
};

const PIECE = {};
const GLYPH = {};
const DASH_POLYS = [ribbonPoly([[12, 0, 178], [260, -2, 168], [520, 2, 172], [760, -1, 166], [988, 0, 162]], { head: 'chisel', tail: 'stop', rough: 6, seed: 811, steps: 14 })];

function boundsOf(polys) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const poly of polys) {
    for (const [x, y] of poly) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
}

for (const [g, strokes] of Object.entries(GLYPH_SPEC)) {
  const list = [];
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  strokes.forEach((st, idx) => {
    const key = g + '_' + idx;
    const polys = st === '__ring__' ? ringPoly(816, 146, 132, 58, 709 + g.charCodeAt(0)) : [ribbonPoly(st.p, st)];
    const p = new Path2D();
    for (const poly of polys) {
      for (let i = 0; i < poly.length; i++) {
        if (i === 0) p.moveTo(poly[i][0], poly[i][1]);
        else p.lineTo(poly[i][0], poly[i][1]);
      }
      p.closePath();
    }
    const b = boundsOf(polys);
    PIECE[key] = { p, ...b };
    if (b.x0 < minX) minX = b.x0; if (b.y0 < minY) minY = b.y0;
    if (b.x1 > maxX) maxX = b.x1; if (b.y1 > maxY) maxY = b.y1;
    list.push([key, 0, 0]);
  });
  GLYPH[g] = { l: list.map(([k]) => [k, -minX, -minY]), w: Math.max(1, maxX - minX), h: Math.max(1, maxY - minY) };
}

// Hollow manga speedline needle explosion (individual sharp radiating spikes with open negative space \u2014 zero solid cartoon blob!)
function makeNeedleRing(count, rInMin, rInMax, rOutMin, rOutMax, seed, stretchX = 1.48, stretchY = 0.78) {
  const rng = makeRng(seed);
  const p = new Path2D();
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (rng() - 0.5) * (Math.PI / count) * 1.1;
    const isHero = rng() > 0.45;
    const r0 = rInMin + rng() * (rInMax - rInMin);
    const r1 = isHero ? rOutMin + rng() * (rOutMax - rOutMin) : r0 + (rOutMin - r0) * (0.38 + rng() * 0.42);
    const hw = isHero ? (0.016 + rng() * 0.032) : (0.012 + rng() * 0.02);
    const bx0 = Math.cos(a - hw) * r0 * stretchX, by0 = Math.sin(a - hw) * r0 * stretchY;
    const bx1 = Math.cos(a + hw) * r0 * stretchX, by1 = Math.sin(a + hw) * r0 * stretchY;
    const tx = Math.cos(a) * r1 * stretchX, ty = Math.sin(a) * r1 * stretchY;
    p.moveTo(bx0, by0);
    p.lineTo(tx, ty);
    p.lineTo(bx1, by1);
    p.closePath();
  }
  return p;
}
PIECE.burstY = { p: makeNeedleRing(36, 156, 238, 290, 470, 911, 1.46, 0.78) };
PIECE.burstK = { p: makeNeedleRing(38, 146, 224, 276, 446, 912, 1.42, 0.76) };
function makeHole(spikes, rOuter, rInner, seed, stretchX = 1.38, stretchY = 0.84) {
  const rng = makeRng(seed);
  const p = new Path2D();
  for (let i = 0; i < spikes * 2; i++) {
    const a = ((i + (rng() - 0.5) * 0.3) * Math.PI) / spikes;
    const r = i % 2 === 0 ? rOuter * (0.8 + rng() * 0.34) : rInner * (0.72 + rng() * 0.32);
    const x = Math.cos(a) * r * stretchX, y = Math.sin(a) * r * stretchY;
    if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}
const HOLE = makeHole(46, 1.08, 0.56, 913, 1.38, 0.84);

// Five puffy rounded manga smoke clouds (clean billowing lobes)
for (let i = 0; i < 5; i++) {
  const rng = makeRng(930 + i * 23);
  const face = new Path2D();
  const bumps = 6 + (i % 2);
  const pts = [];
  for (let k = 0; k < bumps; k++) {
    const a = (k / bumps) * Math.PI * 2;
    const r = 68 + rng() * 24;
    pts.push([Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.72]);
  }
  for (let k = 0; k < bumps; k++) {
    const a = pts[k], b = pts[(k + 1) % bumps];
    const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1;
    const cx = mx + (nx / nl) * 32, cy = my + (ny / nl) * 32;
    if (k === 0) face.moveTo(a[0], a[1]);
    face.quadraticCurveTo(cx, cy, b[0], b[1]);
  }
  face.closePath();
  PIECE['puff' + i] = { p: face, face };
}

// Four angular manga rubble chips
for (let i = 0; i < 4; i++) {
  const rng = makeRng(960 + i * 19);
  const sides = 4 + (i % 2);
  const poly = [];
  for (let k = 0; k < sides; k++) {
    const a = (k / sides) * Math.PI * 2 + (rng() - 0.5) * 0.36;
    const r = 56 + rng() * 38;
    poly.push([Math.cos(a) * r, Math.sin(a) * r * (0.72 + rng() * 0.34)]);
  }
  const face = polyToPath(poly);
  PIECE['chip' + i] = { p: face, face };
}

const INK = '#0b0b0b';
const PAPER = '#FFFFFF';
const CREAM = '#FEF9F5';
const SOFT = '#635d53';
const RULE = '#ded7cb';
const LINE = 3.2;
const TAU = Math.PI * 2;
const FONT = 'ShikaGabarito,"Avenir Next","Nunito Sans",Inter,-apple-system,system-ui,sans-serif';
const MONO = 'ShikaGeistMono,ui-monospace,SFMono-Regular,Menlo,monospace';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeIn = (t) => t * t * t;
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const reduced = () => !!calm.matches;

const ZImpact = (window.ZImpact ||= {
  accent: '#FFD900',
  vol: 0.78,
  scale: 1,
  muted: false,
  live: new Set(),
  raf: 0,
  last: 0,
  clock: 0,
});
const LV = (at0, at1) => {
  const v = ZImpact.vol;
  if (v === undefined) return 1;
  return v < 0.78 ? at0 + ((1 - at0) * v) / 0.78 : 1 + ((at1 - 1) * (v - 0.78)) / 0.22;
};

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 Master-Compressed Layered Foley Web Audio Synthesizer (Zero MP3 Assets) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
let audioCtx = null;
let masterGain = null;
let noiseBuf = null;
const activeLoops = {};

function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      audioCtx = new AC();
      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -9;
      comp.knee.value = 14;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.9;
      masterGain.connect(comp).connect(audioCtx.destination);
      const len = Math.floor(audioCtx.sampleRate * 1.2);
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    try { audioCtx.resume(); } catch {}
  }
  return audioCtx;
}
for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown']) {
  window.addEventListener(ev, () => { if (!ZImpact.muted) ensureAudio(); }, true);
}

function voice(ctx, type, f0, f1, dur, gainVal, t0 = 0, attack = 0.003) {
  const now = ctx.currentTime + t0;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(20, f0), now);
  if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(Math.max(0.0001, gainVal), now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g).connect(masterGain);
  o.start(now);
  o.stop(now + dur + 0.025);
}

function foley(ctx, freq, fEnd, q, dur, gainVal, t0 = 0, type = 'bandpass', attack = 0.002) {
  if (!noiseBuf) return;
  const now = ctx.currentTime + t0;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(Math.max(40, freq), now);
  if (fEnd && fEnd !== freq) f.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), now + dur);
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(Math.max(0.0001, gainVal), now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.connect(f).connect(g).connect(masterGain);
  src.start(now, Math.random() * 0.5);
  src.stop(now + dur + 0.03);
}

function sfx(name = 'don', vol = 0.75, pitch = 1) {
  if (ZImpact.muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const v = clamp(vol * LV(0, 1.35), 0, 1.6) * 0.52;
  if (v < 0.004) return;
  const p = clamp(pitch, 0.45, 2.2);
  switch (name) {
    case 'don':
    case 'slam':
      voice(ctx, 'sine', 195 * p, 44 * p, 0.21, v * 1.1);
      voice(ctx, 'triangle', 340 * p, 92 * p, 0.09, v * 0.58);
      foley(ctx, 1800 * p, 320 * p, 1.1, 0.045, v * 0.5, 0, 'bandpass', 0.001);
      foley(ctx, 260 * p, 110 * p, 0.8, 0.12, v * 0.36, 0, 'lowpass', 0.002);
      break;
    case 'boom':
      voice(ctx, 'sine', 142 * p, 26 * p, 0.52, v * 1.25);
      voice(ctx, 'sawtooth', 98 * p, 28 * p, 0.34, v * 0.38);
      foley(ctx, 1600 * p, 140 * p, 0.75, 0.11, v * 0.75, 0, 'lowpass', 0.001);
      foley(ctx, 380 * p, 85 * p, 0.9, 0.48, v * 0.85, 0.01, 'lowpass', 0.006);
      break;
    case 'thud':
      voice(ctx, 'sine', 155 * p, 46 * p, 0.19, v * 1.08);
      voice(ctx, 'triangle', 220 * p, 68 * p, 0.12, v * 0.5);
      foley(ctx, 560 * p, 140 * p, 1.0, 0.09, v * 0.58, 0, 'lowpass', 0.001);
      break;
    case 'pop':
    case 'poko':
      voice(ctx, 'sine', 290 * p, 780 * p, 0.075, v * 0.82, 0, 0.002);
      voice(ctx, 'triangle', 520 * p, 260 * p, 0.055, v * 0.32, 0.02);
      break;
    case 'snap':
      foley(ctx, 3200 * p, 900 * p, 1.4, 0.048, v * 1.05, 0, 'highpass', 0.001);
      voice(ctx, 'square', 1100 * p, 280 * p, 0.036, v * 0.42);
      voice(ctx, 'sine', 240 * p, 68 * p, 0.08, v * 0.55);
      break;
    case 'click':
    case 'switch':
      foley(ctx, 2600 * p, 1200 * p, 2.8, 0.026, v * 0.72, 0, 'bandpass', 0.001);
      voice(ctx, 'triangle', 680 * p, 210 * p, 0.042, v * 0.65);
      voice(ctx, 'sine', 180 * p, 95 * p, 0.036, v * 0.38, 0.012);
      break;
    case 'tick':
    case 'key':
      foley(ctx, 3400 * p, 1800 * p, 3.2, 0.022, v * 0.48, 0, 'bandpass', 0.001);
      voice(ctx, 'sine', 860 * p, 390 * p, 0.032, v * 0.46);
      break;
    case 'whoosh':
    case 'swish':
      foley(ctx, 340 * p, 1950 * p, 1.5, 0.14, v * 0.72, 0, 'bandpass', 0.018);
      foley(ctx, 1850 * p, 280 * p, 1.2, 0.18, v * 0.52, 0.06, 'bandpass', 0.012);
      voice(ctx, 'sine', 260 * p, 560 * p, 0.11, v * 0.16);
      break;
    case 'paka':
      voice(ctx, 'triangle', 280 * p, 680 * p, 0.085, v * 0.64);
      foley(ctx, 1400 * p, 2600 * p, 2.1, 0.06, v * 0.45, 0.01);
      break;
    case 'heart':
      voice(ctx, 'sine', 112 * p, 42 * p, 0.14, v * 1.15, 0, 0.008);
      voice(ctx, 'triangle', 160 * p, 58 * p, 0.09, v * 0.48, 0, 0.008);
      foley(ctx, 190 * p, 80 * p, 1.2, 0.08, v * 0.4, 0, 'lowpass', 0.006);
      break;
    case 'spark':
    case 'kira':
    case 'chime':
      [659.25, 880, 1174.66, 1567.98].forEach((hz, i) => {
        voice(ctx, 'sine', hz * p, hz * p * 1.006, 0.28, v * 0.32, i * 0.036, 0.003);
        voice(ctx, 'triangle', hz * 2 * p, hz * 2 * p, 0.14, v * 0.1, i * 0.036, 0.002);
      });
      break;
    case 'pinpon':
    case 'unlock':
    case 'jan':
      voice(ctx, 'triangle', 523.25 * p, 523.25 * p, 0.26, v * 0.48, 0);
      voice(ctx, 'sine', 1046.5 * p, 1046.5 * p, 0.24, v * 0.24, 0);
      voice(ctx, 'triangle', 659.25 * p, 659.25 * p, 0.34, v * 0.52, 0.09);
      voice(ctx, 'sine', 1318.5 * p, 1318.5 * p, 0.3, v * 0.28, 0.09);
      if (name === 'jan') {
        voice(ctx, 'triangle', 783.99 * p, 783.99 * p, 0.42, v * 0.52, 0.17);
        voice(ctx, 'sine', 180 * p, 52 * p, 0.22, v * 0.68, 0);
      }
      break;
    case 'bell':
    case 'rin':
      [1180, 2362, 3510, 4880].forEach((hz, i) => {
        voice(ctx, 'sine', hz * p, hz * p * 0.996, 0.48 - i * 0.08, v * (0.44 - i * 0.09), 0, 0.001);
      });
      break;
    case 'ring':
      for (let i = 0; i < 4; i++) {
        const t0 = i * 0.07;
        voice(ctx, 'sine', 1420 * p, 1410 * p, 0.06, v * 0.4, t0);
        voice(ctx, 'sine', 2890 * p, 2860 * p, 0.05, v * 0.22, t0);
      }
      break;
    case 'gong':
      [110, 166, 231, 344, 518].forEach((hz, i) => voice(ctx, i ? 'sine' : 'triangle', hz * p, hz * p * 0.985, 0.92, v * (0.48 - i * 0.07), 0, 0.005));
      foley(ctx, 900 * p, 240 * p, 0.85, 0.35, v * 0.35, 0, 'lowpass', 0.006);
      break;
    case 'clang':
      [420, 635, 980, 1490].forEach((hz, i) => voice(ctx, i < 2 ? 'square' : 'triangle', hz * p, hz * p * 0.94, 0.22, v * (0.24 - i * 0.03), 0, 0.001));
      voice(ctx, 'sine', 145 * p, 42 * p, 0.18, v * 0.95);
      foley(ctx, 2400 * p, 600 * p, 1.8, 0.12, v * 0.65, 0, 'bandpass', 0.001);
      break;
    case 'buzz':
      voice(ctx, 'sawtooth', 142 * p, 128 * p, 0.16, v * 0.38);
      voice(ctx, 'square', 150 * p, 134 * p, 0.16, v * 0.24);
      voice(ctx, 'sawtooth', 120 * p, 98 * p, 0.18, v * 0.38, 0.11);
      break;
    case 'flip':
      voice(ctx, 'sine', 520 * p, 1120 * p, 0.09, v * 0.45);
      foley(ctx, 2200 * p, 3400 * p, 2.2, 0.04, v * 0.38);
      break;
    case 'drop':
      voice(ctx, 'sine', 310 * p, 96 * p, 0.11, v * 0.62);
      foley(ctx, 900 * p, 260 * p, 1.5, 0.04, v * 0.28);
      break;
    case 'knock':
      voice(ctx, 'triangle', 210 * p, 92 * p, 0.065, v * 0.72);
      foley(ctx, 1100 * p, 400 * p, 2.0, 0.03, v * 0.35);
      voice(ctx, 'triangle', 228 * p, 98 * p, 0.06, v * 0.58, 0.1);
      break;
    case 'boing':
      {
        const now = ctx.currentTime;
        const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(160 * p, now);
        o.frequency.exponentialRampToValueAtTime(290 * p, now + 0.32);
        lfo.frequency.value = 18;
        lg.gain.setValueAtTime(95 * p, now);
        lg.gain.exponentialRampToValueAtTime(4, now + 0.38);
        lfo.connect(lg).connect(o.frequency);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(v * 0.72, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
        o.connect(g).connect(masterGain);
        o.start(now); lfo.start(now);
        o.stop(now + 0.44); lfo.stop(now + 0.44);
      }
      break;
    case 'charge':
    case 'rumble':
      voice(ctx, 'sawtooth', 62 * p, 148 * p, 0.24, v * 0.32);
      foley(ctx, 180 * p, 420 * p, 1.3, 0.22, v * 0.38, 0, 'lowpass');
      break;
    default:
      voice(ctx, 'triangle', 360 * p, 130 * p, 0.09, v * 0.55);
  }
}

function hum(kind, gainVal, rate = 1) {
  if (ZImpact.muted) gainVal = 0;
  const gVal = clamp(gainVal * LV(0, 1.25), 0, 1) * 0.24;
  if (!audioCtx || !noiseBuf) {
    if (gVal > 0.01) ensureAudio();
    return;
  }
  let l = activeLoops[kind];
  if (!l) {
    if (gVal < 0.005) return;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = audioCtx.createBiquadFilter();
    f.type = kind === 'drag' ? 'bandpass' : 'lowpass';
    f.frequency.value = kind === 'drag' ? 380 : 120;
    f.Q.value = kind === 'drag' ? 1.8 : 2.5;
    const g = audioCtx.createGain();
    g.gain.value = 0;
    src.connect(f).connect(g).connect(masterGain);
    src.start();
    l = activeLoops[kind] = { src, f, g };
  }
  const now = audioCtx.currentTime;
  l.g.gain.setTargetAtTime(gVal, now, 0.045);
  l.f.frequency.setTargetAtTime((kind === 'drag' ? 340 : 115) * clamp(rate, 0.5, 2), now, 0.06);
}

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 Damped Spring Physics \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
class Spring {
  constructor(val = 0, k = 420, d = 18) {
    this.x = this.to = val;
    this.v = 0;
    this.k = k;
    this.d = d;
  }
  step(dt) {
    const n = Math.max(1, Math.ceil(dt * 240));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += (this.k * (this.to - this.x) - this.d * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
  get still() {
    return Math.abs(this.to - this.x) < 0.002 && Math.abs(this.v) < 0.02;
  }
}

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 High-Frequency 1D Elastic Rope Wave Rail \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
class Rope {
  constructor(x0 = 0, x1 = 240, n = 40, stiff = 2600, damp = 17, speed = 2200) {
    if (arguments.length === 2 || (x1 < 64 && x0 > 64)) {
      this.x0 = 0; this.x1 = Math.max(40, x0); this.n = Math.max(12, x1 || 28);
      this.stiff = 2600; this.damp = 17; this.speed = 2100;
    } else {
      Object.assign(this, { x0, x1: Math.max(x0 + 40, x1), n, stiff, damp, speed });
    }
    this.y = new Float32Array(this.n);
    this.u = new Float32Array(this.n);
    this.e = 0;
  }
  span(a, b) {
    if (b === undefined) { this.x0 = 0; this.x1 = Math.max(40, a); }
    else { this.x0 = a; this.x1 = Math.max(a + 40, b); }
  }
  kick(x, v, w = 34) {
    if (reduced()) return;
    v *= LV(0.25, 1.3);
    for (let i = 0; i < this.n; i++) {
      const d = (this.x0 + ((this.x1 - this.x0) * i) / (this.n - 1) - x) / w;
      this.u[i] += v * Math.exp(-d * d);
    }
    this.e = Math.max(this.e, 1);
  }
  dent(x, v, w = 34) { this.kick(x, v, w); }
  step(dt) {
    const { y, u, n } = this;
    if (dt > 0) {
      const q = Math.max(1, Math.ceil(dt * 720));
      const h = dt / q;
      const dx = Math.max(2, (this.x1 - this.x0) / (n - 1));
      const c = Math.min((this.speed / dx) ** 2, 0.78 / (h * h));
      for (let s = 0; s < q; s++) {
        for (let i = 0; i < n; i++) {
          const l = y[i ? i - 1 : 1];
          const r = y[i < n - 1 ? i + 1 : n - 2];
          u[i] += (c * (l + r - 2 * y[i]) - this.stiff * y[i] - this.damp * u[i]) * h;
        }
        for (let i = 0; i < n; i++) y[i] = clamp(y[i] + u[i] * h, -32, 32);
      }
    }
    let e = 0;
    for (let i = 0; i < n; i++) e = Math.max(e, Math.abs(y[i]), Math.abs(u[i]) / 50);
    this.e = e;
    if (e <= 0.04) { y.fill(0); u.fill(0); return false; }
    return true;
  }
  at(x) {
    const f = clamp((x - this.x0) / Math.max(1, this.x1 - this.x0)) * (this.n - 1);
    const i = Math.min(this.n - 2, f | 0);
    const k = f - i, y = this.y;
    const a = y[Math.max(0, i - 1)], b = y[i], c = y[i + 1], d = y[Math.min(this.n - 1, i + 2)];
    return b + 0.5 * k * (c - a + k * (2 * a - 5 * b + 4 * c - d + k * (3 * (b - c) + d - a)));
  }
}
const ElasticBand = Rope;

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 Comic Geometry, Ben-Day Halftone Dots & Unified 3-Pass Brush Lettering \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
function slab(x, y, w, h, r = 14, top, bot) {
  const p = new Path2D();
  w = Math.max(0, w); h = Math.max(0, h);
  r = Math.min(r, h / 2, w / 2);
  if (!top && !bot) {
    p.roundRect(x, y, w, h, r);
    return p;
  }
  const tp = top || (() => 0), bt = bot || (() => 0);
  const pt = (px, py) => {
    const k = h ? (py - y) / h : 0;
    p.lineTo(px, py + lerp(tp(px), bt(px), k));
  };
  const arc = (cx, cy, a) => {
    for (let i = 0; i <= 8; i++) {
      const q = a + ((i / 8) * TAU) / 4;
      pt(cx + Math.cos(q) * r, cy + Math.sin(q) * r);
    }
  };
  p.moveTo(x, y + r + tp(x));
  arc(x + r, y + r, TAU / 2);
  for (let q = x + r + 5; q < x + w - r; q += 5) pt(q, y);
  arc(x + w - r, y + r, TAU * 0.75);
  arc(x + w - r, y + h - r, 0);
  for (let q = x + w - r - 5; q > x + r; q -= 5) pt(q, y + h);
  arc(x + r, y + h - r, TAU / 4);
  p.closePath();
  return p;
}

function box(g, p, off = 4.4, lw = LINE, fill = PAPER, shadowCol) {
  if (off > 0.2) {
    g.save();
    g.translate(off, off);
    g.fillStyle = g.strokeStyle = shadowCol || ZImpact.accent;
    g.lineWidth = lw;
    g.lineJoin = 'round';
    g.fill(p);
    g.stroke(p);
    g.restore();
  }
  g.fillStyle = fill;
  g.fill(p);
}
const comicBox = (g, p, off = 4.4, fill = PAPER, shadowCol) => box(g, p, off, LINE, fill, shadowCol);

function edge(g, p, lw = LINE) {
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.stroke(p);
}
const comicEdge = edge;

function dots(g, x0, y0, x1, y1, how, S = 5.2, R0 = 2.45, col = '#b8b2ab') {
  g.save();
  g.fillStyle = col;
  g.beginPath();
  for (let j = Math.floor(y0 / S); j < y1 / S; j++) {
    for (let i = Math.floor(x0 / S); i < x1 / S; i++) {
      const x = (i + (j & 1) / 2) * S;
      const y = j * S;
      const k = typeof how === 'function' ? how(x, y) : 0.55;
      const r = R0 * clamp(k);
      if (r > 0.35) {
        g.moveTo(x + r, y);
        g.arc(x, y, r, 0, TAU);
      }
    }
  }
  g.fill();
  g.restore();
}
const halftone = (g, x0, y0, x1, y1, fn, step = 5.4, maxR = 2.4) => dots(g, x0, y0, x1, y1, fn, step, maxR);

function lens(g, x0, y0, x1, y1, w = 2.5) {
  const nx = -(y1 - y0), ny = x1 - x0;
  const l = Math.hypot(nx, ny) || 1;
  const a = (nx / l) * w, b = (ny / l) * w;
  const mx = lerp(x0, x1, 0.35), my = lerp(y0, y1, 0.35);
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(mx + a, my + b, x1, y1);
  g.quadraticCurveTo(mx - a, my - b, x0, y0);
  g.fill();
}

function spikes(g, x, y0, y1, len, n = 6) {
  g.fillStyle = INK;
  for (let i = 0; i < n; i++) {
    const y = lerp(y0, y1, (i + 0.5) / n);
    const h = ((y1 - y0) / n) * 0.64;
    g.beginPath();
    g.moveTo(x - 1, y - h);
    g.lineTo(x + len * [1, 0.55, 0.85, 0.4, 0.95, 0.62][i % 6], y);
    g.lineTo(x - 1, y + h);
    g.fill();
  }
}

// Unified 3-pass slanted comic ink rendering across every letter simultaneously:
// Pass 0: bold accent offset shadow -> Pass 1: crisp white shared halo -> Pass 2: sumi black chisel ink
function letters(g, list, off = 5.2, skew = -0.14) {
  for (const pass of [0, 1, 2]) {
    for (const l of list) {
      const e = (l.e ?? 1) * clamp(l.s * 11, 0.38, 1) * (pass ? 1 : (l.y ?? 1));
      if (pass < 2 && e < 0.03) continue;
      const P = PIECE[l.k];
      if (!P) continue;
      g.save();
      if (!pass) g.translate(off * e, off * 0.88 * e);
      l.m(g);
      if (skew) g.transform(1, 0, skew, 1, 0, 0);
      g.lineJoin = 'round';
      g.lineCap = 'round';
      if (pass < 2) {
        g.fillStyle = g.strokeStyle = pass ? PAPER : ZImpact.accent;
        g.lineWidth = ((pass ? 6.6 : 4.8) * e) / Math.max(0.01, l.s);
        g.stroke(P.p);
        g.fill(P.p);
      } else {
        g.fillStyle = INK;
        g.fill(P.p);
      }
      g.restore();
    }
  }
}

const LIFT = { bar: 0.42, he: 0.1, pe: 0.1 };
function row(gs, h, gap = -0.05) {
  let x = 0;
  const r = gs.map((g) => {
    const k = Array.isArray(g) ? g[1] : 1;
    const key = Array.isArray(g) ? g[0] : g;
    const G = GLYPH[key] || GLYPH.do;
    const s = (h * k) / 1000;
    const w = G.w * s;
    const c = { g: key, s, h: h * k, w, x: x + w / 2, lift: (LIFT[key] || 0) * h };
    x += w + gap * h;
    return c;
  });
  r.w = x - gap * h;
  return r;
}

function put(list, gKey, x, y, h, o = {}) {
  const G = GLYPH[gKey];
  if (!G) return;
  const s = h / 1000;
  for (const [k, dx, dy] of G.l) {
    list.push({
      k, s: s * (o.z ?? 1), e: o.e, y: o.y,
      m: (c) => {
        c.translate(x, y);
        if (o.r) c.rotate(o.r);
        if (o.k) c.transform(1, 0, o.k, 1, 0, 0);
        c.scale(s * (o.sx ?? 1), s * (o.sy ?? 1));
        c.translate(dx - G.w / 2, dy - G.h / 2);
      },
    });
  }
}

function hush(g, x0, w, y, S, k, z = 1) {
  g.save();
  g.fillStyle = INK;
  g.beginPath();
  g.rect(x0 - 380 * S, y - 480 * S, (w + 760 * S) * clamp(k) * z, 960 * S);
  g.clip();
  ['qs', 'qu', 'qn'].forEach((n, i) => {
    const G = GLYPH[n];
    if (!G) return;
    g.save();
    g.translate(x0 + (w * i) / 2, y);
    g.scale(S, S);
    g.translate(-G.w / 2, -G.h / 2);
    for (const [pk, dx, dy] of G.l) {
      g.save();
      g.translate(dx, dy);
      g.fill(PIECE[pk].p);
      g.restore();
    }
    g.restore();
  });
  g.restore();
}

const CHAR_MAP = {
  '\u30c9': 'do', '\u30c8': 'to', '\u30f3': 'n', '!': 'e', '\uff01': 'e', '\u30fc': 'bar',
  '\u30ab': 'ka', '\u30ac': 'ga', '\u30c1': 'chi', '\u30c3': 'tu', '\u30c4': 'tu', '\u30bf': 'ta', '\u30c0': 'da',
  '\u30b4': 'go', '\u30b3': 'ko', '\u30ec': 're', '\u30b5': 'sa', '\u30b7': 'shi', '\u30b8': 'ji',
  '\u30dd': 'po', '\u30db': 'ho', '\u30dc': 'bo', '\u30da': 'pe', '\u30d8': 'he', '\u30d1': 'pa', '\u30cf': 'ha', '\u30d0': 'ba',
  '\u30af': 'ku', '\u30b0': 'gu', '\u30eb': 'ru', '\u30e9': 'ra', '\u30b9': 'su', '\u30ba': 'zu',
  '\u30d2': 'hi', '\u30d3': 'bi', '\u30d4': 'pi', '\u30e8': 'yo', '\u30e7': 'yo', '\u30e4': 'ya', '\u30e3': 'ya', '\u30e6': 'yu', '\u30e5': 'yu',
  '\u30ad': 'ki', '\u30ea': 'ri', '\u30ef': 'wa', '\u30bd': 'so', '\u30d5': 'hu', '\u30d6': 'bu', '\u30ed': 'ro',
  '0': '0', '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
};
function textToGlyphs(text) {
  const out = [];
  for (const ch of String(text || '')) {
    const mapped = CHAR_MAP[ch];
    if (!mapped || !GLYPH[mapped]) continue;
    if (ch === '\u30c3' || ch === '\u30e3' || ch === '\u30e5' || ch === '\u30e7') out.push([mapped, 0.68]);
    else if (mapped === 'yu') out.push([mapped, 0.78]);
    else out.push(mapped);
  }
  return out;
}

function drawMangaWord(g, text, x, y, size = 40, rot = -0.06, scale = 1, alpha = 1) {
  if (!text || alpha < 0.02 || scale < 0.05) return;
  const gs = textToGlyphs(text);
  const h = size * 1.48 * scale * ZImpact.scale;
  g.save();
  g.globalAlpha = clamp(alpha);
  if (gs.length) {
    const r = row(gs, h, -0.06);
    const list = [];
    for (const c of r) {
      const G = GLYPH[c.g];
      for (const [k2, dx, dy] of G.l) {
        list.push({
          k: k2, s: c.s,
          m: (o) => {
            o.translate(x, y);
            o.rotate(rot);
            o.translate(c.x - r.w / 2 - (G.w * c.s) / 2, -G.h * c.s * 0.5 - c.lift * 0.25);
            o.scale(c.s, c.s);
            o.translate(dx, dy);
          },
        });
      }
    }
    letters(g, list, Math.max(3.4, h * 0.072));
  } else {
    g.translate(x, y);
    g.rotate(rot);
    g.transform(1, 0, -0.18, 1, 0, 0);
    g.font = '900 ' + (size * scale * ZImpact.scale).toFixed(1) + 'px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.fillStyle = g.strokeStyle = ZImpact.accent;
    g.lineWidth = Math.max(4, size * 0.22);
    g.strokeText(text, 4, 4); g.fillText(text, 4, 4);
    g.strokeStyle = PAPER;
    g.lineWidth = Math.max(3.5, size * 0.2);
    g.strokeText(text, 0, 0);
    g.fillStyle = INK;
    g.fillText(text, 0, 0);
  }
  g.restore();
}

const MARK = {
  line(g, q, k) {
    g.fillStyle = INK;
    lens(g, q.x - q.dir * q.len * easeIn(k) * 0.4, q.y, q.x - q.dir * q.len * (0.35 + 0.65 * easeOut(k)), q.y, q.w * (1 - k));
  },
  ticks(g, q, k) {
    const a = easeOut(clamp(k * 1.5)), z = easeIn(clamp((k - 0.2) / 0.8));
    g.fillStyle = INK;
    const set = q.set || [[-2.62, 1, 5], [-2.32, 1.25, 5.5], [-2.0, 0.9, 4.5], [2.5, 0.8, 4.5], [2.2, 0.95, 5], [1.92, 0.7, 4]];
    for (const [an, len, w] of set) {
      const L = q.len || q.r * 0.42;
      const r0 = q.r * 1.02 + L * z * len;
      const r1 = q.r * 1.02 + L * a * len;
      if (r1 - r0 < 1) continue;
      const c = Math.cos(an), s = Math.sin(an);
      const ww = w * (1 - z) * (q.w || 1);
      g.beginPath();
      g.moveTo(q.x + c * r0, q.y + s * r0);
      g.lineTo(q.x + c * r1 - s * ww, q.y + s * r1 + c * ww);
      g.lineTo(q.x + c * r1 + s * ww, q.y + s * r1 - c * ww);
      g.fill();
    }
  },
  tone(g, q, k) {
    const amp = (1 - easeIn(k)) * clamp(q.t / 0.05);
    dots(g, q.x - q.r, q.y - q.r, q.x + q.r, q.y + q.r, (x, y) => amp * (1 - Math.hypot((x - q.x) * 0.8 + (y - q.y) * 0.55, ((y - q.y) * 0.8 - (x - q.x) * 0.3) * 1.35) / q.r));
  },
  star(g, q, k) {
    const s = (q.s || 18) * easeOut(clamp(k * 3)) * (1 - easeIn(clamp((k - 0.4) / 0.6)));
    if (s < 0.6) return;
    g.save();
    g.translate(typeof q.x === 'function' ? q.x() : q.x, q.y);
    g.rotate(0.35 * (1 - easeOut(k)));
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4 - TAU / 4;
      g.lineTo(Math.cos(a) * s, Math.sin(a) * s);
      g.quadraticCurveTo(Math.cos(a) * s * 0.12, Math.sin(a) * s * 0.12, Math.cos(a + TAU / 4) * s, Math.sin(a + TAU / 4) * s);
    }
    g.closePath();
    g.fillStyle = ZImpact.accent; g.fill();
    g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke();
    g.restore();
  },
  puff(g, q, k) {
    const P = PIECE['puff' + (q.i % 5)];
    const z = easeOut(clamp(k * 3.2)) * (1 - easeIn(clamp((k - 0.5) / 0.5)));
    const s = (q.s / 200) * z;
    if (!P || s < 0.02) return;
    g.save();
    g.translate(q.x + q.vx * easeOut(k) * 0.42, q.y + q.vy * easeOut(k) * 0.42);
    g.scale(q.flip ? -s : s, s);
    g.fillStyle = PAPER; g.fill(P.face);
    g.strokeStyle = INK; g.lineWidth = 2.6 / s; g.stroke(P.p);
    g.restore();
  },
  arcs(g, q, k) {
    const z = easeOut(clamp(k * 1.6)), w = 5.5 * (1 - easeIn(clamp((k - 0.25) / 0.75)));
    if (w < 0.4) return;
    g.fillStyle = INK;
    for (const side of [-1, 1]) {
      const rx = q.rx * lerp(0.8, 1.14, z), ry = q.ry * lerp(0.8, 1.1, z), a = 0.85;
      g.beginPath();
      for (let i = 0; i <= 14; i++) {
        const f = lerp(-a, a, i / 14);
        g.lineTo(q.x + side * Math.cos(f) * rx, q.y + Math.sin(f) * ry);
      }
      for (let i = 14; i >= 0; i--) {
        const f = lerp(-a, a, i / 14), t = w * Math.cos(((f / a) * TAU) / 4);
        g.lineTo(q.x + side * Math.cos(f) * (rx - t), q.y + Math.sin(f) * (ry - t * 0.4));
      }
      g.fill();
    }
  },
  word(g, q, k) {
    const z = (k < 0.16 ? lerp(1.65, 0.96, easeOut(k / 0.16)) : 1) * (1 - easeIn(clamp((k - 0.62) / 0.38)));
    if (z < 0.03) return;
    const r = row(q.g, q.h, q.gap ?? -0.05);
    const list = [];
    for (const c of r) {
      const G = GLYPH[c.g];
      for (const [k2, dx, dy] of G.l) {
        list.push({
          k: k2, s: c.s * z,
          m: (o) => {
            o.translate(q.x + (q.vx || 0) * easeOut(k), q.y);
            o.rotate(q.rot || 0);
            o.scale(z, z);
            o.translate(c.x - r.w / 2 - (G.w * c.s) / 2, -G.h * c.s);
            o.scale(c.s, c.s);
            o.translate(dx, dy);
          },
        });
      }
    }
    letters(g, list);
  },
};

function scheduleLoop() {
  if (ZImpact.raf || !ZImpact.live.size) return;
  ZImpact.last = performance.now();
  const tick = (now) => {
    ZImpact.raf = 0;
    const dt = Math.min(0.034, Math.max(0.001, (now - ZImpact.last) / 1000));
    ZImpact.last = now;
    ZImpact.clock += dt;
    for (const el of [...ZImpact.live]) {
      try {
        if (!el._tick(dt)) ZImpact.live.delete(el);
      } catch (err) {
        ZImpact.live.delete(el);
        console.error('Z-Impact frame error:', el.tagName, err);
      }
    }
    if (ZImpact.live.size) ZImpact.raf = requestAnimationFrame(tick);
  };
  ZImpact.raf = requestAnimationFrame(tick);
}

function wake(el) {
  if (el) {
    ZImpact.live.add(el);
    scheduleLoop();
  }
}

const BASE_CSS = ':host{display:inline-block;position:relative;isolation:isolate;max-width:100%;color:' + INK + ';font:700 16px/1.2 ' + FONT + ';-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}' +
  ':host([hidden]){display:none}' +
  ':host([disabled]){opacity:.45;pointer-events:none}' +
  '*{box-sizing:border-box}' +
  'canvas.zi-cv{position:absolute;pointer-events:none;z-index:0}' +
  'button,input,textarea{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;outline:none}' +
  'button{cursor:pointer;touch-action:manipulation}' +
  'button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid ' + INK + ';outline-offset:4px;border-radius:10px}' +
  '.t,.zi-lbl,.zl-lbl{position:relative;z-index:1;font-weight:900;letter-spacing:-.01em;color:' + INK + ';paint-order:stroke fill;-webkit-text-stroke:4.5px var(--impact-page,' + CREAM + ')}';

class CanvasStage extends HTMLElement {
  bleed = [200, 240, 200, 170];
  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open', delegatesFocus: true });
  }
  connectedCallback() {
    if (this.cv) { this._join(); return; }
    this.root.innerHTML = '<style>' + BASE_CSS + (this.constructor.css || '') + '</style><canvas class="zi-cv" aria-hidden="true"></canvas>' + this.html();
    this.cv = this.$('canvas.zi-cv');
    this.g = this.cv.getContext('2d');
    this.bv = document.createElement('canvas');
    this.b = this.bv.getContext('2d');
    this.springs = [];
    this.st = [];
    this.fx = [];
    this.deb = [];
    this.chipsArr = [];
    this.words = [];
    this._flings = [];
    this.stop = 0;
    this.shake = 0;
    this.lastBurst = -9;
    this.W = 200; this.H = 52; this.dpr = 1;
    this.setup();
    this.ro = new ResizeObserver(() => { this._size(); wake(this); });
    this._join();
  }
  _join() {
    this.ro?.observe(this);
    this._in?.();
    this._size();
    this._render();
    wake(this);
  }
  disconnectedCallback() {
    ZImpact.live.delete(this);
    this.ro?.disconnect();
    this._out?.();
  }
  $(sel) { return this.root.querySelector(sel); }
  $$(sel) { return [...this.root.querySelectorAll(sel)]; }
  attr(k, d = '') { return this.getAttribute(k) ?? d; }
  safe(k, d = '') { return esc(this.attr(k, d)); }
  origin() { return 0; }
  spring(v = 0, k = 420, d = 18) {
    const s = new Spring(v, k, d);
    this.springs.push(s);
    return s;
  }
  emit(name, detail) {
    const o = { bubbles: true, composed: true };
    const ev = detail === undefined ? new Event(name, o) : new CustomEvent(name, { ...o, detail });
    this.dispatchEvent(ev);
    try {
      window.dispatchEvent(new CustomEvent('impact-event', { detail: { tag: this.tagName.toLowerCase(), event: name, data: detail } }));
    } catch {}
  }
  html() { return ''; }
  setup() {}
  sized() {}
  step() { return false; }
  paint() {}
  _size() {
    const r = this.getBoundingClientRect();
    this.W = this.clientWidth || Math.round(r.width) || 200;
    this.H = this.clientHeight || Math.round(r.height) || 52;
    this.oy = this.origin();
    const [bl, bt, br, bb] = this.bleed;
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const cw = this.W + bl + br, ch = this.H + bt + bb;
    this.bl = bl; this.br = br; this.bt = bt;
    if (this._cw === cw && this._ch === ch && this.dpr === dpr) { this.sized(); return; }
    this._cw = cw; this._ch = ch; this.dpr = dpr;
    for (const c of [this.cv, this.bv]) { c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr); }
    Object.assign(this.cv.style, { left: -bl + 'px', top: -bt + 'px', width: cw + 'px', height: ch + 'px' });
    this.sized();
  }
  stand(gKey, x, base, h, o = {}) {
    const s = {
      g: gKey, x, base, s: h / 1000,
      t: -(o.delay || 0) - (o.dur || 0.075), dur: o.dur || 0.075,
      from: o.from || [0, -195], land: o.land,
      big: new Spring(1, 420, o.d || 19), sq: new Spring(1, 620, 17),
      e: 1, y: o.y, down: false, bend: o.bend, after: o.after,
      jit: rnd(0, 9), tilt: o.tilt || 0, size: o.size || 1, kick: o.kick ?? 0.62, ...o.is,
    };
    this.st.push(s); wake(this); return s;
  }
  strokes(s) {
    const G = GLYPH[s.g]; if (!G) return [];
    const k = clamp(1 + s.t / s.dur), far = 1 - k * k;
    const side = Math.abs(s.from[0]) > Math.abs(s.from[1]);
    const sy = s.down ? s.sq.x : side ? 0.8 : lerp(1.68, 1.3, k);
    const sx = s.down ? 1 + (1 - s.sq.x) * 0.55 : side ? lerp(1.68, 1.24, k) : 0.74;
    const z = s.big.x, tr = (this.tremble || 0) * LV(0, 1.7), t = ZImpact.clock;
    const j = (p, a) => (Math.sin(t * 61 + p * 5.1) * 0.6 + Math.sin(t * 103 + p * 2.3) * 0.4) * tr * a;
    return G.l.map(([k2, dx, dy], i) => ({
      k: k2, s: s.s * z, e: s.e, y: s.y,
      m: (c) => {
        c.translate(s.x + s.from[0] * far + j(s.jit + i, 1.5), s.base + s.from[1] * far + (s.bend ? s.bend(s.x) : 0) + j(s.jit + i + 7, 1.5));
        c.rotate(s.tilt); c.scale(sx * z, sy * z);
        c.translate((-G.w * s.s) / 2, -G.h * s.s); c.scale(s.s, s.s); c.translate(dx, dy);
      },
    }));
  }
  throw(s, vx, vy, w, o = {}) {
    this.st = this.st.filter((q) => q !== s);
    if (reduced() || s.t < -s.dur * 0.6) return;
    const G = GLYPH[s.g]; if (!G) return;
    const z = s.big ? s.big.x : 1;
    G.l.forEach(([k, dx, dy], i) => {
      const P = PIECE[k];
      this.deb.push({
        piece: k,
        x: s.x - (G.w * s.s * z) / 2 + (dx + P.cx) * s.s * z,
        y: s.base + (s.bend ? s.bend(s.x) : 0) - G.h * s.s * z + (dy + P.cy) * s.s * z,
        vx: vx + i * 26 - 13 * (G.l.length - 1), vy: vy - i * 46,
        r: s.tilt || 0, w: w + (i ? rnd(-3, 3) : 0), s: s.s * z, t: 0, life: 0.82, ...o,
      });
    });
    wake(this);
  }
  toss(gKey, x, base, h, vx, vy, w, o = {}) {
    this.throw({ g: gKey, x, base, s: h / 1000, big: { x: 1 }, tilt: 0, t: 0, dur: 1 }, vx, vy, w, o);
  }
  standing(list = this.st) {
    const l = [];
    for (const s of list) if (s.t > -s.dur * 0.85) l.push(...this.strokes(s));
    if (l.length) letters(this.g, l);
  }
  _room(p) {
    const P = p.piece ? PIECE[p.piece] : null;
    const R = P ? Math.hypot(P.w, P.h) * 0.5 * p.s : (p.s || 10) * 0.7;
    const far = Math.min(p.x + this.bl, this.W + this.br - p.x, p.vy > 0 ? 1e9 : p.y + this.bt + this.oy, this._ch - this.bt - this.oy - p.y);
    return clamp(far / (R + 30));
  }
  loose() {
    const g = this.g;
    for (const p of this.deb) {
      const k = p.t / p.life;
      const z = (1 - easeIn(clamp((k - 0.55) / 0.45))) * (p.pop ? lerp(0.3, 1, easeOut(clamp(p.t / 0.07))) : 1) * this._room(p);
      if (z < 0.02 || p.t < 0) continue;
      if (p.piece) {
        const P = PIECE[p.piece], L = P.h * p.s;
        if (p.vy > 260 && z > 0.3 && L > 14) {
          g.fillStyle = INK;
          for (const q of [-0.3, 0, 0.3]) lens(g, p.x + q * P.w * p.s * 0.8, p.y - L * 0.62 - 12, p.x + q * P.w * p.s * 0.8, p.y - L * 0.62 - 12 - p.vy * 0.08 * (1 - Math.abs(q)) * clamp(L / 60, 0.4, 1), 2.3);
        }
        letters(g, [{ k: p.piece, s: p.s * z, e: p.e, m: (c) => { c.translate(p.x, p.y); c.rotate(p.r); c.scale(p.s * z, p.s * z); c.translate(-P.cx, -P.cy); } }]);
      } else if (p.chip !== undefined) {
        const P = PIECE['chip' + (p.chip % 4)], s = (p.s / 200) * z;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(s, s);
        g.lineWidth = 6 / s; g.strokeStyle = PAPER; g.stroke(P.face);
        g.fillStyle = ZImpact.accent; g.fill(P.face);
        g.lineWidth = 2.4 / s; g.strokeStyle = INK; g.stroke(P.p);
        g.restore();
      }
    }
  }
  mark(k, o) { if (!reduced()) { this.fx.push({ k, t: 0, life: 0.36, ...o }); wake(this); } }
  marks(...ks) { for (const q of this.fx) if (ks.includes(q.k) && q.t > 0 && MARK[q.k]) MARK[q.k](this.g, q, q.t / q.life); }
  slamWord(text, x, y, h = 58, opts = {}) {
    if (reduced()) return;
    const gs = textToGlyphs(text);
    if (!gs.length) { this.words.push({ text, x, y, size: h * 0.65, vx: rnd(-24, 24), vy: -75, rot: rnd(-0.1, 0.1), t: 0, life: opts.life ?? 0.58 }); wake(this); return; }
    const hh = h * ZImpact.scale, r = row(gs, hh, opts.gap ?? -0.05);
    const gid = (this._gid = (this._gid || 0) + 1);
    const x0 = x - r.w / 2, hold = opts.hold ?? 0.44, dir = opts.dir ?? 1;
    r.forEach((q, i) => {
      this.stand(q.g, x0 + q.x, y - q.lift * 0.35, q.h, {
        delay: i * (opts.stagger ?? 0.044),
        dur: opts.dur ?? 0.078,
        from: opts.from ?? [dir * -12, -148],
        tilt: opts.tilt ?? ((i - (r.length - 1) / 2) * 0.045),
        kick: opts.kick ?? 0.68,
        size: opts.size ?? 1.28,
        bend: opts.bend,
        is: { gid, i },
        land: (s) => {
          if (opts.onLand) opts.onLand(s, i, r.length);
          else if (i === 0 && opts.dent && this.rope?.dent) this.rope.dent(x, opts.dent, 42);
        },
      });
    });
    if (hold > 0) this._flings.push({ gid, t: r.length * (opts.stagger ?? 0.044) + hold, n: r.length, dir });
    wake(this);
  }
  popWord(text, x, y, size = 38, opts = {}) {
    if (reduced()) return;
    this.slamWord(text, x, y + size * 0.32, size * 1.42, opts);
  }
  arcs(x, y, rx = 38, ry = 32) { this.mark('arcs', { x, y, rx, ry, life: 0.36 }); }
  burst(x, y, size = 0.48, hold = 0.065) {
    if (reduced()) return false;
    const norm = size > 4 ? size / 180 : size;
    const ok = ZImpact.clock - this.lastBurst > 0.95 && LV(0, 1) > 0.3;
    const S = clamp(norm * 0.86, 0.24, 0.44) * LV(0.55, 1.12);
    if (!ok) { this.stop = 0.025; return false; }
    this.lastBurst = ZImpact.clock; this.stop = hold;
    this.shake = Math.min(1.5, this.shake + LV(0, 1.3));
    this.fx.push({ k: 'burst', t: 0, life: 0.54, x, y, S });
    wake(this); return true;
  }
  star(x, y, s = 18) { this.mark('star', { x, y, s: s * ZImpact.scale, life: 0.44 }); }
  ticks(x, y, r = 34, count = 6, len = 18) {
    const set = [];
    for (let i = 0; i < count; i++) set.push([-2.7 + (i / Math.max(1, count - 1)) * 2.2, i % 2 ? 1.2 : 0.9, 5]);
    this.mark('ticks', { x, y, r, len, set, life: 0.32 });
  }
  puff(x, y, vx = -45, vy = -18, s = 30) {
    s *= LV(0.5, 1.25);
    this.mark('puff', { x, y, vx, vy, s, i: Math.floor(rnd(0, 4.99)), flip: vx < 0, life: rnd(0.46, 0.66) });
  }
  lines(x, y, dir = 1, len = 72) { this.mark('line', { x, y, dir, len, w: 3.4, life: 0.26 }); }
  chips(x, y, n = 6, power = 1, size = 1) {
    if (reduced()) return;
    n = Math.max(1, Math.round(n * LV(0, 1.45))); size *= LV(0.6, 1.2);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * rnd(0.12, 0.92), v = rnd(300, 580) * power;
      this.deb.push({ chip: i % 4, x: x + rnd(-8, 8), y: y + rnd(-8, 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(0, TAU), w: rnd(-9, 9), s: rnd(12, 24) * size, t: 0, life: rnd(0.7, 1.0) });
    }
    wake(this);
  }
  _burst(q) {
    const b = this.b, g = this.g, d = this.dpr, S = q.S;
    b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, this.bv.width, this.bv.height);
    b.setTransform(d, 0, 0, d, (this.bl + q.x) * d, (this.bt + this.oy + q.y) * d);
    const first = q.t < 0.05, k = clamp((q.t - 0.16) / (q.life - 0.16));
    const z = S * (first ? 0.86 : lerp(1, 1.12, easeOut(clamp((q.t - 0.05) / 0.34))));
    b.save(); b.scale(z, first ? -z : z);
    // Crisp hollow speedline needle burst \u2014 zero cartoon blob or muddy outer stroke
    b.fillStyle = first ? INK : ZImpact.accent; b.fill(PIECE.burstY.p);
    b.save(); b.rotate(first ? -0.06 : 0.08); b.fillStyle = first ? ZImpact.accent : INK; b.fill(PIECE.burstK.p); b.restore();
    b.restore();
    if (k > 0) {
      const h = lerp(6, S * 520, k ** 1.5);
      b.globalCompositeOperation = 'destination-out';
      b.save(); b.rotate(0.12); b.translate(-h * 0.12, 0); b.scale(h, h * 0.62); b.fill(HOLE); b.restore();
      b.globalCompositeOperation = 'source-over';
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.bv, 0, 0); g.restore();
  }
  _tick(dt) {
    const real = dt; if (this.stop > 0) { this.stop -= dt; dt = 0; }
    for (const s of this.springs) s.step(dt);
    for (const s of [...this.st]) {
      const was = s.t; s.t += dt;
      if (!s.down && s.t >= 0) { s.down = true; s.sq.x = reduced() ? 1 : s.kick; if (s.size !== 1 && !reduced()) s.big.x = s.size; s.land?.(s); }
      if (s.down) { s.sq.step(dt); s.big.step(dt); s.after?.(s, dt, was); }
    }
    if (this._flings.length) {
      for (const fl of this._flings) {
        fl.t -= dt;
        if (fl.t <= 0) {
          const group = this.st.filter((s) => s.gid === fl.gid);
          for (const s of group) {
            const k = fl.n > 1 ? s.i / (fl.n - 1) - 0.5 : 0;
            this.throw(s, (k * 260 + rnd(-35, 35)) * fl.dir, -340 - rnd(0, 140), (k * 5 + rnd(-1.4, 1.4)) * fl.dir, { life: 0.72 });
          }
        }
      }
      this._flings = this._flings.filter((fl) => fl.t > 0);
    }
    const busy = this.step(dt, real);
    this.shake *= Math.exp(-real * 7.8); if (this.shake < 0.01) this.shake = 0;
    for (const f of this.fx) f.t += f.k === 'burst' ? real : dt;
    this.fx = this.fx.filter((f) => f.t < f.life);
    for (const p of this.deb) { p.t += dt; p.vy += (p.g ?? (p.piece ? 2300 : 1250)) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; }
    this.deb = this.deb.filter((p) => p.t < p.life);
    for (const w of this.words) { w.t += dt; w.x += w.vx * dt; w.y += w.vy * dt; w.vy += 120 * dt; }
    this.words = this.words.filter((w) => w.t < w.life);
    this._render();
    return !!(busy || this.fx.length || this.deb.length || this.words.length || this._flings.length || this.shake > 0 ||
      this.st.some((s) => !s.down || !s.sq.still || !s.big.still) || this.springs.some((s) => !s.still));
  }
  _render() {
    const g = this.g; if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
    const sh = this.shake * 7;
    const sx = sh ? Math.sin(ZImpact.clock * 91) * sh : 0;
    const sy = sh ? Math.cos(ZImpact.clock * 77) * sh : 0;
    g.setTransform(this.dpr, 0, 0, this.dpr, (this.bl + sx) * this.dpr, (this.bt + this.oy + sy) * this.dpr);
    g.lineCap = g.lineJoin = 'round';
    this.boom = null;
    for (const q of this.fx) if (q.k === 'burst') { this.boom = q; this._burst(q); }
    this.marks('tone');
    this.paint(g);
    if (!this._manualFx) {
      this.standing();
      this.loose();
      this.marks('puff', 'line', 'ticks', 'arcs', 'star', 'word');
    }
    for (const w of this.words) {
      const k = w.t / w.life;
      const sc = k < 0.16 ? lerp(1.6, 0.96, easeOut(k / 0.16)) : 1 - easeIn(clamp((k - 0.58) / 0.42)) * 0.3;
      const al = k > 0.65 ? 1 - (k - 0.65) / 0.35 : 1;
      drawMangaWord(g, w.text, w.x, w.y, w.size, w.rot, sc, al);
    }
  }
}

function define(tag, Cls) {
  if (!customElements.get(tag)) customElements.define(tag, Cls);
}


class ImpactSlider extends CanvasStage {
  static observedAttributes = ['value', 'label', 'min', 'max', 'step'];
  static css = ':host{width:320px}label{position:relative;z-index:1;display:flex;gap:.5em;margin:0 2px 6px;width:max-content;font-weight:900;paint-order:stroke;-webkit-text-stroke:6px var(--impact-page,#FEF9F5)}output{font-weight:600;font-variant-numeric:tabular-nums;color:#6d6862}.hit{position:relative;z-index:1;height:44px;touch-action:pan-y;cursor:grab}.hit:active{cursor:grabbing}input{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}';
  bleed = [180, 220, 220, 180];
  origin() { return this.hit ? this.hit.offsetTop + 22 : 44; }
  html() {
    return '<label for="r"><span>' + this.safe('label','Power') + '</span><output for="r"></output></label><div class="hit"><input id="r" type="range" min="' + this.safe('min','0') + '" max="' + this.safe('max','100') + '" step="' + this.safe('step','1') + '" value="' + this.safe('value','40') + '"></div>';
  }
  setup() {
    this._manualFx = true;
    this.lab = this.$('label'); this.outp = this.$('output'); this.inp = this.$('input'); this.hit = this.$('.hit');
    this.pos = this.spring(this._k(), 900, 44);
    this.wordH = this.spring(this._H(), 260, 20);
    this.sq = this.spring(1, 620, 17); this.punch = this.spring(0, 520, 15);
    this.hop = this.spring(0, 420, 20); this.thick = this.spring(18, 420, 15); this.smear = this.spring(0, 700, 36);
    this.rope = new Rope(-18, 340, 42);
    this.vel = 0; this.held = false; this.word = null; this.tail = null; this.quiet = null;
    this.lastStep = Math.floor(this._k() * 10); this.lastTick = 0; this.keyT = 0; this.moved = false;
    this._show();
    const at = (e) => { const r = this.hit.getBoundingClientRect(); return (e.clientX - r.left - 14) / Math.max(1, r.width - 28); };
    let id = null, off = 0, from = 0;
    this.hit.addEventListener('pointerdown', (e) => {
      if (e.button) return; ensureAudio(); id = e.pointerId;
      try { this.hit.setPointerCapture(id); } catch {}
      const k = at(e); off = Math.abs(k - this.pos.x) * (this.W - 28) < 20 ? this.pos.x - k : 0;
      from = this.value; this.dragging = true; this._set(k + off); this._grab();
    });
    this.hit.addEventListener('pointermove', (e) => { if (e.pointerId === id) this._set(at(e) + off); });
    const end = (e) => {
      if (e.pointerId !== id) return; id = null; this.dragging = false; this.pos.to = this._k();
      this._release(); if (this.value !== from) this.emit('change', { value: this.value });
    };
    this.hit.addEventListener('pointerup', end); this.hit.addEventListener('pointercancel', end);
    this.inp.addEventListener('input', () => { ensureAudio(); this._show(); this.pos.to = this._k(); if (!this.held) this._grab(); this.keyT = 0.72; wake(this); });
  }
  sized() { this.rope.span(-18, this.W + 18); }
  attributeChangedCallback(k, _, v) { if (!this.inp) return; if (k === 'label') this.$('span').textContent = v; else if (k === 'value') this.value = v; else this.inp[k] = v; }
  get value() { return +this.inp.value; }
  set value(v) { this.inp.value = v; this.pos.to = this._k(); this._show(); wake(this); }
  _k() { return clamp((this.inp.value - this.inp.min) / ((this.inp.max - this.inp.min) || 1)); }
  _show() { this.outp.textContent = this.inp.value; }
  _set(k) {
    k = clamp(k); const i = this.inp, was = i.value;
    i.value = +i.min + k * (+i.max - +i.min); this.pos.to = k;
    if (i.value !== was) { this._show(); this.emit('input', { value: +i.value }); } wake(this);
  }
  _H() { return 86 * ZImpact.scale * (1 + 0.42 * this.pos.x); }
  _gain() { return 0.16 + 0.84 * (this.pos.x ** 1.35); }
  _tx() { return 14 + this.pos.x * Math.max(10, this.W - 28); }
  _grab() {
    this.held = true; this.keyT = 0;
    if (!this.word) { this.word = { t: 0, down: false }; this.wordH.x = this.wordH.to = this._H(); if (this.quiet) this.quiet.end = true; }
    wake(this);
  }
  _land() {
    this.word.down = true; this.sq.x = reduced() ? 1 : 0.64; this.sq.v = 0; this.thick.v += 220;
    this.rope.kick(0, 1150, 38); sfx('don', this._gain(), 0.94);
    this.lastTick = ZImpact.clock + 0.07; this.lastStep = Math.floor(this.pos.x * 10 + 1e-3);
    const f = this._do();
    this.mark('ticks', { x: f.x + f.w * 0.35, y: f.y + f.h * 0.45, r: f.h * 0.52 });
    this.mark('tone', { x: f.x + f.w * 0.9, y: f.y + f.h * 0.58, r: f.h * 0.5, life: 0.5 });
  }
  _max() {
    this.tail = { t: 0 }; this.rope.kick(this.W, 1380, 42); sfx('boom', 0.95);
    this.burst(this.W - 36, -6, 0.42); this.chips(this.W - 14, 0, 7, 1, 0.85);
  }
  _release() {
    if (!this.held) return; this.held = false;
    if (this.tail) this._dropTail();
    if (this.word) { if (this.word.down) { this._dropDo(); sfx('drop', 0.72 * this._gain()); } this.word = null; }
    this.thick.to = 18;
    if (this.pos.x > 0.03) this.mark('star', { x: () => this._tx() + 22, y: -28, t: -0.35, life: 0.58, s: 17 });
    if (this._k() < 0.005) this.quiet = { t: 0, end: false }; wake(this);
  }
  _do() {
    const h = this.wordH.x * (1 + this.punch.x), s = h / 1000;
    return { x: Math.max(-24, 14 - 460 * s), y: -560 * s, w: 940 * s, h, s, arm: Math.max(-24, 14 - 460 * s) + 600 * s };
  }
  _dropDo() { const f = this._do(); this.toss('do', f.x + f.w * 0.45, f.y + f.h * 0.95, f.h, -32, -210, -2.2, { life: 0.74 }); }
  _dropTail() {
    const h = this.wordH.x;
    this.toss('n', this.W - 34, -8, h * 0.92, 68, -180, 2.0, { life: 0.72 });
    this.toss('e', this.W + 14, -20, h * 0.86, 120, -230, 3.8, { life: 0.76 });
    this.toss('e', this.W + 40, -26, h * 0.82, 165, -260, 4.8, { life: 0.78 });
    this.tail = null;
  }
  step(dt, real) {
    const x0 = this._tx();
    if (this.dragging && this.word && dt) { this.pos.x += (this.pos.to - this.pos.x) * (1 - Math.exp(-dt * 55)); this.pos.v = 0; }
    else if (dt) this.pos.step(dt);
    this.pos.x = clamp(this.pos.x, -0.02, 1.02);
    if (dt) this.vel = lerp(this.vel, (this._tx() - x0) / dt, 0.5);
    const v = this.pos.x, sp = Math.abs(this.vel);
    if (this.keyT > 0 && !this.dragging && (this.keyT -= real) <= 0) this._release();
    if (this.word) {
      this.word.t += real;
      if (!this.word.down && (this.word.t > 0.07 || reduced())) this._land();
      if (this.word.down) {
        this.thick.to = 25 * (1 + 0.28 * v) * (1 - 0.22 * clamp(sp / 2400));
        const st = Math.floor(v * 10 + 1e-3);
        if (st !== this.lastStep) {
          if (ZImpact.clock - this.lastTick > 0.05 && st > 0 && st < 10) {
            this.punch.v += 1.4; this.rope.kick(0, 310 + 290 * v, 34);
            sfx('don', 0.36 * this._gain(), 0.95 + 0.07 * st); this.lastTick = ZImpact.clock;
          }
          this.lastStep = st;
        }
        if (v > 0.992 && !this.tail) this._max();
        else if (v < 0.96 && this.tail) { this._dropTail(); sfx('drop', 0.55 * this._gain(), 1.15); }
        if (v < 0.004 && this.word.t > 0.35 && this.moved) { this._dropDo(); this.word = null; this.thick.to = 18; this.quiet = { t: 0, end: false }; }
      }
      if (v > 0.03) this.moved = true;
    } else if (this.held && v > 0.012) { this.word = { t: 0, down: false }; if (this.quiet) this.quiet.end = true; }
    else if (!this.held) this.moved = false;
    if (this.tail) this.tail.t += dt;
    this.wordH.to = this._H();
    this.smear.to = reduced() ? 0 : clamp(this.vel / 52, -30, 30);
    if (sp > 580 && this.held && dt && !reduced() && (this.lineT = (this.lineT || 0) + dt * clamp(sp / 700, 1, 4)) > 0.03) {
      this.lineT = 0; const dir = Math.sign(this.vel);
      this.mark('line', { x: this._tx() - dir * rnd(-10, 42), y: (Math.random() < 0.5 ? -1 : 1) * rnd(24, 48), len: clamp(sp / 8, 52, 160), dir, w: rnd(2, 4), life: 0.22 });
    }
    if (this.quiet) { this.quiet.t += dt; if (!this.quiet.end && !this.held && this.quiet.t > 2.2) this.quiet.end = true; if (this.quiet.end && (this.quiet.o = (this.quiet.o || 0) + dt) > 0.22) this.quiet = null; }
    this.hop.to = this.word ? Math.min(0, this._do().y + 24) : 0;
    this.lab.style.transform = Math.abs(this.hop.x) > 0.1 ? 'translateY(' + this.hop.x.toFixed(2) + 'px)' : '';
    return this.rope.step(dt) || this.held || !!this.word || !!this.quiet || this.dragging || !this.pos.still;
  }
  _pill(g, a, b, w, col) {
    g.beginPath(); g.moveTo(a, this.rope.at(a));
    for (let x = a + 5; x < b; x += 5) g.lineTo(x, this.rope.at(x));
    g.lineTo(Math.max(b, a + 0.01), this.rope.at(b));
    g.lineWidth = w; g.strokeStyle = col; g.stroke();
  }
  _dashPath(x0, x1, th) {
    const L = x1 - x0; if (L < 6) return null;
    const s = Math.min(th, 22) / 178, poly = DASH_POLYS[0], p = new Path2D();
    for (let i = 0; i < poly.length; i++) {
      const u = clamp(poly[i][0] / 1000), px = u * L;
      const py = poly[i][1] * s;
      const x = x0 + px, y = this.rope.at(x) + py;
      if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
    }
    p.closePath(); return p;
  }
  paint(g) {
    const W = this.W, tx = this._tx(), sm = this.smear.x, t = ZImpact.clock, v = this.pos.x;
    const jit = (p, a = 1) => reduced() ? 0 : (Math.sin(t * 61 + p * 5.1) * 0.6 + Math.sin(t * 103 + p * 2.3) * 0.4) * (this.held ? v * v : 0) * (this.tail ? 1.5 : 1) * a;
    const f = this._do(), down = this.word && this.word.down;
    const th = this.thick.x, rough = down || Math.abs(th - 18) > 1.2;
    const dash = rough ? this._dashPath(down ? Math.max(4, f.arm - 22) : 4, tx + 6, th) : null;
    g.save(); g.translate(4.2, 4.2);
    this._pill(g, 9.5, W - 9.5, 18, ZImpact.accent);
    if (dash) { g.fillStyle = ZImpact.accent; g.fill(dash); }
    this._pill(g, tx - Math.max(0, sm), tx - Math.min(0, sm), 28, ZImpact.accent);
    g.restore();
    if (this.boom) { this._pill(g, 9.5, W - 9.5, 30, PAPER); if (dash) { g.strokeStyle = PAPER; g.lineWidth = 10; g.stroke(dash); } }
    this._pill(g, 9.5, W - 9.5, 18, INK);
    this._pill(g, 9.5, W - 9.5, 18 - LINE * 2, PAPER);
    if (tx > 15) this._pill(g, 9.5, tx, 17, INK);
    this.marks('line');
    if (dash) { g.save(); g.translate(0, jit(3, 0.5)); g.fillStyle = INK; g.fill(dash); g.restore(); }
    const list = [];
    if (this.word && (this.word.t > 0.01 || down)) {
      const k = clamp(this.word.t / 0.07), sy = down ? this.sq.x : lerp(1.65, 1.28, k), sx = down ? 1 + (1 - sy) * 0.52 : 0.74;
      const dy = down ? 0 : -155 * (1 - k * k), G = GLYPH.do;
      for (const [k2, dx, dy0] of G.l) {
        list.push({ k: k2, s: f.s, m: (c) => { c.translate(f.x + f.w * 0.42 + jit(1, 1.4), f.y + f.h + dy + this.rope.at(6) * 0.8 + jit(2, 1.3)); c.scale(sx, sy); c.translate(-G.w * f.s * 0.45, -G.h * f.s); c.scale(f.s, f.s); c.translate(dx, dy0); } });
      }
    }
    if (this.tail) {
      const ts = Math.min(this.wordH.x * 0.8, 86);
      const z0 = lerp(1.45, 1, easeOut(clamp(this.tail.t / 0.12)));
      put(list, 'n', W - 26 + jit(4, 1.4), -ts * 0.78 + jit(5, 1.2), ts, { z: z0, r: 0.04 });
      put(list, 'e', W + 16 + jit(6, 1.4), -ts * 0.92 + jit(7, 1.2), ts * 0.88, { z: lerp(1.55, 1, easeOut(clamp((this.tail.t - 0.04) / 0.12))), r: 0.1 });
      put(list, 'e', W + 42 + jit(8, 1.4), -ts * 0.86 + jit(9, 1.2), ts * 0.82, { z: lerp(1.55, 1, easeOut(clamp((this.tail.t - 0.08) / 0.12))), r: 0.16 });
    }
    if (list.length) letters(g, list, 4.8, -0.16);
    this._pill(g, tx - Math.max(0, sm), tx - Math.min(0, sm), 28, INK);
    this._pill(g, tx - Math.max(0, sm), tx - Math.min(0, sm), 28 - LINE * 2, PAPER);
    this.loose(); this.marks('ticks', 'star');
    if (this.quiet) { const q = this.quiet; hush(g, 36, Math.min(200, W - 72), -24, 0.048, easeOut(clamp(q.t / 0.62)), q.end ? 1 - clamp(q.o / 0.22) : 1); }
  }
}
define('impact-slider', ImpactSlider);
})();
