/* Z-Loud #01 \u00b7 Impact Slider (<loud-slider>) \u2014 ShikaUI Vol. 04.
   100% original zero-dependency custom element by codewithevilxd (MIT). */
(() => {
'use strict';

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
  // \u30c9 (do) / \u30c8 (to)
  to: [
    S([[255, 78, 178], [268, 430, 158], [285, 840, 165], [272, 935, 92]], 'drop', 'flick', 11, 14),
    S([[322, 405, 128], [485, 488, 146], [640, 585, 110], [685, 620, 42]], 'drop', 'flick', 12, 12),
  ],
  do: [
    S([[205, 78, 172], [220, 435, 156], [238, 845, 164], [224, 938, 86]], 'drop', 'flick', 13, 14),
    S([[274, 402, 124], [435, 485, 144], [585, 580, 96]], 'drop', 'flick', 14, 12),
    ...DAK,
  ],
  // \u30f3 (n)
  n: [
    S([[145, 160, 134], [295, 275, 152], [385, 390, 92]], 'drop', 'flick', 21, 12),
    S([[138, 805, 152], [375, 685, 142], [635, 465, 128], [860, 170, 52]], 'drop', 'flick', 22, 15),
  ],
  // ! (e \u2014 impact exclamation)
  e: [
    S([[420, 55, 224], [365, 315, 162], [305, 600, 62]], 'drop', 'flick', 31, 16),
    S([[225, 780, 148], [268, 875, 168], [218, 930, 122]], 'drop', 'stop', 32, 10),
  ],
  // \u30fc (long vowel brush dash \u2014 base shape; slider also uses DASH_RAW for flexible bending!)
  bar: [
    S([[24, 525, 185], [300, 498, 158], [660, 478, 162], [968, 468, 98]], 'drop', 'flick', 41, 18),
  ],
  // \u30ab (ka) / \u30ac (ga)
  ka: [
    S([[118, 305, 148], [485, 275, 142], [795, 248, 158], [730, 595, 145], [648, 875, 138], [520, 815, 58]], 'drop', 'flick', 51, 14),
    S([[465, 86, 156], [395, 440, 138], [265, 730, 114], [115, 925, 42]], 'drop', 'flick', 52, 13),
  ],
  ga: [
    S([[86, 322, 136], [425, 290, 132], [685, 265, 146], [625, 605, 132], [552, 878, 126], [440, 822, 52]], 'drop', 'flick', 53, 14),
    S([[410, 96, 144], [346, 448, 126], [225, 736, 106], [90, 922, 38]], 'drop', 'flick', 54, 13),
    ...DAK,
  ],
  // \u30c1 (chi)
  chi: [
    S([[710, 98, 128], [460, 175, 122], [190, 232, 68]], 'drop', 'flick', 61, 12),
    S([[78, 488, 148], [470, 445, 138], [895, 412, 150]], 'drop', 'stop', 62, 14),
    S([[495, 210, 148], [482, 540, 136], [395, 765, 108], [218, 938, 42]], 'drop', 'flick', 63, 12),
  ],
  // \u30c3 (tu \u2014 small emphatic double-consonant tsu)
  tu: [
    S([[128, 195, 112], [202, 345, 126], [248, 465, 70]], 'drop', 'flick', 71, 10),
    S([[392, 135, 112], [452, 288, 122], [486, 412, 66]], 'drop', 'flick', 72, 10),
    S([[835, 195, 136], [715, 495, 128], [525, 745, 102], [250, 910, 38]], 'drop', 'flick', 73, 14),
  ],
  // \u30bf (ta) / \u30c0 (da)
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
  // \u30b4 (go) / \u30b3 (ko)
  ko: [
    S([[145, 218, 146], [505, 192, 138], [802, 182, 162], [778, 495, 148], [758, 792, 152]], 'drop', 'stop', 91, 14),
    S([[118, 798, 152], [455, 782, 142], [802, 772, 158]], 'drop', 'stop', 92, 13),
  ],
  go: [
    S([[96, 232, 140], [410, 205, 134], [662, 196, 154], [642, 502, 140], [625, 798, 146]], 'drop', 'stop', 93, 14),
    S([[76, 804, 146], [375, 788, 136], [668, 778, 150]], 'drop', 'stop', 94, 13),
    ...DAK,
  ],
  // \u30ec (re \u2014 the Japanese check tick!)
  re: [
    S([[225, 120, 156], [220, 520, 142], [218, 845, 162], [495, 675, 132], [765, 420, 92], [905, 235, 38]], 'drop', 'flick', 101, 13),
  ],
  // \u30b5 (sa)
  sa: [
    S([[92, 345, 146], [485, 318, 138], [895, 292, 154]], 'drop', 'stop', 111, 13),
    S([[292, 145, 142], [298, 385, 132], [296, 610, 96]], 'drop', 'stop', 112, 11),
    S([[645, 92, 152], [628, 430, 140], [545, 705, 112], [358, 928, 42]], 'drop', 'flick', 113, 13),
  ],
  // \u30b7 (shi) / \u30b8 (ji)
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
  // \u30dd (po) / \u30db (ho) / \u30dc (bo)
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
  // \u30af (ku) / \u30b0 (gu)
  ku: [
    S([[432, 90, 146], [285, 308, 128], [118, 515, 48]], 'drop', 'flick', 151, 13),
    S([[355, 210, 138], [615, 188, 140], [820, 182, 152], [680, 505, 130], [450, 775, 102], [195, 932, 42]], 'drop', 'flick', 152, 14),
  ],
  gu: [
    S([[362, 102, 136], [235, 315, 120], [92, 518, 44]], 'drop', 'flick', 153, 13),
    S([[305, 222, 128], [528, 200, 128], [705, 195, 140], [585, 512, 120], [385, 780, 94], [160, 932, 38]], 'drop', 'flick', 154, 14),
    ...DAK,
  ],
  // \u30eb (ru)
  ru: [
    S([[318, 135, 146], [292, 455, 136], [225, 725, 112], [108, 912, 42]], 'drop', 'flick', 161, 12),
    S([[585, 110, 152], [585, 510, 142], [590, 828, 158], [785, 682, 112], [908, 470, 48]], 'drop', 'flick', 162, 13),
  ],
  // \u30e9 (ra)
  ra: [
    S([[225, 165, 138], [485, 148, 136], [735, 140, 144]], 'drop', 'stop', 171, 12),
    S([[118, 405, 142], [495, 378, 138], [825, 365, 156], [685, 625, 130], [490, 808, 100], [285, 928, 42]], 'drop', 'flick', 172, 14),
  ],
  // \u30b9 (su) / \u30ba (zu)
  su: [
    S([[150, 212, 144], [485, 188, 138], [785, 178, 156], [608, 495, 132], [385, 720, 104], [135, 892, 42]], 'drop', 'flick', 181, 14),
    S([[525, 535, 132], [692, 685, 142], [862, 855, 86]], 'drop', 'flick', 182, 12),
  ],
  zu: [
    S([[115, 224, 136], [415, 200, 130], [675, 190, 146], [525, 502, 122], [332, 725, 96], [108, 895, 38]], 'drop', 'flick', 183, 14),
    S([[445, 545, 122], [595, 692, 132], [745, 858, 78]], 'drop', 'flick', 184, 12),
    ...DAK,
  ],
  // \u30d2 (hi) / \u30d3 (bi) / \u30d4 (pi)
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
  // \u30e8 (yo)
  yo: [
    S([[175, 200, 142], [520, 182, 138], [802, 174, 158], [786, 515, 148], [770, 825, 152]], 'drop', 'stop', 201, 13),
    S([[195, 502, 134], [500, 488, 128], [780, 480, 138]], 'drop', 'stop', 202, 11),
    S([[155, 828, 146], [485, 812, 136], [782, 804, 148]], 'drop', 'stop', 203, 13),
  ],
  // \u30e4 (ya)
  ya: [
    S([[96, 448, 142], [475, 355, 138], [858, 285, 156], [762, 468, 116], [648, 608, 62]], 'drop', 'flick', 211, 13),
    S([[378, 92, 150], [452, 455, 138], [548, 868, 136], [565, 928, 80]], 'drop', 'flick', 212, 13),
  ],
  // \u30e6 (yu)
  yu: [
    S([[202, 238, 142], [505, 218, 136], [748, 210, 156], [708, 520, 140], [670, 805, 142]], 'drop', 'stop', 221, 13),
    S([[86, 822, 148], [485, 805, 140], [895, 795, 152]], 'drop', 'stop', 222, 13),
  ],
  // \u30cf (ha) / \u30d1 (pa) / \u30d0 (ba)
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
  // \u30d8 (he) / \u30da (pe)
  he: [
    S([[90, 535, 136], [248, 395, 148], [358, 302, 168], [585, 488, 142], [908, 755, 82]], 'drop', 'flick', 241, 13),
  ],
  pe: [
    S([[76, 562, 128], [218, 418, 140], [318, 330, 158], [528, 512, 132], [818, 770, 74]], 'drop', 'flick', 242, 13),
    ...HANDAK,
  ],
  // \u30ad (ki)
  ki: [
    S([[155, 315, 138], [480, 272, 134], [798, 228, 146]], 'drop', 'stop', 251, 12),
    S([[98, 592, 144], [485, 542, 138], [892, 485, 152]], 'drop', 'stop', 252, 13),
    S([[415, 88, 152], [512, 475, 140], [625, 888, 128], [642, 938, 74]], 'drop', 'flick', 253, 13),
  ],
  // \u30ea (ri)
  ri: [
    S([[265, 155, 146], [268, 375, 136], [268, 575, 102]], 'drop', 'stop', 261, 11),
    S([[695, 110, 152], [678, 445, 140], [565, 718, 114], [362, 928, 42]], 'drop', 'flick', 262, 13),
  ],
  // \u30ef (wa)
  wa: [
    S([[185, 185, 144], [190, 355, 134], [192, 510, 108]], 'drop', 'stop', 271, 11),
    S([[185, 200, 142], [520, 180, 138], [822, 174, 158], [692, 518, 134], [525, 765, 106], [312, 928, 42]], 'drop', 'flick', 272, 14),
  ],
  // \u30bd (so)
  so: [
    S([[195, 155, 128], [285, 310, 136], [342, 445, 74]], 'drop', 'flick', 281, 11),
    S([[805, 165, 150], [675, 488, 138], [488, 738, 108], [238, 912, 42]], 'drop', 'flick', 282, 13),
  ],
  // \u30d5 (hu) / \u30d6 (bu)
  hu: [
    S([[155, 222, 146], [510, 196, 142], [822, 190, 160], [658, 535, 134], [462, 770, 104], [218, 922, 42]], 'drop', 'flick', 291, 14),
  ],
  bu: [
    S([[118, 232, 136], [428, 206, 132], [702, 198, 148], [558, 540, 124], [385, 772, 96], [178, 920, 38]], 'drop', 'flick', 292, 14),
    ...DAK,
  ],
  // \u30ed (ro)
  ro: [
    S([[178, 210, 146], [520, 190, 140], [805, 186, 156], [778, 520, 142], [755, 815, 148]], 'drop', 'stop', 301, 13),
    S([[185, 200, 146], [202, 525, 138], [218, 825, 148]], 'drop', 'stop', 302, 12),
    S([[202, 818, 142], [500, 804, 136], [768, 796, 146]], 'drop', 'stop', 303, 12),
  ],
  // Whisper silence strokes \u30b7\u30fc\u30fc\u30f3 (ultra-thin hairline strokes!)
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

// Impact burst dual stars \u2014 horizontal stretched razor manga needles + 42-spike jagged eraser hole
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

const ZLoud = (window.ZLoud ||= {
  accent: '#FFD900',
  vol: 0.78,
  scale: 1,
  muted: false,
  live: new Set(),
  raf: 0,
  last: 0,
  clock: 0,
});
// Loudness curve: 0 -> quietest, 0.7 -> 1.0x reference feel, 1.0 -> boosted
const LV = (at0, at1) => {
  const v = ZLoud.vol;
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
  window.addEventListener(ev, () => { if (!ZLoud.muted) ensureAudio(); }, true);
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
  if (ZLoud.muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const v = clamp(vol * LV(0, 1.35), 0, 1.6) * 0.52;
  if (v < 0.004) return;
  const p = clamp(pitch, 0.45, 2.2);
  switch (name) {
    case 'don':
    case 'slam':
      // Tight comic taiko punch: sub body + wood skin slap + transient crack
      voice(ctx, 'sine', 195 * p, 44 * p, 0.21, v * 1.1);
      voice(ctx, 'triangle', 340 * p, 92 * p, 0.09, v * 0.58);
      foley(ctx, 1800 * p, 320 * p, 1.1, 0.045, v * 0.5, 0, 'bandpass', 0.001);
      foley(ctx, 260 * p, 110 * p, 0.8, 0.12, v * 0.36, 0, 'lowpass', 0.002);
      break;
    case 'boom':
      // Heavy manga explosion: low sub drop + crackling mid crunch + tail rumble
      voice(ctx, 'sine', 142 * p, 26 * p, 0.52, v * 1.25);
      voice(ctx, 'sawtooth', 98 * p, 28 * p, 0.34, v * 0.38);
      foley(ctx, 1600 * p, 140 * p, 0.75, 0.11, v * 0.75, 0, 'lowpass', 0.001);
      foley(ctx, 380 * p, 85 * p, 0.9, 0.48, v * 0.85, 0.01, 'lowpass', 0.006);
      break;
    case 'thud':
      // Solid heavy object landing on paper tray
      voice(ctx, 'sine', 155 * p, 46 * p, 0.19, v * 1.08);
      voice(ctx, 'triangle', 220 * p, 68 * p, 0.12, v * 0.5);
      foley(ctx, 560 * p, 140 * p, 1.0, 0.09, v * 0.58, 0, 'lowpass', 0.001);
      break;
    case 'pop':
    case 'poko':
      // Hollow buoyant rubber pop
      voice(ctx, 'sine', 290 * p, 780 * p, 0.075, v * 0.82, 0, 0.002);
      voice(ctx, 'triangle', 520 * p, 260 * p, 0.055, v * 0.32, 0.02);
      break;
    case 'snap':
      // Sharp wood/card cracking snap
      foley(ctx, 3200 * p, 900 * p, 1.4, 0.048, v * 1.05, 0, 'highpass', 0.001);
      voice(ctx, 'square', 1100 * p, 280 * p, 0.036, v * 0.42);
      voice(ctx, 'sine', 240 * p, 68 * p, 0.08, v * 0.55);
      break;
    case 'click':
    case 'switch':
      // Crisp mechanical toggle clack
      foley(ctx, 2600 * p, 1200 * p, 2.8, 0.026, v * 0.72, 0, 'bandpass', 0.001);
      voice(ctx, 'triangle', 680 * p, 210 * p, 0.042, v * 0.65);
      voice(ctx, 'sine', 180 * p, 95 * p, 0.036, v * 0.38, 0.012);
      break;
    case 'tick':
    case 'key':
      // Mechanical typewriter key click
      foley(ctx, 3400 * p, 1800 * p, 3.2, 0.022, v * 0.48, 0, 'bandpass', 0.001);
      voice(ctx, 'sine', 860 * p, 390 * p, 0.032, v * 0.46);
      break;
    case 'whoosh':
    case 'swish':
      // Fast directional air whip
      foley(ctx, 340 * p, 1950 * p, 1.5, 0.14, v * 0.72, 0, 'bandpass', 0.018);
      foley(ctx, 1850 * p, 280 * p, 1.2, 0.18, v * 0.52, 0.06, 'bandpass', 0.012);
      voice(ctx, 'sine', 260 * p, 560 * p, 0.11, v * 0.16);
      break;
    case 'paka':
      // Hinged lid flip open
      voice(ctx, 'triangle', 280 * p, 680 * p, 0.085, v * 0.64);
      foley(ctx, 1400 * p, 2600 * p, 2.1, 0.06, v * 0.45, 0.01);
      break;
    case 'heart':
      // Organic double-lub chest thump
      voice(ctx, 'sine', 112 * p, 42 * p, 0.14, v * 1.15, 0, 0.008);
      voice(ctx, 'triangle', 160 * p, 58 * p, 0.09, v * 0.48, 0, 0.008);
      foley(ctx, 190 * p, 80 * p, 1.2, 0.08, v * 0.4, 0, 'lowpass', 0.006);
      break;
    case 'spark':
    case 'kira':
    case 'chime':
      // Crisp crystalline anime sparkle triad
      [659.25, 880, 1174.66, 1567.98].forEach((hz, i) => {
        voice(ctx, 'sine', hz * p, hz * p * 1.006, 0.28, v * 0.32, i * 0.036, 0.003);
        voice(ctx, 'triangle', hz * 2 * p, hz * 2 * p, 0.14, v * 0.1, i * 0.036, 0.002);
      });
      break;
    case 'pinpon':
    case 'unlock':
    case 'jan':
      // Bright station/lock chime fanfare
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
      // Bright metallic desk bell with inharmonic partials
      [1180, 2362, 3510, 4880].forEach((hz, i) => {
        voice(ctx, 'sine', hz * p, hz * p * 0.996, 0.48 - i * 0.08, v * (0.44 - i * 0.09), 0, 0.001);
      });
      break;
    case 'ring':
      // Rapid brass alarm clapper bursts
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
      // Heavy iron gate locking slam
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
      // Light falling wood/letter pluck
      voice(ctx, 'sine', 310 * p, 96 * p, 0.11, v * 0.62);
      foley(ctx, 900 * p, 260 * p, 1.5, 0.04, v * 0.28);
      break;
    case 'knock':
      voice(ctx, 'triangle', 210 * p, 92 * p, 0.065, v * 0.72);
      foley(ctx, 1100 * p, 400 * p, 2.0, 0.03, v * 0.35);
      voice(ctx, 'triangle', 228 * p, 98 * p, 0.06, v * 0.58, 0.1);
      break;
    case 'boing':
      // Elastic rubber twang with decaying FM wobble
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

// Continuous filtered noise/rumble bed for progress & heavy slide dragging
function hum(kind, gainVal, rate = 1) {
  if (ZLoud.muted) gainVal = 0;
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

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 High-Frequency 1D Elastic Rope Wave Rail (Catmull-Rom interpolation) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
class Rope {
  constructor(x0 = 0, x1 = 240, n = 40, stiff = 2600, damp = 17, speed = 2200) {
    // Support legacy (len, n) signature gracefully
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

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 Comic Geometry, Halftone Dots & Unified 3-Pass Brush Lettering \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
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
    g.fillStyle = g.strokeStyle = shadowCol || ZLoud.accent;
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

function dots(g, x0, y0, x1, y1, how, S = 5.2, R0 = 2.5, col = '#b8b2ab') {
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

// Tapered quadratic comic speed-line lens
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

// Jagged ink spikes ahead of a moving wipe front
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

// Unified 3-pass rendering across EVERY letter simultaneously:
// Pass 0: second ink hard shadow -> Pass 1: shared crisp white halo -> Pass 2: sumi black ink
function letters(g, list, off = 5.5) {
  for (const pass of [0, 1, 2]) {
    for (const l of list) {
      const e = (l.e ?? 1) * clamp(l.s * 10.5, 0.36, 1) * (pass ? 1 : (l.y ?? 1));
      if (pass < 2 && e < 0.03) continue;
      const P = PIECE[l.k];
      if (!P) continue;
      g.save();
      if (!pass) g.translate(off * e, off * 0.9 * e);
      l.m(g);
      g.lineJoin = 'round';
      g.lineCap = 'round';
      if (pass < 2) {
        g.fillStyle = g.strokeStyle = pass ? PAPER : ZLoud.accent;
        g.lineWidth = ((pass ? 6.8 : 5.2) * e) / Math.max(0.01, l.s);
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
function row(gs, h, gap = -0.04) {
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

// Ultra-thin whisper silence \u30b7\u30fc\u30fc\u30f3 drawn left to right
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

// Katakana string -> original brush glyph array (so all 50 custom controls ALSO paint real brush strokes!)
const CHAR_MAP = {
  '\u30c9': 'do', '\u30c8': 'to', '\u30f3': 'n', '!': 'e', '\uff01': 'e', '\u30fc': 'bar',
  '\u30ab': 'ka', '\u30ac': 'ga', '\u30c1': 'chi', '\u30c3': 'tu', '\u30c4': 'tu', '\u30bf': 'ta', '\u30c0': 'da',
  '\u30b4': 'go', '\u30b3': 'ko', '\u30ec': 're', '\u30b5': 'sa', '\u30b7': 'shi', '\u30b8': 'ji',
  '\u30dd': 'po', '\u30db': 'ho', '\u30dc': 'bo', '\u30da': 'pe', '\u30d8': 'he', '\u30d1': 'pa', '\u30cf': 'ha', '\u30d0': 'ba',
  '\u30af': 'ku', '\u30b0': 'gu', '\u30eb': 'ru', '\u30e9': 'ra', '\u30b9': 'su', '\u30ba': 'zu',
  '\u30d2': 'hi', '\u30d3': 'bi', '\u30d4': 'pi', '\u30e8': 'yo', '\u30e4': 'ya', '\u30e6': 'yu',
  '\u30ad': 'ki', '\u30ea': 'ri', '\u30ef': 'wa', '\u30bd': 'so', '\u30d5': 'hu', '\u30d6': 'bu', '\u30ed': 'ro',
  '0': '0', '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
};
function textToGlyphs(text) {
  const out = [];
  for (const ch of String(text || '')) {
    const mapped = CHAR_MAP[ch];
    if (mapped && GLYPH[mapped]) out.push(mapped === 'tu' ? ['tu', 0.8] : mapped === 'yu' ? ['yu', 0.78] : mapped);
  }
  return out;
}

function drawMangaWord(g, text, x, y, size = 40, rot = -0.06, scale = 1, alpha = 1) {
  if (!text || alpha < 0.02 || scale < 0.05) return;
  const gs = textToGlyphs(text);
  const h = size * 1.48 * scale * ZLoud.scale;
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
    letters(g, list, Math.max(3.5, h * 0.075));
  } else {
    g.translate(x, y);
    g.rotate(rot);
    g.transform(1, 0, -0.18, 1, 0, 0);
    g.font = '900 ' + (size * scale * ZLoud.scale).toFixed(1) + 'px ' + FONT;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.fillStyle = g.strokeStyle = ZLoud.accent;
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

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 Reusable Manga Marks \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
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
    g.fillStyle = ZLoud.accent; g.fill();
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
    g.strokeStyle = INK; g.lineWidth = 2.4 / s; g.stroke(P.p);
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
    const z = (k < 0.16 ? lerp(1.7, 0.94, easeOut(k / 0.16)) : 1) * (1 - easeIn(clamp((k - 0.62) / 0.38)));
    if (z < 0.03) return;
    const r = row(q.g, q.h, q.gap ?? -0.04);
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

// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 Shared Animation Clock \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
function scheduleLoop() {
  if (ZLoud.raf || !ZLoud.live.size) return;
  ZLoud.last = performance.now();
  const tick = (now) => {
    ZLoud.raf = 0;
    const dt = Math.min(0.034, Math.max(0.001, (now - ZLoud.last) / 1000));
    ZLoud.last = now;
    ZLoud.clock += dt;
    for (const el of [...ZLoud.live]) {
      try {
        if (!el._tick(dt)) ZLoud.live.delete(el);
      } catch (err) {
        ZLoud.live.delete(el);
        console.error('Z-Loud frame error:', el.tagName, err);
      }
    }
    if (ZLoud.live.size) ZLoud.raf = requestAnimationFrame(tick);
  };
  ZLoud.raf = requestAnimationFrame(tick);
}

function wake(el) {
  if (el) {
    ZLoud.live.add(el);
    scheduleLoop();
  }
}

const BASE_CSS = ':host{display:inline-block;position:relative;isolation:isolate;max-width:100%;color:' + INK + ';font:700 16px/1.2 ' + FONT + ';-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}' +
  ':host([hidden]){display:none}' +
  ':host([disabled]){opacity:.45;pointer-events:none}' +
  '*{box-sizing:border-box}' +
  'canvas.zl-cv{position:absolute;pointer-events:none;z-index:0}' +
  'button,input,textarea{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;outline:none}' +
  'button{cursor:pointer;touch-action:manipulation}' +
  'button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid ' + INK + ';outline-offset:4px;border-radius:10px}' +
  '.t,.zl-lbl{position:relative;z-index:1;font-weight:900;letter-spacing:-.01em;paint-order:stroke;-webkit-text-stroke:6px var(--loud-page,' + CREAM + ')}';

class CanvasStage extends HTMLElement {
  bleed = [220, 260, 220, 180];
  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open', delegatesFocus: true });
  }
  connectedCallback() {
    if (this.cv) { this._join(); return; }
    this.root.innerHTML = '<style>' + BASE_CSS + (this.constructor.css || '') + '</style><canvas class="zl-cv" aria-hidden="true"></canvas>' + this.html();
    this.cv = this.$('canvas.zl-cv');
    this.g = this.cv.getContext('2d');
    this.bv = document.createElement('canvas');
    this.b = this.bv.getContext('2d');
    this.springs = [];
    this.st = [];
    this.fx = [];
    this.deb = [];
    this.chipsArr = [];
    this.words = [];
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
    ZLoud.live.delete(this);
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
      window.dispatchEvent(new CustomEvent('loud-event', { detail: { tag: this.tagName.toLowerCase(), event: name, data: detail } }));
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
    if (this._cw === cw && this._ch === ch && this.dpr === dpr) {
      this.sized();
      return;
    }
    this._cw = cw; this._ch = ch; this.dpr = dpr;
    for (const c of [this.cv, this.bv]) {
      c.width = Math.round(cw * dpr);
      c.height = Math.round(ch * dpr);
    }
    Object.assign(this.cv.style, { left: -bl + 'px', top: -bt + 'px', width: cw + 'px', height: ch + 'px' });
    this.sized();
  }

  // Standing letters that fly in stretched, squash on impact, dent the elastic edge & tremble
  stand(gKey, x, base, h, o = {}) {
    const s = {
      g: gKey, x, base, s: h / 1000,
      t: -(o.delay || 0) - (o.dur || 0.075),
      dur: o.dur || 0.075,
      from: o.from || [0, -195],
      land: o.land,
      big: new Spring(1, 420, o.d || 19),
      sq: new Spring(1, 620, 17),
      e: 1, y: o.y, down: false, bend: o.bend, after: o.after,
      jit: rnd(0, 9), tilt: o.tilt || 0, size: o.size || 1, kick: o.kick ?? 0.62,
      ...o.is,
    };
    this.st.push(s);
    wake(this);
    return s;
  }
  strokes(s) {
    const G = GLYPH[s.g];
    if (!G) return [];
    const k = clamp(1 + s.t / s.dur), far = 1 - k * k;
    const side = Math.abs(s.from[0]) > Math.abs(s.from[1]);
    const sy = s.down ? s.sq.x : side ? 0.8 : lerp(1.72, 1.32, k);
    const sx = s.down ? 1 + (1 - s.sq.x) * 0.55 : side ? lerp(1.72, 1.25, k) : 0.72;
    const z = s.big.x, tr = (this.tremble || 0) * LV(0, 1.7), t = ZLoud.clock;
    const j = (p, a) => (Math.sin(t * 61 + p * 5.1) * 0.6 + Math.sin(t * 103 + p * 2.3) * 0.4) * tr * a;
    return G.l.map(([k2, dx, dy], i) => ({
      k: k2, s: s.s * z, e: s.e, y: s.y,
      m: (c) => {
        c.translate(s.x + s.from[0] * far + j(s.jit + i, 1.5), s.base + s.from[1] * far + (s.bend ? s.bend(s.x) : 0) + j(s.jit + i + 7, 1.5));
        c.rotate(s.tilt);
        c.scale(sx * z, sy * z);
        c.translate((-G.w * s.s) / 2, -G.h * s.s);
        c.scale(s.s, s.s);
        c.translate(dx, dy);
      },
    }));
  }
  throw(s, vx, vy, w, o = {}) {
    this.st = this.st.filter((q) => q !== s);
    if (reduced() || s.t < -s.dur * 0.6) return;
    const G = GLYPH[s.g];
    if (!G) return;
    const z = s.big ? s.big.x : 1;
    G.l.forEach(([k, dx, dy], i) => {
      const P = PIECE[k];
      this.deb.push({
        piece: k,
        x: s.x - (G.w * s.s * z) / 2 + (dx + P.cx) * s.s * z,
        y: s.base + (s.bend ? s.bend(s.x) : 0) - G.h * s.s * z + (dy + P.cy) * s.s * z,
        vx: vx + i * 26 - 13 * (G.l.length - 1),
        vy: vy - i * 46,
        r: s.tilt || 0, w: w + (i ? rnd(-3, 3) : 0),
        s: s.s * z, t: 0, life: 0.82, ...o,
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
          for (const q of [-0.3, 0, 0.3]) {
            lens(g, p.x + q * P.w * p.s * 0.8, p.y - L * 0.62 - 12, p.x + q * P.w * p.s * 0.8, p.y - L * 0.62 - 12 - p.vy * 0.08 * (1 - Math.abs(q)) * clamp(L / 60, 0.4, 1), 2.3);
          }
        }
        letters(g, [{ k: p.piece, s: p.s * z, e: p.e, m: (c) => { c.translate(p.x, p.y); c.rotate(p.r); c.scale(p.s * z, p.s * z); c.translate(-P.cx, -P.cy); } }]);
      } else if (p.chip !== undefined) {
        const P = PIECE['chip' + (p.chip % 4)], s = (p.s / 200) * z;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(s, s);
        g.lineWidth = 6 / s; g.strokeStyle = PAPER; g.stroke(P.face);
        g.fillStyle = ZLoud.accent; g.fill(P.face);
        g.lineWidth = 2.4 / s; g.strokeStyle = INK; g.stroke(P.p);
        g.restore();
      }
    }
  }
  mark(k, o) {
    if (!reduced()) {
      this.fx.push({ k, t: 0, life: 0.36, ...o });
      wake(this);
    }
  }
  marks(...ks) {
    for (const q of this.fx) if (ks.includes(q.k) && q.t > 0 && MARK[q.k]) MARK[q.k](this.g, q, q.t / q.life);
  }
  popWord(text, x, y, size = 38, opts = {}) {
    if (reduced()) return;
    const gs = textToGlyphs(text);
    if (gs.length) {
      this.mark('word', { g: gs, x, y: y + size * 0.5, h: size * 1.48 * ZLoud.scale, vx: opts.vx ?? rnd(-24, 24), rot: opts.rot ?? rnd(-0.1, 0.1), life: opts.life ?? 0.58 });
    } else {
      this.words.push({ text, x, y, size, vx: opts.vx ?? rnd(-24, 24), vy: opts.vy ?? -75, rot: opts.rot ?? rnd(-0.12, 0.12), t: 0, life: opts.life ?? 0.58 });
      wake(this);
    }
  }
  // 2-stage inverted impact-frame burst + hit-stop freeze, eaten by 42-spike jagged HOLE mask
  burst(x, y, size = 0.65, hold = 0.068) {
    if (reduced()) return false;
    const norm = size > 4 ? size / 145 : size;
    const ok = ZLoud.clock - this.lastBurst > 1.0 && LV(0, 1) > 0.3;
    const S = clamp(norm, 0.25, 1.35) * LV(0.55, 1.2);
    if (!ok) { this.stop = 0.025; return false; }
    this.lastBurst = ZLoud.clock;
    this.stop = hold;
    this.shake = Math.min(1.6, this.shake + LV(0, 1.4));
    this.fx.push({ k: 'burst', t: 0, life: 0.58, x, y, S });
    wake(this);
    return true;
  }
  star(x, y, s = 18) { this.mark('star', { x, y, s: s * ZLoud.scale, life: 0.44 }); }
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
    n = Math.max(1, Math.round(n * LV(0, 1.45)));
    size *= LV(0.6, 1.2);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * rnd(0.12, 0.92), v = rnd(310, 610) * power;
      this.deb.push({
        chip: i % 4, x: x + rnd(-8, 8), y: y + rnd(-8, 4),
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: rnd(0, TAU), w: rnd(-9, 9),
        s: rnd(12, 26) * size * lerp(0.7, 1, clamp(power)),
        t: 0, life: rnd(0.72, 1.02),
      });
    }
    wake(this);
  }
  _burst(q) {
    const b = this.b, g = this.g, d = this.dpr, S = q.S;
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, this.bv.width, this.bv.height);
    b.setTransform(d, 0, 0, d, (this.bl + q.x) * d, (this.bt + this.oy + q.y) * d);
    const first = q.t < 0.05;
    const k = clamp((q.t - 0.16) / (q.life - 0.16));
    const z = S * (first ? 0.84 : lerp(1, 1.15, easeOut(clamp((q.t - 0.05) / 0.36))));
    b.save();
    b.scale(z, first ? -z : z);
    b.fillStyle = first ? INK : ZLoud.accent; b.fill(PIECE.burstY.p);
    b.fillStyle = first ? ZLoud.accent : INK; b.fill(PIECE.burstK.p);
    b.restore();
    if (k > 0) {
      const h = lerp(6, S * 840, k ** 1.55);
      b.globalCompositeOperation = 'destination-out';
      b.save(); b.rotate(0.12); b.translate(-h * 0.18, 0); b.scale(h, h * 0.52); b.fill(HOLE); b.restore();
      b.globalCompositeOperation = 'source-over';
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.bv, 0, 0); g.restore();
  }
  _tick(dt) {
    const real = dt;
    if (this.stop > 0) { this.stop -= dt; dt = 0; }
    for (const s of this.springs) s.step(dt);
    for (const s of [...this.st]) {
      const was = s.t;
      s.t += dt;
      if (!s.down && s.t >= 0) {
        s.down = true;
        s.sq.x = reduced() ? 1 : s.kick;
        if (s.size !== 1 && !reduced()) s.big.x = s.size;
        s.land?.(s);
      }
      if (s.down) { s.sq.step(dt); s.big.step(dt); s.after?.(s, dt, was); }
    }
    const busy = this.step(dt, real);
    this.shake *= Math.exp(-real * 7.8);
    if (this.shake < 0.01) this.shake = 0;
    for (const f of this.fx) f.t += f.k === 'burst' ? real : dt;
    this.fx = this.fx.filter((f) => f.t < f.life);
    for (const p of this.deb) {
      p.t += dt;
      p.vy += (p.g ?? (p.piece ? 2300 : 1250)) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt;
    }
    this.deb = this.deb.filter((p) => p.t < p.life);
    for (const w of this.words) { w.t += dt; w.x += w.vx * dt; w.y += w.vy * dt; w.vy += 120 * dt; }
    this.words = this.words.filter((w) => w.t < w.life);
    this._render();
    return !!(busy || this.fx.length || this.deb.length || this.words.length || this.shake > 0 ||
      this.st.some((s) => !s.down || !s.sq.still || !s.big.still) || this.springs.some((s) => !s.still));
  }
  _render() {
    const g = this.g;
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.cv.width, this.cv.height);
    const sh = this.shake * 7;
    const sx = sh ? Math.sin(ZLoud.clock * 91) * sh : 0;
    const sy = sh ? Math.cos(ZLoud.clock * 77) * sh : 0;
    g.setTransform(this.dpr, 0, 0, this.dpr, (this.bl + sx) * this.dpr, (this.bt + this.oy + sy) * this.dpr);
    g.lineCap = g.lineJoin = 'round';
    this.boom = null;
    for (const q of this.fx) if (q.k === 'burst') { this.boom = q; this._burst(q); }
    this.marks('tone');
    this.paint(g);
    // Draw any leftover generic marks/debris for controls that do not invoke loose()/marks() explicitly
    if (!this._manualFx) {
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


class LoudSlider extends CanvasStage {
  static observedAttributes = ['value', 'label', 'min', 'max', 'step'];
  static css = ':host{width:320px}label{position:relative;z-index:1;display:flex;gap:.5em;margin:0 2px 6px;width:max-content;font-weight:900;paint-order:stroke;-webkit-text-stroke:6px var(--loud-page,#FEF9F5)}output{font-weight:600;font-variant-numeric:tabular-nums;color:#6d6862}.hit{position:relative;z-index:1;height:44px;touch-action:pan-y;cursor:grab}.hit:active{cursor:grabbing}input{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}';
  bleed = [220, 290, 260, 210];
  origin() { return this.hit ? this.hit.offsetTop + 22 : 44; }
  html() {
    return '<label for="r"><span>' + this.safe('label','Volume') + '</span><output for="r"></output></label><div class="hit"><input id="r" type="range" min="' + this.safe('min','0') + '" max="' + this.safe('max','100') + '" step="' + this.safe('step','1') + '" value="' + this.safe('value','40') + '"></div>';
  }
  setup() {
    this._manualFx = true;
    this.lab = this.$('label'); this.outp = this.$('output'); this.inp = this.$('input'); this.hit = this.$('.hit');
    this.pos = this.spring(this._k(), 900, 44);
    this.wordH = this.spring(this._H(), 260, 20);
    this.sq = this.spring(1, 620, 17);
    this.punch = this.spring(0, 520, 15);
    this.hop = this.spring(0, 420, 20);
    this.thick = this.spring(19, 420, 15);
    this.smear = this.spring(0, 700, 36);
    this.rope = new Rope(-18, 340, 42);
    this.vel = 0; this.held = false; this.word = null; this.tail = null; this.quiet = null;
    this.lastStep = Math.floor(this._k() * 10); this.lastTick = 0; this.keyT = 0; this.moved = false;
    this._show();
    const at = (e) => { const r = this.hit.getBoundingClientRect(); return (e.clientX - r.left - 14) / Math.max(1, r.width - 28); };
    let id = null, off = 0, from = 0;
    this.hit.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      ensureAudio(); id = e.pointerId;
      try { this.hit.setPointerCapture(id); } catch {}
      const k = at(e);
      off = Math.abs(k - this.pos.x) * (this.W - 28) < 20 ? this.pos.x - k : 0;
      from = this.value; this.dragging = true;
      this._set(k + off); this._grab();
    });
    this.hit.addEventListener('pointermove', (e) => { if (e.pointerId === id) this._set(at(e) + off); });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null; this.dragging = false; this.pos.to = this._k();
      this._release();
      if (this.value !== from) this.emit('change', { value: this.value });
    };
    this.hit.addEventListener('pointerup', end);
    this.hit.addEventListener('pointercancel', end);
    this.inp.addEventListener('input', () => {
      ensureAudio(); this._show(); this.pos.to = this._k();
      if (!this.held) this._grab();
      this.keyT = 0.72; wake(this);
    });
  }
  sized() { this.rope.span(-18, this.W + 18); }
  attributeChangedCallback(k, _, v) {
    if (!this.inp) return;
    if (k === 'label') this.$('span').textContent = v;
    else if (k === 'value') this.value = v;
    else this.inp[k] = v;
  }
  get value() { return +this.inp.value; }
  set value(v) { this.inp.value = v; this.pos.to = this._k(); this._show(); wake(this); }
  _k() { return clamp((this.inp.value - this.inp.min) / ((this.inp.max - this.inp.min) || 1)); }
  _show() { this.outp.textContent = this.inp.value; }
  _set(k) {
    k = clamp(k); const i = this.inp, was = i.value;
    i.value = +i.min + k * (+i.max - +i.min);
    this.pos.to = k;
    if (i.value !== was) { this._show(); this.emit('input', { value: +i.value }); }
    wake(this);
  }
  _H() { return 96 * ZLoud.scale * (1 + 0.56 * this.pos.x); }
  _loud() { return 0.16 + 0.84 * (this.pos.x ** 1.35); }
  _tx() { return 14 + this.pos.x * Math.max(10, this.W - 28); }
  _grab() {
    this.held = true; this.keyT = 0;
    if (!this.word) {
      this.word = { t: 0, down: false };
      this.wordH.x = this.wordH.to = this._H();
      if (this.quiet) this.quiet.end = true;
    }
    wake(this);
  }
  _land() {
    this.word.down = true;
    this.sq.x = reduced() ? 1 : 0.62; this.sq.v = 0;
    this.thick.v += 220;
    this.rope.kick(0, 1200, 38);
    sfx('don', this._loud(), 0.94);
    this.lastTick = ZLoud.clock + 0.07;
    this.lastStep = Math.floor(this.pos.x * 10 + 1e-3);
    const f = this._do();
    this.mark('ticks', { x: f.x + f.w * 0.35, y: f.y + f.h * 0.45, r: f.h * 0.55 });
    this.mark('tone', { x: f.x + f.w * 0.9, y: f.y + f.h * 0.58, r: f.h * 0.55, life: 0.52 });
  }
  _max() {
    this.tail = { t: 0 };
    this.rope.kick(this.W, 1450, 42);
    sfx('boom', 0.95);
    this.burst(this.W - 14, 0, 0.44);
    this.chips(this.W - 14, 0, 7, 1, 0.85);
  }
  _release() {
    if (!this.held) return;
    this.held = false;
    if (this.tail) { this._dropTail(); }
    if (this.word) {
      if (this.word.down) { this._dropDo(); sfx('drop', 0.72 * this._loud()); }
      this.word = null;
    }
    this.thick.to = 19;
    if (this.pos.x > 0.03) this.mark('star', { x: () => this._tx() + 24, y: -32, t: -0.35, life: 0.58, s: 18 });
    if (this._k() < 0.005) this.quiet = { t: 0, end: false };
    wake(this);
  }
  _do() {
    const h = this.wordH.x * (1 + this.punch.x), s = h / 1000;
    const x = Math.max(6 - this.bl * 0.7, 10 - 520 * s);
    return { x, y: -560 * s, w: 940 * s, h, s, arm: x + 640 * s };
  }
  _dropDo() {
    const f = this._do();
    this.toss('do', f.x + f.w * 0.45, f.y + f.h * 0.95, f.h, -32, -210, -2.2, { life: 0.76 });
  }
  _dropTail() {
    this.toss('n', this.W - 22, -6, this.wordH.x, 85, -180, 2.2, { life: 0.75 });
    this.toss('e', this.W + 30, -22, this.wordH.x * 0.9, 145, -240, 4.1, { life: 0.78 });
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
        this.thick.to = 27 * (1 + 0.3 * v) * (1 - 0.25 * clamp(sp / 2400));
        const st = Math.floor(v * 10 + 1e-3);
        if (st !== this.lastStep) {
          if (ZLoud.clock - this.lastTick > 0.05 && st > 0 && st < 10) {
            this.punch.v += 1.5; this.rope.kick(0, 320 + 300 * v, 34);
            sfx('don', 0.36 * this._loud(), 0.95 + 0.07 * st);
            this.lastTick = ZLoud.clock;
          }
          this.lastStep = st;
        }
        if (v > 0.992 && !this.tail) this._max();
        else if (v < 0.96 && this.tail) { this._dropTail(); sfx('drop', 0.55 * this._loud(), 1.15); }
        if (v < 0.004 && this.word.t > 0.35 && this.moved) { this._dropDo(); this.word = null; this.thick.to = 19; this.quiet = { t: 0, end: false }; }
      }
      if (v > 0.03) this.moved = true;
    } else if (this.held && v > 0.012) { this.word = { t: 0, down: false }; if (this.quiet) this.quiet.end = true; }
    else if (!this.held) this.moved = false;
    if (this.tail) this.tail.t += dt;
    this.wordH.to = this._H();
    this.smear.to = reduced() ? 0 : clamp(this.vel / 52, -32, 32);
    if (sp > 580 && this.held && dt && !reduced() && (this.lineT = (this.lineT || 0) + dt * clamp(sp / 700, 1, 4)) > 0.03) {
      this.lineT = 0; const dir = Math.sign(this.vel);
      this.mark('line', { x: this._tx() - dir * rnd(-10, 42), y: (Math.random() < 0.5 ? -1 : 1) * rnd(24, 48), len: clamp(sp / 8, 56, 175), dir, w: rnd(2, 4), life: 0.22 });
    }
    if (this.quiet) { this.quiet.t += dt; if (!this.quiet.end && !this.held && this.quiet.t > 2.2) this.quiet.end = true; if (this.quiet.end && (this.quiet.o = (this.quiet.o || 0) + dt) > 0.22) this.quiet = null; }
    this.hop.to = this.word ? Math.min(0, this._do().y + 22) : 0;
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
    const s = th / 200, grow = 0.34 * this.pos.x;
    const poly = DASH_POLYS[0];
    const p = new Path2D();
    for (let i = 0; i < poly.length; i++) {
      const px = clamp(poly[i][0] / 1000) * L;
      const py = poly[i][1] * s * (1 - grow * 0.38 + grow * (px / L));
      const x = x0 + px, y = this.rope.at(x) + py;
      if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
    }
    p.closePath(); return p;
  }
  paint(g) {
    const W = this.W, tx = this._tx(), sm = this.smear.x, t = ZLoud.clock, v = this.pos.x;
    const loud = reduced() ? 0 : (this.held ? v * v : 0) * (this.tail ? 1.7 : 1);
    const jit = (p, a = 1) => (Math.sin(t * 61 + p * 5.1) * 0.6 + Math.sin(t * 103 + p * 2.3) * 0.4) * loud * a;
    const f = this._do(), down = this.word && this.word.down;
    const th = this.thick.x, rough = down || Math.abs(th - 19) > 1.2;
    const dash = rough ? this._dashPath(down ? Math.max(4, f.arm - 18) : 4, tx + 6, th) : null;
    g.save(); g.translate(4.2, 4.2);
    this._pill(g, 9.5, W - 9.5, 19, ZLoud.accent);
    if (dash) { g.fillStyle = ZLoud.accent; g.fill(dash); }
    this._pill(g, tx - Math.max(0, sm), tx - Math.min(0, sm), 28, ZLoud.accent);
    g.restore();
    if (this.boom) { this._pill(g, 9.5, W - 9.5, 30, PAPER); if (dash) { g.strokeStyle = PAPER; g.lineWidth = 10; g.stroke(dash); } }
    this._pill(g, 9.5, W - 9.5, 19, INK);
    this._pill(g, 9.5, W - 9.5, 19 - LINE * 2, PAPER);
    if (tx > 15) this._pill(g, 9.5, tx, 18, INK);
    this.marks('line');
    if (dash) { g.save(); g.translate(0, jit(3, 0.6)); g.fillStyle = INK; g.fill(dash); g.restore(); }
    const list = [];
    if (this.word && (this.word.t > 0.01 || down)) {
      const k = clamp(this.word.t / 0.07), sy = down ? this.sq.x : lerp(1.75, 1.32, k), sx = down ? 1 + (1 - sy) * 0.55 : 0.72;
      const dy = down ? 0 : -165 * (1 - k * k), G = GLYPH.do;
      for (const [k2, dx, dy0] of G.l) {
        list.push({ k: k2, s: f.s, m: (c) => { c.translate(f.x + f.w * 0.4 + jit(1, 1.5), f.y + f.h + dy + this.rope.at(6) * 0.8 + jit(2, 1.4)); c.scale(sx, sy); c.translate(-G.w * f.s * 0.45, -G.h * f.s); c.scale(f.s, f.s); c.translate(dx, dy0); } });
      }
    }
    if (this.tail) {
      const ts = Math.min(this.wordH.x * 0.96, 118);
      put(list, 'n', W - 18 + jit(4, 1.6), -ts * 0.34 + jit(5, 1.4), ts, { z: lerp(1.6, 1, easeOut(clamp(this.tail.t / 0.12))), r: 0.04 });
      put(list, 'e', W + 26 + jit(6, 1.6), -ts * 0.42 + jit(7, 1.4), ts * 0.94, { z: lerp(1.8, 1, easeOut(clamp((this.tail.t - 0.05) / 0.12))), r: 0.1 });
    }
    if (list.length) letters(g, list);
    this._pill(g, tx - Math.max(0, sm), tx - Math.min(0, sm), 28, INK);
    this._pill(g, tx - Math.max(0, sm), tx - Math.min(0, sm), 28 - LINE * 2, PAPER);
    this.loose();
    this.marks('ticks', 'star');
    if (this.quiet) { const q = this.quiet; hush(g, 36, Math.min(200, W - 72), -24, 0.048, easeOut(clamp(q.t / 0.62)), q.end ? 1 - clamp(q.o / 0.22) : 1); }
  }
}
define('loud-slider', LoudSlider);
})();
