// ShikaUI Vol. 04 · Z-LOUD — 100% Original Procedural Sumi Brush Katakana & Manga Shape Engine.
// Authored from scratch by codewithevilxd. Zero traced third-party artwork or external image assets.
export const BRUSH_SOURCE = String.raw`
// Deterministic PRNG for consistent organic bristle roughness per stroke.
function makeRng(seed) {
  let s = seed | 0 || 1337;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) / 4294967296);
  };
}

// Interpolate control points [x, y, width] with Catmull-Rom spline.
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
      const t = j / steps;
      const t2 = t * t, t3 = t2 * t;
      const x = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      const w = 0.5 * (2 * p1[2] + (-p0[2] + p2[2]) * t + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * t2 + (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * t3);
      out.push([x, y, Math.max(4, w)]);
    }
  }
  return out;
}

// Convert a pressure polyline [[x,y,w], ...] into a closed hand-inked brush polygon.
// head='drop' adds an angled G-pen entry heel; tail='flick' narrows into a razor harai sweep.
function ribbonPoly(pts, opts = {}) {
  const rng = makeRng(opts.seed || 42);
  const samples = evalSpline(pts, opts.steps || 7);
  const rough = opts.rough ?? 12;
  const head = opts.head || 'drop';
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
    if (head === 'drop' && u < 0.08) r *= 0.85 + 0.25 * (u / 0.08);
    if (head === 'taper' && u < 0.2) r *= 0.3 + 0.7 * (u / 0.2);
    if (tail === 'flick' && u > 0.55) r *= Math.max(0.06, 1 - ((u - 0.55) / 0.45) ** 1.35);
    if (tail === 'stop' && u > 0.88) r *= 0.96 + 0.14 * Math.sin(((u - 0.88) / 0.12) * Math.PI);
    const jL = (rng() - 0.5) * rough * (u > 0.7 && tail === 'flick' ? 0.5 : 1);
    const jR = (rng() - 0.5) * rough * (u > 0.7 && tail === 'flick' ? 0.5 : 1);
    left.push([p[0] + nx * (r + jL), p[1] + ny * (r + jL)]);
    right.push([p[0] - nx * (r + jR), p[1] - ny * (r + jR)]);
  }
  // Add organic dry-brush split-bristle teeth along start and stop ends
  const endCap = [];
  if (tail !== 'flick' && samples.length > 1) {
    const a = samples[samples.length - 1], b = samples[samples.length - 2];
    const tx = a[0] - b[0], ty = a[1] - b[1], tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl, uy = ty / tl, nx = -uy, ny = ux, r0 = a[2] * 0.48;
    for (let k = 0; k < 5; k++) {
      const f = 0.8 + (-1.6) * (k / 4);
      const ext = (k % 2 === 0 ? 18 + rng() * 34 : -6 - rng() * 14);
      endCap.push([a[0] + nx * r0 * f + ux * ext, a[1] + ny * r0 * f + uy * ext]);
    }
  }
  const startCap = [];
  if (head === 'drop' && samples.length > 1) {
    const a = samples[0], b = samples[1];
    const tx = a[0] - b[0], ty = a[1] - b[1], tl = Math.hypot(tx, ty) || 1;
    const ux = tx / tl, uy = ty / tl, nx = -uy, ny = ux, r0 = a[2] * 0.44;
    for (let k = 0; k < 5; k++) {
      const f = -0.8 + 1.6 * (k / 4);
      const ext = (k % 2 === 0 ? 16 + rng() * 30 : -4 - rng() * 12);
      startCap.push([a[0] + nx * r0 * f + ux * ext, a[1] + ny * r0 * f + uy * ext]);
    }
  }
  return [...left, ...endCap, ...right.reverse(), ...startCap];
}

// Convert a polyline ring into a Path2D (with optional mapping fn).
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

// Original ShikaUI Katakana & symbol stroke skeletons (0..1000 space).
// Format per stroke: { p: [[x,y,width],...], head, tail, rough, seed }
const S = (p, head = 'drop', tail = 'stop', seed = 17, rough = 12) => ({ p, head, tail, seed, rough });

// Shared voiced & semi-voiced marks
const DAK = [
  S([[625, 110, 88], [715, 225, 110], [775, 325, 62]], 'drop', 'flick', 701, 10),
  S([[770, 50, 88], [860, 165, 106], [918, 265, 58]], 'drop', 'flick', 702, 10),
];
const HANDAK = [
  // Closed rough brush ring generated directly below in circleRing()
  '__ring__',
];

function ringPoly(cx, cy, ro = 112, ri = 52, seed = 709) {
  const rng = makeRng(seed);
  const outer = [], inner = [], seg = 16;
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const j1 = (rng() - 0.5) * 14, j2 = (rng() - 0.5) * 10;
    outer.push([cx + Math.cos(a) * (ro + j1), cy + Math.sin(a) * (ro + j1)]);
    inner.push([cx + Math.cos(a) * (ri + j2), cy + Math.sin(a) * (ri + j2)]);
  }
  return [outer, inner.reverse()];
}

// Dynamic hand-painted Katakana strokes built from original brush skeletons.
const GLYPH_SPEC = {
  // ド (do) / ト (to)
  to: [
    S([[255, 78, 178], [268, 430, 158], [285, 840, 165], [272, 935, 92]], 'drop', 'flick', 11, 14),
    S([[322, 405, 128], [485, 488, 146], [640, 585, 110], [685, 620, 42]], 'drop', 'flick', 12, 12),
  ],
  do: [
    S([[205, 78, 172], [220, 435, 156], [238, 845, 164], [224, 938, 86]], 'drop', 'flick', 13, 14),
    S([[274, 402, 124], [435, 485, 144], [585, 580, 96]], 'drop', 'flick', 14, 12),
    ...DAK,
  ],
  // ン (n)
  n: [
    S([[145, 160, 134], [295, 275, 152], [385, 390, 92]], 'drop', 'flick', 21, 12),
    S([[138, 805, 152], [375, 685, 142], [635, 465, 128], [860, 170, 52]], 'drop', 'flick', 22, 15),
  ],
  // ! (e — impact exclamation)
  e: [
    S([[420, 55, 224], [365, 315, 162], [305, 600, 62]], 'drop', 'flick', 31, 16),
    S([[225, 780, 148], [268, 875, 168], [218, 930, 122]], 'drop', 'stop', 32, 10),
  ],
  // ー (long vowel brush dash — base shape; slider also uses DASH_RAW for flexible bending!)
  bar: [
    S([[24, 525, 185], [300, 498, 158], [660, 478, 162], [968, 468, 98]], 'drop', 'flick', 41, 18),
  ],
  // カ (ka) / ガ (ga)
  ka: [
    S([[118, 305, 148], [485, 275, 142], [795, 248, 158], [730, 595, 145], [648, 875, 138], [520, 815, 58]], 'drop', 'flick', 51, 14),
    S([[465, 86, 156], [395, 440, 138], [265, 730, 114], [115, 925, 42]], 'drop', 'flick', 52, 13),
  ],
  ga: [
    S([[86, 322, 136], [425, 290, 132], [685, 265, 146], [625, 605, 132], [552, 878, 126], [440, 822, 52]], 'drop', 'flick', 53, 14),
    S([[410, 96, 144], [346, 448, 126], [225, 736, 106], [90, 922, 38]], 'drop', 'flick', 54, 13),
    ...DAK,
  ],
  // チ (chi)
  chi: [
    S([[710, 98, 128], [460, 175, 122], [190, 232, 68]], 'drop', 'flick', 61, 12),
    S([[78, 488, 148], [470, 445, 138], [895, 412, 150]], 'drop', 'stop', 62, 14),
    S([[495, 210, 148], [482, 540, 136], [395, 765, 108], [218, 938, 42]], 'drop', 'flick', 63, 12),
  ],
  // ッ (tu — small emphatic double-consonant tsu)
  tu: [
    S([[128, 195, 112], [202, 345, 126], [248, 465, 70]], 'drop', 'flick', 71, 10),
    S([[392, 135, 112], [452, 288, 122], [486, 412, 66]], 'drop', 'flick', 72, 10),
    S([[835, 195, 136], [715, 495, 128], [525, 745, 102], [250, 910, 38]], 'drop', 'flick', 73, 14),
  ],
  // タ (ta) / ダ (da)
  ta: [
    S([[432, 85, 140], [295, 315, 124], [128, 535, 48]], 'drop', 'flick', 81, 13),
    S([[372, 215, 136], [625, 192, 138], [818, 185, 148], [678, 505, 130], [455, 765, 102], [178, 932, 42]], 'drop', 'flick', 82, 14),
    S([[305, 440, 108], [472, 532, 116], [595, 622, 64]], 'drop', 'flick', 83, 10),
  ],
  da: [
    S([[372, 96, 128], [245, 322, 114], [95, 535, 42]], 'drop', 'flick', 84, 13),
    S([[328, 222, 126], [545, 200, 128], [712, 195, 136], [585, 508, 120], [392, 768, 94], [148, 930, 38]], 'drop', 'flick', 85, 14),
    S([[265, 444, 102], [412, 532, 108], [518, 616, 60]], 'drop', 'flick', 86, 10),
    ...DAK,
  ],
  // ゴ (go) / コ (ko)
  ko: [
    S([[145, 218, 146], [505, 192, 138], [802, 182, 162], [778, 495, 148], [758, 792, 152]], 'drop', 'stop', 91, 14),
    S([[118, 798, 152], [455, 782, 142], [802, 772, 158]], 'drop', 'stop', 92, 13),
  ],
  go: [
    S([[96, 232, 140], [410, 205, 134], [662, 196, 154], [642, 502, 140], [625, 798, 146]], 'drop', 'stop', 93, 14),
    S([[76, 804, 146], [375, 788, 136], [668, 778, 150]], 'drop', 'stop', 94, 13),
    ...DAK,
  ],
  // レ (re — the Japanese check tick!)
  re: [
    S([[225, 120, 156], [220, 520, 142], [218, 845, 162], [495, 675, 132], [765, 420, 92], [905, 235, 38]], 'drop', 'flick', 101, 13),
  ],
  // サ (sa)
  sa: [
    S([[92, 345, 146], [485, 318, 138], [895, 292, 154]], 'drop', 'stop', 111, 13),
    S([[292, 145, 142], [298, 385, 132], [296, 610, 96]], 'drop', 'stop', 112, 11),
    S([[645, 92, 152], [628, 430, 140], [545, 705, 112], [358, 928, 42]], 'drop', 'flick', 113, 13),
  ],
  // シ (shi) / ジ (ji)
  shi: [
    S([[155, 155, 128], [308, 228, 142], [418, 305, 86]], 'drop', 'flick', 121, 11),
    S([[98, 398, 128], [248, 472, 140], [362, 545, 82]], 'drop', 'flick', 122, 11),
    S([[168, 868, 152], [428, 718, 142], [685, 475, 122], [892, 195, 46]], 'drop', 'flick', 123, 14),
  ],
  ji: [
    S([[118, 165, 120], [262, 235, 132], [360, 305, 80]], 'drop', 'flick', 124, 11),
    S([[76, 408, 120], [218, 476, 132], [322, 548, 76]], 'drop', 'flick', 125, 11),
    S([[135, 868, 144], [378, 725, 132], [612, 488, 112], [798, 225, 42]], 'drop', 'flick', 126, 14),
    ...DAK,
  ],
  // ポ (po) / ホ (ho) / ボ (bo)
  ho: [
    S([[105, 325, 144], [485, 300, 136], [875, 285, 150]], 'drop', 'stop', 131, 13),
    S([[495, 88, 154], [492, 495, 142], [486, 895, 142], [420, 825, 62]], 'drop', 'flick', 132, 13),
    S([[265, 485, 122], [182, 650, 114], [105, 795, 58]], 'drop', 'flick', 133, 11),
    S([[710, 485, 122], [795, 650, 114], [875, 798, 58]], 'drop', 'flick', 134, 11),
  ],
  po: [
    S([[76, 338, 134], [425, 315, 126], [765, 298, 140]], 'drop', 'stop', 135, 13),
    S([[428, 102, 144], [424, 502, 132], [418, 892, 132], [362, 828, 56]], 'drop', 'flick', 136, 13),
    S([[218, 498, 112], [148, 655, 104], [78, 798, 52]], 'drop', 'flick', 137, 11),
    S([[638, 498, 112], [712, 655, 104], [785, 798, 52]], 'drop', 'flick', 138, 11),
    ...HANDAK,
  ],
  bo: [
    S([[76, 338, 134], [425, 315, 126], [765, 298, 140]], 'drop', 'stop', 139, 13),
    S([[428, 102, 144], [424, 502, 132], [418, 892, 132], [362, 828, 56]], 'drop', 'flick', 140, 13),
    S([[218, 498, 112], [148, 655, 104], [78, 798, 52]], 'drop', 'flick', 141, 11),
    S([[638, 498, 112], [712, 655, 104], [785, 798, 52]], 'drop', 'flick', 142, 11),
    ...DAK,
  ],
  // ク (ku) / グ (gu)
  ku: [
    S([[432, 90, 146], [285, 308, 128], [118, 515, 48]], 'drop', 'flick', 151, 13),
    S([[355, 210, 138], [615, 188, 140], [820, 182, 152], [680, 505, 130], [450, 775, 102], [195, 932, 42]], 'drop', 'flick', 152, 14),
  ],
  gu: [
    S([[362, 102, 136], [235, 315, 120], [92, 518, 44]], 'drop', 'flick', 153, 13),
    S([[305, 222, 128], [528, 200, 128], [705, 195, 140], [585, 512, 120], [385, 780, 94], [160, 932, 38]], 'drop', 'flick', 154, 14),
    ...DAK,
  ],
  // ル (ru)
  ru: [
    S([[318, 135, 146], [292, 455, 136], [225, 725, 112], [108, 912, 42]], 'drop', 'flick', 161, 12),
    S([[585, 110, 152], [585, 510, 142], [590, 828, 158], [785, 682, 112], [908, 470, 48]], 'drop', 'flick', 162, 13),
  ],
  // ラ (ra)
  ra: [
    S([[225, 165, 138], [485, 148, 136], [735, 140, 144]], 'drop', 'stop', 171, 12),
    S([[118, 405, 142], [495, 378, 138], [825, 365, 156], [685, 625, 130], [490, 808, 100], [285, 928, 42]], 'drop', 'flick', 172, 14),
  ],
  // ス (su) / ズ (zu)
  su: [
    S([[150, 212, 144], [485, 188, 138], [785, 178, 156], [608, 495, 132], [385, 720, 104], [135, 892, 42]], 'drop', 'flick', 181, 14),
    S([[525, 535, 132], [692, 685, 142], [862, 855, 86]], 'drop', 'flick', 182, 12),
  ],
  zu: [
    S([[115, 224, 136], [415, 200, 130], [675, 190, 146], [525, 502, 122], [332, 725, 96], [108, 895, 38]], 'drop', 'flick', 183, 14),
    S([[445, 545, 122], [595, 692, 132], [745, 858, 78]], 'drop', 'flick', 184, 12),
    ...DAK,
  ],
  // ヒ (hi) / ビ (bi) / ピ (pi)
  hi: [
    S([[265, 435, 136], [555, 355, 134], [795, 285, 122]], 'drop', 'flick', 191, 12),
    S([[255, 120, 152], [250, 480, 140], [256, 780, 152], [545, 818, 138], [848, 800, 144]], 'drop', 'stop', 192, 14),
  ],
  bi: [
    S([[218, 448, 126], [472, 368, 124], [685, 302, 112]], 'drop', 'flick', 193, 12),
    S([[210, 132, 140], [206, 485, 130], [212, 782, 140], [472, 820, 128], [735, 802, 132]], 'drop', 'stop', 194, 14),
    ...DAK,
  ],
  pi: [
    S([[218, 448, 126], [472, 368, 124], [685, 302, 112]], 'drop', 'flick', 195, 12),
    S([[210, 132, 140], [206, 485, 130], [212, 782, 140], [472, 820, 128], [735, 802, 132]], 'drop', 'stop', 196, 14),
    ...HANDAK,
  ],
  // ヨ (yo)
  yo: [
    S([[175, 200, 142], [520, 182, 138], [802, 174, 158], [786, 515, 148], [770, 825, 152]], 'drop', 'stop', 201, 13),
    S([[195, 502, 134], [500, 488, 128], [780, 480, 138]], 'drop', 'stop', 202, 11),
    S([[155, 828, 146], [485, 812, 136], [782, 804, 148]], 'drop', 'stop', 203, 13),
  ],
  // ヤ (ya)
  ya: [
    S([[96, 448, 142], [475, 355, 138], [858, 285, 156], [762, 468, 116], [648, 608, 62]], 'drop', 'flick', 211, 13),
    S([[378, 92, 150], [452, 455, 138], [548, 868, 136], [565, 928, 80]], 'drop', 'flick', 212, 13),
  ],
  // ユ (yu)
  yu: [
    S([[202, 238, 142], [505, 218, 136], [748, 210, 156], [708, 520, 140], [670, 805, 142]], 'drop', 'stop', 221, 13),
    S([[86, 822, 148], [485, 805, 140], [895, 795, 152]], 'drop', 'stop', 222, 13),
  ],
  // ハ (ha) / パ (pa) / バ (ba)
  ha: [
    S([[362, 218, 144], [255, 535, 130], [112, 825, 62]], 'drop', 'flick', 231, 12),
    S([[608, 212, 144], [745, 528, 134], [895, 828, 72]], 'drop', 'flick', 232, 12),
  ],
  pa: [
    S([[305, 232, 134], [210, 542, 120], [88, 825, 56]], 'drop', 'flick', 233, 12),
    S([[535, 224, 134], [655, 535, 124], [785, 828, 66]], 'drop', 'flick', 234, 12),
    ...HANDAK,
  ],
  ba: [
    S([[305, 232, 134], [210, 542, 120], [88, 825, 56]], 'drop', 'flick', 235, 12),
    S([[535, 224, 134], [655, 535, 124], [785, 828, 66]], 'drop', 'flick', 236, 12),
    ...DAK,
  ],
  // ヘ (he) / ペ (pe)
  he: [
    S([[90, 535, 136], [248, 395, 148], [358, 302, 168], [585, 488, 142], [908, 755, 82]], 'drop', 'flick', 241, 13),
  ],
  pe: [
    S([[76, 562, 128], [218, 418, 140], [318, 330, 158], [528, 512, 132], [818, 770, 74]], 'drop', 'flick', 242, 13),
    ...HANDAK,
  ],
  // キ (ki)
  ki: [
    S([[155, 315, 138], [480, 272, 134], [798, 228, 146]], 'drop', 'stop', 251, 12),
    S([[98, 592, 144], [485, 542, 138], [892, 485, 152]], 'drop', 'stop', 252, 13),
    S([[415, 88, 152], [512, 475, 140], [625, 888, 128], [642, 938, 74]], 'drop', 'flick', 253, 13),
  ],
  // リ (ri)
  ri: [
    S([[265, 155, 146], [268, 375, 136], [268, 575, 102]], 'drop', 'stop', 261, 11),
    S([[695, 110, 152], [678, 445, 140], [565, 718, 114], [362, 928, 42]], 'drop', 'flick', 262, 13),
  ],
  // ワ (wa)
  wa: [
    S([[185, 185, 144], [190, 355, 134], [192, 510, 108]], 'drop', 'stop', 271, 11),
    S([[185, 200, 142], [520, 180, 138], [822, 174, 158], [692, 518, 134], [525, 765, 106], [312, 928, 42]], 'drop', 'flick', 272, 14),
  ],
  // ソ (so)
  so: [
    S([[195, 155, 128], [285, 310, 136], [342, 445, 74]], 'drop', 'flick', 281, 11),
    S([[805, 165, 150], [675, 488, 138], [488, 738, 108], [238, 912, 42]], 'drop', 'flick', 282, 13),
  ],
  // フ (hu) / ブ (bu)
  hu: [
    S([[155, 222, 146], [510, 196, 142], [822, 190, 160], [658, 535, 134], [462, 770, 104], [218, 922, 42]], 'drop', 'flick', 291, 14),
  ],
  bu: [
    S([[118, 232, 136], [428, 206, 132], [702, 198, 148], [558, 540, 124], [385, 772, 96], [178, 920, 38]], 'drop', 'flick', 292, 14),
    ...DAK,
  ],
  // ロ (ro)
  ro: [
    S([[178, 210, 146], [520, 190, 140], [805, 186, 156], [778, 520, 142], [755, 815, 148]], 'drop', 'stop', 301, 13),
    S([[185, 200, 146], [202, 525, 138], [218, 825, 148]], 'drop', 'stop', 302, 12),
    S([[202, 818, 142], [500, 804, 136], [768, 796, 146]], 'drop', 'stop', 303, 12),
  ],
  // Whisper silence strokes シーーン (ultra-thin hairline strokes!)
  qs: [
    S([[260, 210, 38], [390, 275, 42]], 'taper', 'flick', 401, 5),
    S([[210, 415, 38], [340, 480, 42]], 'taper', 'flick', 402, 5),
    S([[240, 825, 46], [495, 690, 42], [745, 440, 34], [855, 240, 16]], 'drop', 'flick', 403, 6),
  ],
  qu: [
    S([[90, 520, 40], [500, 505, 36], [910, 495, 26]], 'taper', 'flick', 404, 5),
  ],
  qn: [
    S([[240, 220, 38], [370, 325, 42]], 'taper', 'flick', 405, 5),
    S([[225, 795, 46], [495, 660, 40], [790, 315, 20]], 'drop', 'flick', 406, 6),
  ],
  // Bold comic digits 0-9 (for keypad / countdown slams)
  0: [S([[500, 120, 142], [235, 285, 134], [215, 710, 138], [505, 880, 144], [775, 715, 136], [775, 285, 136], [500, 120, 138]], 'drop', 'stop', 500, 10)],
  1: [S([[310, 250, 128], [520, 125, 148], [508, 865, 152]], 'drop', 'stop', 501, 10), S([[285, 872, 136], [728, 865, 138]], 'drop', 'stop', 502, 10)],
  2: [S([[215, 265, 134], [520, 120, 142], [795, 295, 144], [610, 555, 130], [220, 862, 142], [818, 855, 148]], 'drop', 'stop', 503, 11)],
  3: [S([[225, 195, 138], [768, 178, 146], [500, 468, 134], [795, 650, 146], [525, 875, 142], [205, 800, 118]], 'drop', 'stop', 504, 11)],
  4: [S([[628, 880, 148], [620, 135, 146], [190, 610, 138], [848, 595, 142]], 'drop', 'stop', 505, 11)],
  5: [S([[778, 158, 142], [272, 172, 142], [248, 470, 136], [628, 465, 144], [795, 675, 142], [510, 875, 138], [218, 795, 114]], 'drop', 'stop', 506, 11)],
  6: [S([[725, 165, 132], [325, 265, 138], [220, 650, 142], [520, 875, 142], [795, 680, 138], [520, 468, 130], [235, 585, 116]], 'drop', 'stop', 507, 11)],
  7: [S([[185, 192, 144], [810, 168, 156], [540, 520, 136], [385, 880, 132]], 'drop', 'flick', 508, 11)],
  8: [S([[500, 465, 132], [260, 290, 132], [500, 125, 136], [745, 290, 134], [500, 465, 134], [220, 685, 138], [505, 882, 140], [785, 685, 138], [500, 465, 128]], 'drop', 'stop', 509, 10)],
  9: [S([[745, 455, 134], [480, 505, 132], [235, 325, 134], [495, 125, 138], [765, 295, 140], [728, 635, 136], [568, 865, 122], [285, 860, 96]], 'drop', 'flick', 510, 11)],
};

// Compile raw stroke skeleton lists into cached Path2D + bounding boxes.
const PIECE = {};
const GLYPH = {};
const DASH_POLYS = [ribbonPoly([[12, 14, 188], [320, -8, 162], [690, 6, 166], [988, -14, 110]], { head: 'drop', tail: 'flick', rough: 22, seed: 811, steps: 10 })];

function boundsOf(polys) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const poly of polys) {
    for (const [x, y] of poly) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
}

for (const [g, strokes] of Object.entries(GLYPH_SPEC)) {
  const list = [];
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  strokes.forEach((st, idx) => {
    const key = g + '_' + idx;
    let polys;
    if (st === '__ring__') {
      polys = ringPoly(812, 148, 112, 54, 709 + g.charCodeAt(0));
    } else {
      polys = [ribbonPoly(st.p, st)];
    }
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
    if (b.x0 < minX) minX = b.x0;
    if (b.y0 < minY) minY = b.y0;
    if (b.x1 > maxX) maxX = b.x1;
    if (b.y1 > maxY) maxY = b.y1;
    list.push([key, 0, 0]);
  });
  GLYPH[g] = {
    l: list.map(([k]) => [k, -minX, -minY]),
    w: Math.max(1, maxX - minX),
    h: Math.max(1, maxY - minY),
  };
}

// Impact burst dual stars — horizontal stretched razor manga needles + 42-spike jagged eraser hole
function makeStar(spikes, rOuter, rInner, seed, jitter = 0.24, stretchX = 1, stretchY = 1) {
  const rng = makeRng(seed);
  const p = new Path2D();
  for (let i = 0; i < spikes * 2; i++) {
    const a = ((i + (rng() - 0.5) * 0.36) * Math.PI) / spikes;
    const isOut = i % 2 === 0;
    const base = isOut ? rOuter : rInner;
    const r = base * (isOut ? (0.58 + rng() * 0.78) : (0.72 + rng() * 0.54));
    const x = Math.cos(a) * r * stretchX, y = Math.sin(a) * r * stretchY;
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}
PIECE.burstY = { p: makeStar(44, 520, 145, 911, 0.42, 1.32, 0.78) };
PIECE.burstK = { p: makeStar(38, 390, 92, 912, 0.46, 1.24, 0.74) };
const HOLE = makeStar(46, 1.08, 0.52, 913, 0.32, 1.15, 0.85);

// Five comic dust puff silhouettes (white face + crescent ink outline)
for (let i = 0; i < 5; i++) {
  const rng = makeRng(930 + i * 17);
  const face = new Path2D();
  const lobes = 5 + (i % 2);
  const pts = [];
  for (let k = 0; k < lobes * 2; k++) {
    const a = (k / (lobes * 2)) * Math.PI * 2;
    const r = k % 2 === 0 ? 78 + rng() * 34 : 52 + rng() * 14;
    pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.78]);
  }
  face.moveTo(pts[0][0], pts[0][1]);
  for (let k = 0; k < pts.length; k++) {
    const c = pts[(k + 1) % pts.length];
    const m = [(pts[k][0] + c[0]) / 2, (pts[k][1] + c[1]) / 2];
    face.quadraticCurveTo(pts[k][0], pts[k][1], m[0], m[1]);
  }
  face.closePath();
  PIECE['puff' + i] = { p: face, face };
}

// Four jagged debris chip polygons
for (let i = 0; i < 4; i++) {
  const rng = makeRng(960 + i * 19);
  const sides = 4 + (i % 2);
  const poly = [];
  for (let k = 0; k < sides; k++) {
    const a = (k / sides) * Math.PI * 2 + (rng() - 0.5) * 0.4;
    const r = 68 + rng() * 44;
    poly.push([Math.cos(a) * r, Math.sin(a) * r * (0.7 + rng() * 0.4)]);
  }
  const face = polyToPath(poly);
  PIECE['chip' + i] = { p: face, face };
}
`;
