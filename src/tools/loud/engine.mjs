// ShikaUI Vol. 04 · Z-LOUD — 100% Original Manga Physics Engine & Procedural Foley Web Audio Synth.
// Authored from scratch by codewithevilxd for ShikaUI. Zero dependencies, zero external audio/image assets.
import { BRUSH_SOURCE } from './brush.mjs';

export const ENGINE_SOURCE = BRUSH_SOURCE + String.raw`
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

// ───────── Master-Compressed Layered Foley Web Audio Synthesizer (Zero MP3 Assets) ─────────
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

// ───────── Damped Spring Physics ─────────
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

// ───────── High-Frequency 1D Elastic Rope Wave Rail (Catmull-Rom interpolation) ─────────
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

// ───────── Comic Geometry, Halftone Dots & Unified 3-Pass Brush Lettering ─────────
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

// Ultra-thin whisper silence シーーン drawn left to right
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
  'ド': 'do', 'ト': 'to', 'ン': 'n', '!': 'e', '！': 'e', 'ー': 'bar',
  'カ': 'ka', 'ガ': 'ga', 'チ': 'chi', 'ッ': 'tu', 'ツ': 'tu', 'タ': 'ta', 'ダ': 'da',
  'ゴ': 'go', 'コ': 'ko', 'レ': 're', 'サ': 'sa', 'シ': 'shi', 'ジ': 'ji',
  'ポ': 'po', 'ホ': 'ho', 'ボ': 'bo', 'ペ': 'pe', 'ヘ': 'he', 'パ': 'pa', 'ハ': 'ha', 'バ': 'ba',
  'ク': 'ku', 'グ': 'gu', 'ル': 'ru', 'ラ': 'ra', 'ス': 'su', 'ズ': 'zu',
  'ヒ': 'hi', 'ビ': 'bi', 'ピ': 'pi', 'ヨ': 'yo', 'ヤ': 'ya', 'ユ': 'yu',
  'キ': 'ki', 'リ': 'ri', 'ワ': 'wa', 'ソ': 'so', 'フ': 'hu', 'ブ': 'bu', 'ロ': 'ro',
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

// ───────── Reusable Manga Marks ─────────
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

// ───────── Shared Animation Clock ─────────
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
`;
