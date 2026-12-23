// Generates 100% original procedural hand-drawn SVG textures for ShikaUI Z-Crayon (MIT).
// Zero external images or third-party assets — pure deterministic seeded Bézier & SVG grain math.
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const OUT = resolve('packages/z-crayon/assets')
mkdirSync(OUT, { recursive: true })

// Deterministic PRNG (Mulberry32)
function makeRng(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const wobblyLine = (x1, y1, x2, y2, segs, amp, rng) => {
  const pts = []
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    const jx = i === 0 || i === segs ? 0 : (rng() - 0.5) * amp
    const jy = i === 0 || i === segs ? 0 : (rng() - 0.5) * amp
    pts.push(`${(x1 + (x2 - x1) * t + jx).toFixed(1)},${(y1 + (y2 - y1) * t + jy).toFixed(1)}`)
  }
  return `M${pts[0]} L${pts.slice(1).join(' ')}`
}

const wobblyRectPath = (x, y, w, h, r, amp, rng) => {
  const seg = (x1, y1, x2, y2, n) => {
    const out = []
    for (let i = 1; i <= n; i++) {
      const t = i / n
      const j = i === n ? 0 : (rng() - 0.5) * amp
      const dx = x2 - x1, dy = y2 - y1
      const nx = -dy / (Math.hypot(dx, dy) || 1), ny = dx / (Math.hypot(dx, dy) || 1)
      out.push(`L${(x1 + dx * t + nx * j).toFixed(1)},${(y1 + dy * t + ny * j).toFixed(1)}`)
    }
    return out.join(' ')
  }
  return [
    `M${(x + r).toFixed(1)},${y.toFixed(1)}`,
    seg(x + r, y, x + w - r, y, 10),
    `Q${(x + w + (rng() - 0.5) * amp).toFixed(1)},${(y + (rng() - 0.5) * amp).toFixed(1)} ${x + w},${y + r}`,
    seg(x + w, y + r, x + w, y + h - r, 8),
    `Q${(x + w + (rng() - 0.5) * amp).toFixed(1)},${(y + h + (rng() - 0.5) * amp).toFixed(1)} ${x + w - r},${y + h}`,
    seg(x + w - r, y + h, x + r, y + h, 10),
    `Q${(x + (rng() - 0.5) * amp).toFixed(1)},${(y + h + (rng() - 0.5) * amp).toFixed(1)} ${x},${y + h - r}`,
    seg(x, y + h - r, x, y + r, 8),
    `Q${(x + (rng() - 0.5) * amp).toFixed(1)},${(y + (rng() - 0.5) * amp).toFixed(1)} ${x + r},${y}`,
    'Z',
  ].join(' ')
}

const write = (name, svg) => writeFileSync(resolve(OUT, name), svg.trim() + '\n', 'utf8')

