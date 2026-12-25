// ShikaUI Vol. 04 · Z-IMPACT — 100% Original Heavy Chisel G-Pen Manga Brush Engine.
// Authored from scratch by codewithevilxd. Zero traced third-party artwork or external image assets.
export const BRUSH_SOURCE = String.raw`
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

// Straight chisel polygon bar (ideal for razor-sharp manga angles like レ, ゴ, カ, ク!)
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
  // ト / ド (chunky tapered main pillar + sharp right spur arm + bold twin dakuten)
  to: [
    S([[265, 58, 252], [278, 460, 224], [288, 912, 228]], 'chisel', 'stop', 11, 5),
    S([[352, 388, 198], [555, 472, 184], [748, 560, 108]], 'chisel', 'flick', 12, 4),
  ],
  do: [
    S([[202, 58, 248], [218, 465, 222], [232, 918, 226]], 'chisel', 'stop', 13, 5),
    S([[288, 392, 196], [478, 472, 180], [662, 558, 96]], 'chisel', 'flick', 14, 4),
    ...DAK,
  ],
  // ン (bold slanted wedge + huge sweeping harai arc!)
  n: [
    S([[128, 148, 212], [282, 272, 192], [386, 398, 72]], 'chisel', 'flick', 21, 4),
    S([[112, 818, 228], [412, 682, 214], [712, 438, 182], [908, 138, 44]], 'chisel', 'flick', 22, 5),
  ],
  // ! (heavy angled exclamation wedge + fat round impact drop)
  e: [
    S([[478, 42, 278], [398, 360, 196], [322, 650, 74]], 'chisel', 'flick', 31, 4),
    S([[232, 810, 192], [268, 888, 198], [212, 922, 162]], 'chisel', 'stop', 32, 4),
  ],
  // ー (long brush dash)
  bar: [
    S([[18, 505, 224], [320, 488, 204], [690, 474, 208], [978, 462, 146]], 'chisel', 'point', 41, 6),
  ],
  // カ / ガ (ultra-bold block-brush shoulders + tight curving diagonal)
  ka: [
    S([[86, 302, 210], [492, 266, 202], [818, 238, 234], [748, 608, 208], [648, 898, 192], [492, 832, 62]], 'chisel', 'flick', 51, 5),
    S([[478, 68, 220], [398, 436, 196], [262, 726, 152], [98, 926, 46]], 'chisel', 'flick', 52, 4),
  ],
  ga: [
    S([[68, 320, 196], [428, 286, 188], [702, 258, 216], [640, 616, 194], [552, 898, 178], [412, 836, 56]], 'chisel', 'flick', 53, 5),
    S([[416, 78, 206], [344, 444, 184], [218, 732, 142], [72, 928, 42]], 'chisel', 'flick', 54, 4),
    ...DAK,
  ],
  // チ (crisp katakana sweep)
  chi: [
    S([[768, 84, 196], [488, 168, 182], [178, 228, 86]], 'chisel', 'flick', 61, 4),
    S([[62, 476, 212], [488, 434, 200], [928, 396, 214]], 'chisel', 'stop', 62, 5),
    S([[508, 196, 216], [488, 540, 198], [388, 772, 148], [198, 938, 46]], 'chisel', 'flick', 63, 4),
  ],
  // ッ (tight heavy double ticks + bold diagonal slash)
  tu: [
    S([[102, 192, 184], [196, 360, 166], [254, 492, 68]], 'chisel', 'flick', 71, 3.5),
    S([[398, 128, 184], [470, 302, 166], [516, 440, 68]], 'chisel', 'flick', 72, 3.5),
    S([[868, 186, 218], [732, 502, 198], [526, 748, 148], [228, 916, 44]], 'chisel', 'flick', 73, 4.5),
  ],
  // タ / ダ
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
  // コ / ゴ (heavy architectural manga dread!)
  ko: [
    S([[126, 208, 224], [520, 182, 212], [834, 174, 242], [802, 504, 220], [776, 804, 228]], 'chisel', 'stop', 91, 5),
    S([[102, 810, 228], [468, 792, 214], [822, 782, 232]], 'chisel', 'stop', 92, 5),
  ],
  go: [
    S([[80, 226, 212], [416, 198, 202], [682, 190, 228], [656, 512, 206], [634, 810, 216]], 'chisel', 'stop', 93, 5),
    S([[64, 816, 218], [382, 798, 204], [678, 788, 222]], 'chisel', 'stop', 94, 5),
    ...DAK,
  ],
  // レ (RAZOR-SHARP V-hook Japanese checkmark — steep straight vertical heel -> crisp upward needle!)
  re: [
    S([[212, 92, 236], [202, 530, 218], [198, 868, 246]], 'chisel', 'stop', 101, 4),
    S([[168, 892, 242], [452, 708, 210], [734, 464, 148], [946, 206, 46]], 'chisel', 'flick', 102, 4),
  ],
  // サ
  sa: [
    S([[74, 342, 214], [492, 314, 202], [916, 286, 224]], 'chisel', 'stop', 111, 4.5),
    S([[286, 128, 210], [292, 386, 196], [290, 622, 148]], 'chisel', 'stop', 112, 4),
    S([[658, 78, 226], [636, 434, 208], [546, 712, 162], [344, 938, 48]], 'chisel', 'flick', 113, 4.5),
  ],
  // シ / ジ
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
  // ホ / ポ / ボ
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
  // ク / グ
  ku: [
    S([[434, 78, 212], [278, 308, 184], [104, 522, 60]], 'chisel', 'flick', 151, 4),
    S([[348, 202, 204], [620, 180, 208], [848, 174, 228], [692, 506, 192], [450, 780, 146], [174, 938, 46]], 'chisel', 'flick', 152, 5),
  ],
  gu: [
    S([[362, 90, 196], [228, 316, 172], [78, 526, 56]], 'chisel', 'flick', 153, 4),
    S([[296, 214, 188], [532, 192, 192], [720, 186, 210], [592, 514, 178], [386, 782, 134], [144, 938, 42]], 'chisel', 'flick', 154, 4.5),
    ...DAK,
  ],
  // ル / ラ / ス / ズ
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
  // ヒ / ビ / ピ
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
  // ヨ / ヤ / ユ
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
  // ハ / パ / バ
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
  // ヘ / ペ / キ / リ / ワ / ソ / フ / ブ / ロ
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
  // Ultra-thin whisper silence シーーン strokes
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

// Hollow manga speedline needle explosion (individual sharp radiating spikes with open negative space — zero solid cartoon blob!)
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
`;