// 1. paper.svg — warm speckled cream sketchbook paper tile
{
  const rng = makeRng(101)
  const specks = Array.from({ length: 190 }, () => {
    const x = (rng() * 240).toFixed(1), y = (rng() * 240).toFixed(1)
    const r = (0.35 + rng() * 0.95).toFixed(2)
    const op = (0.03 + rng() * 0.055).toFixed(3)
    const col = rng() > 0.4 ? '#8a7a5c' : '#504535'
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${op}"/>`
  }).join('')
  const fibers = Array.from({ length: 24 }, () => {
    const x = rng() * 240, y = rng() * 240, a = rng() * Math.PI * 2, len = 6 + rng() * 14
    return `<path d="M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * len).toFixed(1)},${(Math.sin(a) * len).toFixed(1)}" stroke="#b8a88a" stroke-width="0.6" opacity="0.09" stroke-linecap="round"/>`
  }).join('')
  write('paper.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">${fibers}${specks}</svg>`)
}

// 2. wax.svg — authentic grainy diagonal wax-crayon surface overlay (white tooth cutouts + subtle dark grain)
{
  const rng = makeRng(202)
  const strokes = Array.from({ length: 85 }, () => {
    const x = rng() * 180, y = rng() * 180, len = 14 + rng() * 28
    const op = (0.06 + rng() * 0.14).toFixed(2)
    return `<path d="M${x.toFixed(1)},${y.toFixed(1)} l${len.toFixed(1)},${(-len * 0.52).toFixed(1)}" stroke="#fffef8" stroke-width="${(0.9 + rng() * 1.6).toFixed(1)}" stroke-linecap="round" opacity="${op}"/>`
  }).join('')
  const dots = Array.from({ length: 260 }, () => {
    const x = (rng() * 180).toFixed(1), y = (rng() * 180).toFixed(1)
    const r = (0.5 + rng() * 1.25).toFixed(2)
    const fill = rng() > 0.35 ? '#fffef8' : '#171d2b'
    const op = (rng() > 0.35 ? 0.14 + rng() * 0.2 : 0.04 + rng() * 0.07).toFixed(2)
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"/>`
  }).join('')
  write('wax.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">${strokes}${dots}</svg>`)
}

// 3. pill.svg — organic double-stroked wobbly pill border (9-slice ready)
{
  const rng = makeRng(303)
  const p1 = wobblyRectPath(5, 5, 190, 56, 26, 2.2, rng)
  const p2 = wobblyRectPath(5.5, 5.5, 189, 55, 25, 2.8, rng)
  write('pill.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="66" viewBox="0 0 200 66"><path d="${p1}" fill="none" stroke="#171d2b" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${p2}" fill="none" stroke="#171d2b" stroke-width="1.8" stroke-linejoin="round" stroke-dasharray="14 3 22 2 9 2" opacity="0.72"/></svg>`)
}

// 4. frame.svg — organic double-stroked wobbly card/input frame (9-slice ready)
{
  const rng = makeRng(404)
  const p1 = wobblyRectPath(6, 6, 188, 128, 14, 2.6, rng)
  const p2 = wobblyRectPath(6.5, 6.5, 187, 127, 13, 3.2, rng)
  write('frame.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="140" viewBox="0 0 200 140"><path d="${p1}" fill="none" stroke="#171d2b" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${p2}" fill="none" stroke="#171d2b" stroke-width="1.6" stroke-linejoin="round" stroke-dasharray="18 4 11 3 28 3" opacity="0.65"/></svg>`)
}

// 5. box.svg — hand-drawn square checkbox outline
{
  const rng = makeRng(505)
  const p1 = wobblyRectPath(6, 6, 36, 36, 6, 1.8, rng)
  const p2 = wobblyRectPath(6.5, 6.5, 35, 35, 6, 2.2, rng)
  write('box.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path d="${p1}" fill="none" stroke="#171d2b" stroke-width="3.4" stroke-linejoin="round"/><path d="${p2}" fill="none" stroke="#171d2b" stroke-width="1.6" stroke-dasharray="8 2 14 2" opacity="0.68"/></svg>`)
}

// 6. switch.svg — hand-drawn capsule toggle track
{
  const rng = makeRng(606)
  const p1 = wobblyRectPath(5, 5, 86, 42, 21, 1.9, rng)
  const p2 = wobblyRectPath(5.5, 5.5, 85, 41, 20, 2.4, rng)
  write('switch.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="52" viewBox="0 0 96 52"><path d="${p1}" fill="none" stroke="#171d2b" stroke-width="3.4" stroke-linejoin="round"/><path d="${p2}" fill="none" stroke="#171d2b" stroke-width="1.5" stroke-dasharray="12 3 9 2" opacity="0.7"/></svg>`)
}

// 7. disc.svg, disc-fill.svg, glint.svg — organic crayon circle + fill mask + highlight crescent
{
  const rng = makeRng(707)
  const circlePts = (cx, cy, rx, ry, n, amp) => {
    const pts = []
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const j = (rng() - 0.5) * amp
      pts.push([cx + Math.cos(a) * (rx + j), cy + Math.sin(a) * (ry + j)])
    }
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + ' Z'
  }
  const c1 = circlePts(50, 50, 41, 41, 28, 2.6)
  const c2 = circlePts(50, 50, 40.5, 40.5, 24, 3.3)
  write('disc.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><path d="${c1}" fill="none" stroke="#171d2b" stroke-width="5.6" stroke-linejoin="round"/><path d="${c2}" fill="none" stroke="#171d2b" stroke-width="2.6" stroke-dasharray="16 4 22 3" opacity="0.72"/></svg>`)
  write('disc-fill.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><path d="${c1}" fill="#000"/></svg>`)
  write('glint.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><path d="M27 33 Q33 21 47 20" fill="none" stroke="#000" stroke-width="6.5" stroke-linecap="round"/><circle cx="22" cy="43" r="3.4" fill="#000"/></svg>`)
}

// 8. rail.svg & rail-vertical.svg — tapered sketchy crayon divider lines (mask-ready)
{
  const rng = makeRng(808)
  const l1 = wobblyLine(4, 12, 236, 12, 22, 3.2, rng)
  const l2 = wobblyLine(10, 12.5, 230, 11.5, 18, 4.0, rng)
  write('rail.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="24" viewBox="0 0 240 24"><path d="${l1}" fill="none" stroke="#000" stroke-width="4.8" stroke-linecap="round"/><path d="${l2}" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="22 3 14 2 30 3" opacity="0.82"/></svg>`)
  const v1 = wobblyLine(12, 4, 12, 236, 22, 3.2, rng)
  write('rail-vertical.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="240" viewBox="0 0 24 240"><path d="${v1}" fill="none" stroke="#000" stroke-width="4.8" stroke-linecap="round"/></svg>`)
}

// 9. mark.svg, scrawl.svg, scrawl-square.svg — back-and-forth crayon scribble masks
{
  const rng = makeRng(909)
  // Highlighter swipe mark
  const swipe = wobblyLine(6, 18, 194, 17, 16, 3.0, rng)
  const swipe2 = wobblyLine(8, 22, 192, 20, 16, 3.5, rng)
  write('mark.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="36" viewBox="0 0 200 36"><path d="${swipe}" stroke="#000" stroke-width="18" stroke-linecap="round" fill="none"/><path d="${swipe2}" stroke="#000" stroke-width="14" stroke-linecap="round" fill="none" stroke-dasharray="30 3 44 2" opacity="0.85"/></svg>`)

  // Horizontal pill scrawl fill (zigzag wax brush strokes)
  const zz = []
  for (let i = 0; i <= 18; i++) {
    const x = 6 + (188 * i) / 18 + (rng() - 0.5) * 4
    const y = i % 2 === 0 ? 7 + rng() * 6 : 53 - rng() * 6
    zz.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
  }
  write('scrawl.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="60" viewBox="0 0 200 60"><rect x="10" y="9" width="180" height="42" rx="18" fill="#000" opacity="0.86"/><path d="${zz.join(' ')}" fill="none" stroke="#000" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/></svg>`)

  // Square scrawl fill
  const sq = []
  for (let i = 0; i <= 12; i++) {
    const x = 6 + (48 * i) / 12 + (rng() - 0.5) * 3
    const y = i % 2 === 0 ? 6 + rng() * 4 : 54 - rng() * 4
    sq.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
  }
  write('scrawl-square.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60"><rect x="6" y="7" width="48" height="46" rx="8" fill="#000" opacity="0.86"/><path d="${sq.join(' ')}" fill="none" stroke="#000" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/></svg>`)
}

// 10. crayon.svg & crayon-fill.svg — 100% original thick chunky wax crayon with playful "Z" zigzag band
{
  const body = `M20 8 Q32 2 44 8 L49 34 L56 46 L56 136 Q32 142 8 136 L8 46 L15 34 Z`
  write('crayon-fill.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="144" viewBox="0 0 64 144"><path d="${body}" fill="#000"/></svg>`)
  write('crayon.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="144" viewBox="0 0 64 144">
    <path d="${body}" fill="none" stroke="#171d2b" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M15 34 Q32 38 49 34" fill="none" stroke="#171d2b" stroke-width="3"/>
    <path d="M8 50 Q32 54 56 50" fill="none" stroke="#171d2b" stroke-width="3"/>
    <path d="M8 62 Q32 66 56 62" fill="none" stroke="#171d2b" stroke-width="2.6"/>
    <path d="M8 118 Q32 122 56 118" fill="none" stroke="#171d2b" stroke-width="2.6"/>
    <path d="M8 128 Q32 132 56 128" fill="none" stroke="#171d2b" stroke-width="3"/>
    <path d="M23 78 L41 78 L23 102 L41 102" fill="none" stroke="#171d2b" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 14 L18 32" stroke="#fffef8" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>
    <path d="M16 70 L16 112" stroke="#fffef8" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>
  </svg>`)
}

console.log('Generated 14 100% original procedural SVG textures in packages/z-crayon/assets/')
