/* All 74 original ShikaUI Z-Impact controls (requires core.js loaded first). */
/* === slider === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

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

/* === button === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactButton extends CanvasStage {
  static css = ':host{width:220px;height:58px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:20px;display:grid;place-items:center}.t{display:block;font-size:18px;font-weight:900;-webkit-text-stroke-color:#fff;will-change:transform}';
  bleed = [220, 260, 220, 180];
  html() { return '<button type="button"><span class="t"><slot>Confirm</slot></span></button>'; }
  setup() {
    this._manualFx = true;
    this.btn = this.$('button'); this.txt = this.$('.t');
    this.off = this.spring(4.6, 900, 34); this.pop = this.spring(1, 430, 13); this.sink = this.spring(0, 380, 17);
    this.rope = new Rope(0, 220, 36, 3000, 20, 1500);
    this.dents = []; this.leave = 0; this.hold = 0; this.holding = false; this.c = 0;
    const b = this.btn;
    b.addEventListener('pointerdown', (e) => { if (e.button) return; ensureAudio(); this.off.to = 0.8; this.holding = true; this.hold = 0; wake(this); });
    for (const k of ['pointerup','pointerleave','pointercancel']) b.addEventListener(k, () => { this.off.to = 4.6; this.holding = false; wake(this); });
    b.addEventListener('click', () => { ensureAudio(); this._don(clamp((this.hold - 0.14) / 0.6)); this.hold = 0; this.emit('click'); wake(this); });
  }
  sized() { this.rope.span(0, this.W); }
  _don(c) {
    this._throw(true);
    const h = 86 * ZImpact.scale * (1 + 0.24 * c), r = row(['do', 'n', 'e'], h, -0.02), big = c > 0.78;
    r.forEach((q, i) => this.stand(q.g, this.W / 2 + q.x - r.w / 2, 11, h, {
      delay: i * 0.056, from: [0, -210], tilt: [-0.05, 0, 0.05][i], bend: (x) => this._top(x), is: { i },
      land: (s) => {
        const d = new Spring(0, 620, 21); d.to = 17 * (1 + 0.42 * c) * LV(0.35, 1.15); d.v = 300;
        this.dents.push({ x: s.x, d }); this.rope.kick(s.x, 420, 30); this.sink.v += 70;
        sfx('don', 0.44 + 0.16 * i, [0.92, 1.02, 1.18][i]);
        if (i === 0) this.mark('ticks', { x: s.x - 10, y: -h * 0.34, r: h * 0.56, set: [[-2.7,1,5],[-2.42,1.2,5],[-2.14,0.8,4.5]] });
        if (i === 2) {
          sfx('boom', big ? 1 : 0.35 + 0.4 * c, big ? 1 : 1.2); this.leave = 0.52;
          this.mark('ticks', { x: s.x + 8, y: -h * 0.34, r: h * 0.54, set: [[-0.95,0.8,4.5],[-0.68,1.2,5],[-0.4,1,5]] });
          this.puff(-12, 46, -54, -22, 48); this.puff(this.W + 12, 46, 54, -22, 48);
          this.puff(-6, 64, -84, 8, 28); this.puff(this.W + 6, 64, 84, 8, 28);
          if (big) { this.burst(this.W / 2, 29, 0.48); this.chips(22, 8, 5, 1, 0.9); this.chips(this.W - 22, 8, 5, 1, 0.9); }
          else { this.chips(16, 10, 2, 0.65 + 0.3 * c, 0.72); this.chips(this.W - 16, 10, 3, 0.65 + 0.3 * c, 0.72); }
        }
      },
    }));
  }
  _throw(fast) {
    if (!this.st.length) return; this.leave = 0;
    for (const d of this.dents) { d.d.to = 0; d.d.v = -260; }
    this.rope.kick(this.W / 2, -900, 70); this.pop.v += reduced() ? 0 : 2.5;
    sfx('drop', fast ? 0.35 : 0.55, 0.95);
    for (const s of [...this.st]) this.throw(s, [-140, 18, 155][s.i], fast ? -320 : -440, [-3.0, 1.1, 3.8][s.i], { life: 0.72 });
  }
  _top(x) { let y = this.rope.at(x); for (const { x: q, d } of this.dents) y += d.x * Math.exp(-(((x - q) / 36) ** 2)); return y; }
  step(dt) {
    if (this.holding) this.hold += dt;
    this.c = this.holding ? clamp((this.hold - 0.14) / 0.6) : 0;
    if (this.leave > 0 && (this.leave -= dt) <= 0) this._throw();
    for (const d of this.dents) d.d.step(dt);
    this.dents = this.dents.filter((d) => d.d.to || !d.d.still);
    return this.rope.step(dt) || this.holding || this.leave > 0 || this.dents.some((d) => !d.d.still);
  }
  paint(g) {
    const W = this.W, off = this.off.x, j = reduced() ? 0 : this.c * 1.4, t = ZImpact.clock;
    const dx = 4.6 - off + Math.sin(t * 83) * j, dy = 4.6 - off + Math.cos(t * 71) * j + this.sink.x;
    const mean = this._top(W / 2), amt = clamp(this.dents.reduce((a, d) => a + d.d.x, 0) / 48), z = this.pop.x;
    this.marks('puff');
    g.save(); g.translate(W / 2 + dx, 29 + dy); g.scale(z * (1 + amt * 0.035), z); g.translate(-W / 2, -29);
    const p = slab(0, 0, W, 58, 20, (x) => this._top(x), (x) => amt * 3.5 * Math.sin(clamp(x / W) * Math.PI) + this.rope.at(x) * 0.3);
    if (this.boom) { g.strokeStyle = PAPER; g.lineWidth = 12; g.stroke(p); }
    box(g, p, off);
    if (amt > 0.03 || this.c > 0) {
      g.save(); g.clip(p);
      if (this.c > 0) dots(g, 0, 0, W, 58, (x, y) => this.c * 1.2 * (1 - Math.hypot((x - W / 2) / (W * 0.46), (y - 29) / 36)));
      if (amt > 0.03) dots(g, 0, 0, W, 62, (x, y) => amt * 1.15 * (y / 58 - 0.16) * (Math.abs(x - W / 2) / (W / 2) - 0.08));
      g.fillStyle = INK;
      for (const { x, d } of this.dents) {
        const k = clamp(d.x / 16, 0, 1.3); if (k < 0.2) continue;
        for (const [q, l] of [[-1, 30], [1, 30], [-1, 18], [1, 18]]) {
          const x0 = x + q * (l > 20 ? 20 : 12), y0 = this._top(x0) + (l > 20 ? 5 : 10);
          lens(g, x0, y0, x0 + q * l * k, y0 + (l > 20 ? 1 : 8) * k - 3, 1.6 * k);
        }
      }
      g.restore();
    }
    edge(g, p); g.restore();
    this.txt.style.transform = 'translate(' + dx.toFixed(2) + 'px,' + (dy + mean * 0.62).toFixed(2) + 'px) scale(' + (z * (1 + amt * 0.08)).toFixed(3) + ',' + (z * (1 - amt * 0.26)).toFixed(3) + ')';
    this.standing(); this.loose(); this.marks('ticks');
  }
}
define('impact-button', ImpactButton);
})();

/* === toggle === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactToggle extends CanvasStage {
  static observedAttributes = ['checked'];
  bleed = [150, 150, 150, 150];
  static css = ':host{display:inline-flex;align-items:center;gap:18px}button{position:relative;z-index:1;width:146px;height:50px;border-radius:99px}label{cursor:pointer;font-weight:900}';
  html() { return '<label class="t" for="b">' + this.safe('label','Notifications') + '</label><button id="b" type="button" role="switch" aria-checked="false" aria-label="' + this.safe('label','Notifications') + '"></button>'; }
  setup() {
    this._manualFx = true;
    this.btn = this.$('button'); this.met = true; this.on = this.hasAttribute('checked');
    this.k = this.spring(this.on ? 1 : 0, 520, 27); this.z = this.spring(1, 380, 21);
    this.nud = this.spring(0, 620, 18); this.dip = this.spring(0, 700, 19); this.dot = this.spring(this.on ? 1 : 0, 90, 18);
    this.btn.addEventListener('click', () => { ensureAudio(); this.toggle(!this.on); this.emit('change', { checked: this.on }); });
    this.X = this.btn.offsetLeft; if (this.on) this._word(true);
    this.btn.setAttribute('aria-checked', String(this.on));
  }
  origin() { return this.btn ? this.btn.offsetTop : 0; }
  sized() { if (this.btn) this.X = this.btn.offsetLeft; }
  get checked() { return this.on; }
  set checked(v) { this.toggle(!!v); }
  toggle(v) {
    if (v === this.on) return; this.on = v; this.btn.setAttribute('aria-checked', String(v)); this.met = false;
    if (v) this._word(false);
    else {
      sfx('switch', 0.72, 0.84); this.k.to = 0; this.k.v = -15; this.dot.to = 0;
      this.st.forEach((s, i) => this.throw(s, -70 + i * 55, -330 - rnd(0, 110), -3 + i * 2.5, { life: 0.72, e: 0.75 }));
      this.st = [];
    } wake(this);
  }
  _word(still) {
    this.st = [];
    const r = row(['ka', 'chi', ['tu', 0.86]], 33, -0.06), x0 = 12 + (82 - r.w) / 2;
    this.gx = x0 - 2;
    r.forEach((q, i) => {
      const s = this.stand(q.g, 0, 0, q.h, {
        from: [-14, -140], dur: 0.072, kick: 0.72, tilt: [-0.04, 0.02, 0.06][i], is: { ox: x0 + q.x, i },
        land: (st) => {
          if (st.i) return;
          this.k.to = 1; this.k.v = 19; this.dot.to = 1; sfx('switch', 0.85, 1);
          this.z.x = reduced() ? 1 : 1.7; this.z.v = 0; this.dip.v = reduced() ? 0 : 240;
          for (const [y, l] of [[12, 42], [25, 58], [38, 38]]) this.mark('line', { x: this.X + 106, y, len: l, dir: 1, w: 1.7, life: 0.24 });
        },
      });
      if (still) { s.t = 0; s.down = true; }
    });
    this._place();
  }
  _place() {
    const z = this.z.x;
    for (const s of this.st) {
      s.x = this.X + this.gx + (s.ox - this.gx) * z + this.nud.x;
      s.base = 25 + 20 * z + this.dip.x;
      s.big.x = s.big.to = z; s.big.v = 0; s.e = 0.86;
    }
  }
  step() {
    const hit = this.on ? this.k.x > 0.985 : this.k.x < 0.015;
    if (hit && !this.met) {
      this.met = true; const d = this.on ? 1 : -1;
      this.nud.v += 185 * d * (reduced() ? 0 : 1); if (!this.on) sfx('drop', 0.34, 1.15);
      this.mark('ticks', { x: this.X + (this.on ? 121 : 25), y: 25, r: 32, len: 14, w: 0.8, set: this.on ? [[-1.05,0.9,5],[-0.7,1.2,5.5],[-0.35,0.9,5]] : [[-2.1,0.9,5],[-2.45,1.2,5.5],[-2.8,0.9,5]] });
    }
    this._place(); return false;
  }
  paint(g) {
    const x = this.X + this.nud.x, kx = x + 25 + clamp(this.k.x, -0.04, 1.04) * 96, sm = clamp(this.k.v * 1.1, -16, 16);
    g.save(); g.translate(0, this.dip.x);
    const p = slab(x, 0, 146, 50, 25); box(g, p, 4.4 - this.dip.x * 0.4);
    if (this.dot.x > 0.03) { g.save(); g.clip(p); dots(g, x, 0, x + 146, 50, (a, b) => this.dot.x * 0.95 * (b / 50 - 0.32)); g.restore(); }
    edge(g, p);
    g.save(); g.clip(p); this.marks('line'); g.restore();
    g.beginPath(); g.moveTo(Math.max(x + 25, kx - Math.max(0, sm)), 25); g.lineTo(Math.min(x + 121, kx - Math.min(0, sm)) + 0.01, 25);
    g.strokeStyle = INK; g.lineWidth = 36 + LINE; g.stroke();
    g.strokeStyle = PAPER; g.lineWidth = 36 - LINE; g.stroke();
    g.restore();
    this.standing(); this.loose(); this.marks('ticks');
  }
}
define('impact-toggle', ImpactToggle);
})();

/* === checkbox === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactCheckbox extends CanvasStage {
  bleed = [120, 140, 120, 140];
  static css = 'button{display:flex;align-items:center;padding:4px 0 4px 52px;min-height:44px;text-align:left}.t{font-weight:900}';
  html() { return '<button type="button" role="checkbox" aria-checked="false"><span class="t"><slot>Remember me</slot></span></button>'; }
  setup() {
    this._manualFx = true;
    this.btn = this.$('button'); this.txt = this.$('.t'); this.on = this.hasAttribute('checked');
    this.sq = this.spring(1, 560, 14); this.hop = this.spring(0, 520, 15);
    this.dot = this.spring(this.on ? 1 : 0, 120, 20); this.press = this.spring(0, 800, 34);
    this.btn.addEventListener('pointerdown', () => { ensureAudio(); this.press.to = 2.4; wake(this); });
    for (const k of ['pointerup','pointerleave','pointercancel']) this.btn.addEventListener(k, () => { this.press.to = 0; wake(this); });
    this.btn.addEventListener('click', () => { ensureAudio(); this.toggle(!this.on); this.emit('change', { checked: this.on }); });
    this.Y = (this.H - 36) / 2; if (this.on) this._re(true);
    this.btn.setAttribute('aria-checked', String(this.on));
  }
  sized() { this.Y = (this.H - 36) / 2; }
  toggle(v) {
    if (v === this.on) return; this.on = v; this.btn.setAttribute('aria-checked', String(v));
    if (v) this._re(false);
    else { for (const s of [...this.st]) this.throw(s, 95, -390, 6.5, { life: 0.78 }); this.dot.to = 0; this.sq.v += 5; sfx('drop', 0.44, 1.2); }
    wake(this);
  }
  _re(still) {
    const s = this.stand('re', 24, 0, 48, {
      tilt: -0.06, from: [74, -180], dur: 0.085, d: 24, size: 1.75, kick: 0.7,
      bend: () => this.Y + 32 + this.hop.x * 0.4,
      land: () => {
        this.sq.x = reduced() ? 1 : 0.66; this.sq.v = 0; this.dot.to = 1; this.hop.v = reduced() ? 0 : -150;
        sfx('switch', 0.5, 1.28); sfx('don', 0.42, 1.34);
        this.mark('ticks', { x: 18, y: this.Y + 18, r: 30, len: 16, w: 0.9, set: [[-2.05,0.9,5],[-2.4,1.2,5.5],[-2.75,0.9,5],[2.9,0.8,4.5],[2.5,0.8,4.5],[2.1,0.75,4]] });
        this.chips(22, this.Y, 3, 0.55, 0.48);
      },
      after: (st) => { st.e = 1; st.y = 0.9; },
    });
    if (still) { s.t = 0; s.down = true; }
  }
  paint(g) {
    const y = this.sq.x, w = 1 + (1 - y) * 0.6, pr = this.press.x;
    g.save(); g.translate(18 + pr, this.Y + 36 + pr); g.scale(w, y); g.translate(-18, -36);
    const p = slab(0, 0, 36, 36, 9); box(g, p, 4.2 - pr);
    if (this.dot.x > 0.03) { g.save(); g.clip(p); dots(g, 0, 0, 36, 36, (a, b) => this.dot.x * 1.0 * ((a + b) / 72 - 0.38)); g.restore(); }
    edge(g, p); g.restore();
    this.txt.style.transform = Math.abs(this.hop.x) > 0.05 ? 'translateY(' + this.hop.x.toFixed(2) + 'px)' : '';
    this.standing(); this.loose(); this.marks('ticks');
  }
}
define('impact-checkbox', ImpactCheckbox);
})();

/* === input === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactInput extends CanvasStage {
  static css = ':host{width:310px;height:54px}input{position:absolute;inset:0;z-index:1;width:100%;padding:0 18px;font-size:17px;font-weight:700;border-radius:16px;caret-color:#0b0b0b;-webkit-user-select:text;user-select:text}input::placeholder{color:#7a746c;font-weight:500}';
  bleed = [150, 220, 220, 180];
  html() { return '<input type="text" placeholder="' + this.safe('placeholder','Type fast, press Enter') + '" aria-label="' + this.safe('label','Message') + '" autocomplete="off">'; }
  setup() {
    this._manualFx = true;
    this.inp = this.$('input'); this.f = this.spring(0, 620, 30); this.sink = this.spring(0, 420, 18);
    this.rope = new Rope(0, 310, 42, 3000, 21, 1500);
    this.hot = 0; this.alt = 0; this.leave = 0; this.shot = null;
    this.inp.addEventListener('focus', () => { this.f.to = 1; wake(this); });
    this.inp.addEventListener('blur', () => { this.f.to = 0; wake(this); });
    this.inp.addEventListener('keydown', (e) => { ensureAudio(); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); this.send(); } });
    this.inp.addEventListener('input', (e) => { ensureAudio(); /^delete/.test(e.inputType || '') ? this._back() : this._key(); wake(this); });
  }
  sized() { this.rope.span(0, this.W); }
  _caret() { this.g.font = '700 17px ' + FONT; return clamp(18 + this.g.measureText(this.inp.value.slice(0, this.inp.selectionStart ?? this.inp.value.length)).width, 18, this.W - 18); }
  _key() {
    const HOPS = [[-36, 1], [185, 0.9], [-200, 0.84], [84, 1.15], [270, 0.74], [-126, 1.06]];
    const k = (this.hot = Math.min(1, this.hot + 0.17)), x = this._caret(), h = (30 + 20 * k) * ZImpact.scale;
    const [hx, hy] = HOPS[this.alt % 6], g = (this.alt++ & 1) ? 'ta' : 'ka';
    this.toss(g, x + 4, 14, h, hx * (0.75 + 0.35 * k) + rnd(-16, 16), -(360 + 165 * k) * hy, clamp(hx / 70, -3, 3), { life: 0.62, g: 1450, pop: true });
    this.rope.kick(x, 155 + 250 * k, 24);
    this.mark('ticks', { x, y: 6, r: 10 + h * 0.15, len: 9 + 7 * k, w: 0.65, life: 0.24, set: [[-2.35,0.8,4],[-1.9,1.1,4.5],[-1.24,1.1,4.5],[-0.8,0.8,4]] });
    sfx('key', 0.42 + 0.34 * k, (g === 'ka' ? 1 : 1.14) * (0.94 + 0.2 * k));
  }
  _back() { const x = this._caret(); this.toss('tu', x + 6, 18, 38 * ZImpact.scale, rnd(-40, 30), -170, rnd(-2, 2), { life: 0.5, g: 1700, pop: true }); this.rope.kick(x, -120, 22); sfx('key', 0.35, 0.76); }
  send() {
    const text = this.inp.value, W = this.W;
    if (!text.trim()) { this.rope.kick(W / 2, 175, 50); sfx('key', 0.32, 0.7); wake(this); return; }
    this.shot = { text, x: 18, t: 0, off: false };
    this.emit('submit', { value: text }); this.inp.value = '';
    const ENTER = ['ta', 'bar', 'n', 'e'], h = Math.min(88 * ZImpact.scale, W * 0.3), r = row(ENTER, h, -0.04);
    r.forEach((q, i) => this.stand(q.g, W / 2 + q.x - r.w / 2, q.g === 'bar' ? 8 - h * 0.36 : 8, h, {
      delay: i * 0.048, from: [0, -200], tilt: [-0.04, 0, 0, 0.05][i], bend: (x) => this.rope.at(x) + this.sink.x, is: { i },
      land: (s) => {
        this.rope.kick(s.x, 510, 34); this.sink.v += 60; sfx('don', 0.25 + 0.1 * i, [0.95, 1.02, 1.1, 1.24][i]);
        if (i === 3) {
          this.leave = 0.44; if (this.shot) this.shot.off = true;
          sfx('swish', 0.75, 1.06); sfx('switch', 0.5, 0.86);
          for (const [y, l] of [[13, 120], [27, 185], [41, 135]]) this.mark('line', { x: W + 70, y, len: l, dir: 1, w: 3.6, life: 0.3 });
          this.puff(-6, 46, -60, -14, 34); this.puff(-2, 58, -94, 8, 22);
        }
      },
    }));
    wake(this);
  }
  step(dt) {
    this.hot = Math.max(0, this.hot - dt * 0.42);
    if (this.leave > 0 && (this.leave -= dt) <= 0) {
      this.rope.kick(this.W / 2, -500, 80); sfx('drop', 0.4, 1);
      for (const s of [...this.st]) this.throw(s, [-190, -60, 70, 200][s.i], -470 - 55 * (s.i & 1), [-3.6, -1.4, 1.6, 4.6][s.i], { life: 0.85 });
    }
    if (this.shot && this.shot.off && (this.shot.t += dt) > 0.24) this.shot = null;
    return this.rope.step(dt) || this.leave > 0 || !!this.shot || this.hot > 0;
  }
  paint(g) {
    const W = this.W, f = this.f.x, p = slab(0, 0, W, 54, 16, (x) => this.rope.at(x) + this.sink.x, (x) => this.rope.at(x) * 0.3 + this.sink.x);
    this.marks('puff'); box(g, p, lerp(4.4, 6.4, f), lerp(LINE, 4.2, f));
    g.save(); g.clip(p); dots(g, W * 0.48, 0, W, 58, (x, y) => 0.95 * (x / W + (y / 54) * 0.42 - 1.05) * 3); g.restore();
    if (this.shot) {
      const k = clamp(this.shot.t / 0.24);
      g.save(); if (!this.shot.off || k < 0.12) g.clip(p);
      g.translate(this.shot.x + k * k * (W + 220), 28 + this.sink.x); g.transform(1 + 1.5 * k, 0, -0.42 * k, 1 - 0.2 * k, 0, 0);
      g.font = '700 17px ' + FONT; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(this.shot.text, 0, 0); g.restore();
    }
    edge(g, p, lerp(LINE, 4.2, f));
    this.inp.style.transform = Math.abs(this.sink.x) > 0.05 ? 'translateY(' + this.sink.x.toFixed(2) + 'px)' : '';
    this.marks('line'); this.standing(); this.loose(); this.marks('ticks');
  }
}
define('impact-input', ImpactInput);
})();

/* === progress === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactProgress extends CanvasStage {
  static observedAttributes = ['value', 'label'];
  static css = ':host{width:310px}.bar{height:38px}.cap{display:flex;justify-content:space-between;margin:12px 4px 0;font-size:15px;font-weight:900}output{font-weight:600;color:#6d6862}';
  bleed = [120, 145, 130, 140];
  html() { return '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div><div class="cap"><span class="t">' + this.safe('label','Charging') + '</span><output class="t">0%</output></div>'; }
  setup() {
    this._manualFx = true;
    this.bar = this.$('.bar'); this.val = clamp(+this.attr('value', 0), 0, 100);
    this.pos = this.spring(this.val / 100, 130, 23); this.rope = new Rope(0, 310, 42, 2600, 15, 1900);
    this.up = []; this.act = 0; this.wipe = this.val >= 100 ? 1 : 0; this.clear = 0; this.beat = 0; this.lay = [];
    this._show();
  }
  _out() { hum('rumble', 0); }
  attributeChangedCallback(k, _, v) { if (this.bar) { k === 'value' ? (this.value = +v) : this._show(); } }
  get value() { return this.val; }
  set value(v) {
    v = clamp(+v || 0, 0, 100); if (v === this.val) return;
    const was = this.val; this.val = v; this.pos.to = v / 100; this.act = 1;
    if (v < was && this.wipe) this.clear = 0.001; this._show(); wake(this);
  }
  _show() { const n = Math.round(this.val); this.$('span').textContent = this.attr('label','Charging'); this.$('output').textContent = n + '%'; this.bar.setAttribute('aria-valuenow', n); }
  sized() {
    this.rope.span(0, this.W);
    const GO = [24, 30, 38, 48, 60, 76], fracs = [0.09, 0.22, 0.37, 0.54, 0.72, 0.90];
    this.lay = GO.map((h, i) => ({ h: h * ZImpact.scale, x: this.W * fracs[i], at: fracs[i] }));
  }
  _pop(i) {
    const q = this.lay[i], k = i / 5; this.up[i] = true;
    this.stand('go', q.x, 31, q.h, {
      dur: 0.001, from: [0, 0], size: 0.25, kick: 1.25, d: 17, bend: (x) => this.rope.at(x), is: { i },
      land: () => { this.rope.kick(q.x, -(250 + 440 * k), 18 + 20 * k); sfx('don', 0.22 + 0.38 * k, 0.62 + 0.03 * (5 - i)); if (i > 2) this.mark('ticks', { x: q.x, y: 31 - q.h * 0.55, r: q.h * 0.58, w: 0.7 + 0.3 * k }); },
    });
  }
  step(dt, real) {
    const v = this.pos.x, W = this.W, done = this.val >= 100;
    this.act = done && this.wipe ? 0 : Math.max(0, this.act - real * 0.8);
    if (this.clear && (this.clear += dt / 0.2) >= 1) this.clear = this.wipe = 0;
    if (!this.wipe) this.lay.forEach((q, i) => {
      if (v >= q.at && this.pos.to >= q.at && !this.up[i]) this._pop(i);
      else if (this.pos.to < q.at && this.up[i]) { this.up[i] = false; const s = this.st.find((q2) => q2.i === i); if (s) this.throw(s, rnd(-60, 60), -260, rnd(-3, 3), { life: 0.7 }); }
    });
    if (done && !this.wipe && v > 0.985) { this.wipe = 0.001; sfx('boom', 0.6, 1.25); sfx('drop', 0.5, 1); this.emit('done'); }
    if (this.wipe && this.wipe < 1 && !this.clear) {
      this.wipe = reduced() ? 1 : Math.min(1, this.wipe + dt / 0.26);
      for (const s of [...this.st]) if (this.wipe * W > s.x - 8) { this.up[s.i] = false; this.rope.kick(s.x, 420, 26); this.throw(s, 150 + 40 * s.i, -430 - 34 * s.i, 2.4 + rnd(0, 3), { life: 0.9 }); }
      if (this.wipe >= 1) { this.up = []; this.puff(W + 4, 32, 74, -12, 34); this.puff(W, 42, 98, 10, 22); this.mark('star', { x: W - 6, y: -16, t: -0.4, life: 0.62, s: 18 }); }
    }
    this.tremble = reduced() ? 0 : this.act * (v ** 1.4) * 1.4;
    hum('rumble', this.wipe ? 0 : 0.75 * this.act * (v ** 1.2), 0.8 + 0.4 * v);
    if (this.act > 0 && !this.wipe && dt && (this.beat -= dt) <= 0 && this.st.length) {
      this.beat = 0.055; const s = this.st[Math.floor(rnd(0, this.st.length - 0.01))];
      this.rope.kick(s.x + rnd(-20, 20), rnd(-1, 1) * 185 * this.act * v, 20);
    }
    return this.rope.step(dt) || this.act > 0 || !!this.clear || (this.wipe > 0 && this.wipe < 1);
  }
  paint(g) {
    const W = this.W, y = (x) => this.rope.at(x), p = slab(0, 0, W, 38, 19, y, (x) => y(x) * 0.55), x1 = clamp(this.pos.x) * W;
    this.marks('puff'); box(g, p);
    g.save(); g.clip(p);
    if (x1 > 1 && this.wipe < 1) dots(g, 0, -6, x1 + 2, 46, (x, b) => clamp((x1 - x) / 28) * (0.62 + (0.68 * b) / 38), 4.9, 2.8);
    if (this.wipe) { const a = this.clear * W, b = this.wipe * W; g.fillStyle = INK; g.fillRect(a, -30, Math.max(0, b - a), 98); if (this.wipe < 1) spikes(g, b, 0, 38, 40); }
    g.restore(); edge(g, p); this.standing(); this.loose(); this.marks('ticks', 'star');
  }
}
define('impact-progress', ImpactProgress);
})();

/* === inbox === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactInbox extends CanvasStage {
  static css = ':host{width:320px;display:block}.cardbox{position:relative;z-index:2;border:3px solid #0b0b0b;border-radius:18px;background:#fff;box-shadow:4.5px 4.5px 0 #FFD900;overflow:hidden}.hd{display:flex;justify-content:space-between;align-items:center;padding:12px 16px 10px;font-weight:900;font-size:15.5px;border-bottom:1.5px solid #e4ddd0}.hd span small{color:#7a746c;font-weight:600;margin-left:6px}.undo{background:none;border:0;border-bottom:2.4px solid #FFD900;padding:0 1px 1px;font-size:12.5px;font-weight:900;color:#0b0b0b}.rows{display:flex;flex-direction:column}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 16px;border-bottom:1.5px solid #e4ddd0;background:#fff;transition:transform .26s cubic-bezier(.2,1.4,.3,1),opacity .2s}.row:last-child{border-bottom:0}.row.out{transform:translateX(120%) skewX(-10deg);opacity:0}.row b{display:block;font-size:13px;line-height:1.25}.row small{display:block;font-size:11.5px;color:#635d53;font-weight:500}.rt{display:flex;align-items:center;gap:10px;flex:none;color:#6d6862;font-size:11.5px;font-weight:600}.arc{width:28px;height:28px;display:grid;place-items:center;border-radius:7px;color:#0b0b0b}.arc:hover{background:#FEF3C7}.empty{height:126px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:26px;font-size:12.5px;font-weight:600;color:#7a746c}';
  bleed = [100, 90, 180, 90];
  html() { return '<div class="cardbox"><div class="hd"><span>Inbox<small id="cnt">3</small></span><button class="undo" type="button" hidden>Undo</button></div><div class="rows"></div></div>'; }
  setup() {
    this.items = [
      { from: 'Mina', time: '9:41', text: 'Dinner moved to 8, still on?' },
      { from: 'Print shop', time: '8:15', text: 'Your posters are ready to collect' },
      { from: 'Theo', time: 'Tue', text: 'Found your umbrella' },
    ];
    this.removed = []; this.quietT = 0; this.render();
    this.$('.undo').onclick = () => {
      const it = this.removed.pop(); if (!it) return;
      this.items.push(it); this.quietT = 0; sfx('poko', 0.6, 1.05); this.render(); this.emit('undo', it); wake(this);
    };
  }
  render() {
    this.$('#cnt').textContent = this.items.length ? String(this.items.length) : '';
    this.$('.undo').hidden = !this.removed.length;
    const box = this.$('.rows'); box.innerHTML = '';
    if (!this.items.length) { box.innerHTML = '<div class="empty">No messages</div>'; return; }
    this.items.forEach((it, idx) => {
      const r = document.createElement('div'); r.className = 'row';
      r.innerHTML = '<div><b>' + esc(it.from) + '</b><small>' + esc(it.text) + '</small></div><div class="rt"><span>' + esc(it.time) + '</span><button class="arc" type="button" aria-label="Archive"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M12 12v5M9.5 14.5L12 17l2.5-2.5"/></svg></button></div>';
      r.querySelector('.arc').onclick = () => {
        ensureAudio(); r.classList.add('out'); sfx('swish', 0.78, 1.15);
        this.mark('word', { g: ['sa', ['tu', 0.76]], x: this.W - 24, y: 64 + idx * 52, h: 48 * ZImpact.scale, vx: 42, life: 0.48 });
        this.mark('line', { x: this.W + 30, y: 64 + idx * 52, len: 120, dir: 1, w: 3.2, life: 0.28 });
        setTimeout(() => { this.removed.push(this.items.splice(this.items.indexOf(it), 1)[0]); this.emit('archive', it); this.render(); wake(this); }, 190);
      };
      box.appendChild(r);
    });
  }
  step(dt) { if (!this.items.length) { this.quietT = Math.min(1, this.quietT + dt * 1.4); return this.quietT < 1; } return false; }
  paint(g) { if (!this.items.length) hush(g, 56, Math.max(120, this.W - 112), 106, 0.056, easeOut(this.quietT), 1); }
}
define('impact-inbox', ImpactInbox);
})();

/* === toast === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactToast extends CanvasStage {
  static css = ':host{width:230px;height:52px}.msg{position:relative;z-index:2;height:52px;display:grid;place-items:center;font-weight:900;font-size:15px}';
  bleed = [120, 145, 120, 100];
  html() { return '<div class="msg" role="status" id="m">Saved</div>'; }
  setup() { this._manualFx = true; this.sc = this.spring(1, 440, 14); this.life = 0; }
  show(text = 'Saved') {
    ensureAudio(); this.$('#m').textContent = text;
    this.sc.x = 0.25; this.sc.to = 1; this.sc.v = 11; this.life = 2.8; sfx('pop', 0.85, 1.08);
    this.puff(-8, 26, -54, -18, 32); this.puff(this.W + 8, 26, 54, -18, 32);
    this.mark('word', { g: ['po', 'n'], x: this.W / 2, y: -4, h: 58 * ZImpact.scale, rot: -0.05, life: 0.65 });
    this.mark('arcs', { x: this.W / 2, y: 12, rx: this.W / 2 + 12, ry: 34, life: 0.42 });
    this.mark('ticks', { x: this.W / 2, y: -8, r: 30, len: 18, set: [[-2.75,1.1,5],[-2.45,1.3,5.5],[-2.15,1,5],[-0.98,1,5],[-0.68,1.3,5.5],[-0.38,1.1,5]] }); wake(this);
  }
  step(dt) { if (this.life > 0 && (this.life -= dt) <= 0) this.sc.to = 0.96; return this.life > 0; }
  paint(g) {
    const W = this.W, z = Math.max(0.2, this.sc.x);
    this.marks('puff');
    g.save(); g.translate(W / 2, 26); g.scale(z, z); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 26); box(g, p, 4.4);
    g.save(); g.clip(p); dots(g, 0, 0, W, 52, (x, y) => 0.48 * (y / 52 - 0.35)); g.restore();
    edge(g, p); g.restore();
    this.$('#m').style.transform = 'scale(' + z.toFixed(3) + ')';
    if (this.toastArcs || true) this.marks('word', 'ticks', 'arcs');
  }
}
define('impact-toast', ImpactToast);
})();

/* === orb === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactOrb extends CanvasStage {
  static observedAttributes = ['state'];
  static css = ':host{width:140px;height:140px}button{position:absolute;inset:18px;border-radius:50%;z-index:2}.lbl{position:absolute;left:0;right:0;bottom:0;text-align:center;font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.08em}';
  bleed = [130, 120, 130, 90];
  html() { return '<button type="button" id="b" aria-label="Cycle agent state"></button><span class="lbl t" id="l">thinking</span>'; }
  setup() {
    this._manualFx = true;
    this.states = ['idle','listening','thinking','working','talking','needs','done','error'];
    this._state = this.attr('state', 'thinking'); this.ph = 0; this.wt = 0; this.sq = this.spring(1, 460, 14);
    this.$('#b').onclick = () => { ensureAudio(); this.state = this.states[(this.states.indexOf(this._state) + 1) % this.states.length]; };
    this.$('#l').textContent = this._state;
  }
  attributeChangedCallback(k, _, v) { if (k === 'state' && this.$('#l')) this.state = v; }
  get state() { return this._state; }
  set state(v) {
    if (!this.states.includes(v)) return;
    this._state = v; this.$('#l').textContent = v; this.sq.x = 0.72; this.sq.v = 6; this.wt = 0;
    const map = { listening: ['pop', 0.5, 1.1], thinking: ['key', 0.4, 0.9], working: ['tick', 0.45, 1.2], talking: ['poko', 0.48, 1.15], needs: ['knock', 0.8], done: ['jan', 0.82], error: ['boom', 0.85] };
    const m = map[v]; if (m) sfx(m[0], m[1], m[2] || 1);
    if (v === 'done') { this.burst(70, 56, 0.42); this.chips(70, 44, 6, 0.8, 0.75); }
    if (v === 'error') { this.shake = 0.85; this.chips(70, 40, 5, 0.9, 0.7); }
    this.emit('statechange', { state: v }); wake(this);
  }
  step(dt) {
    this.ph += dt * 3.1; this.wt += dt;
    if (this._state === 'working' && this.wt > 0.34) { this.wt = 0; this.toss('ka', 70 + rnd(-22, 22), 20, 26, rnd(-55, 55), -190, rnd(-3, 3), { life: 0.46, pop: true }); }
    if (this._state === 'talking' && this.wt > 0.3) { this.wt = 0; this.toss(Math.random() < 0.5 ? 'pe' : 'ra', 102, 54, 28, 115, -135, 2.8, { life: 0.5, pop: true }); }
    if (this._state === 'needs' && this.wt > 0.95) { this.wt = 0; this.sq.v += 4.5; this.mark('arcs', { x: 70, y: 56, rx: 52, ry: 48 }); }
    return this._state !== 'idle';
  }
  paint(g) {
    const cx = 70, cy = 56, br = 40 * (this._state === 'listening' ? 1 + 0.08 * Math.sin(this.ph * 2.5) : 1 + 0.025 * Math.sin(this.ph));
    const list = [], backList = [];
    if (this._state === 'thinking') {
      ['gu', 'ru', 'gu', 'ru'].forEach((gl, i) => {
        const a = this.ph * 0.9 + (i * TAU) / 4;
        const ox = cx + Math.cos(a) * 58, oy = cy + Math.sin(a) * 18 - 6, depth = Math.sin(a);
        put(depth < 0 ? backList : list, gl, ox, oy, lerp(22, 40, (depth + 1) / 2), { r: Math.cos(a) * 0.14 });
      });
    } else if (this._state === 'listening') { put(list, 'ji', cx - 64 + Math.sin(this.ph * 3) * 5, cy - 6, 36); put(list, 'bar', cx - 32, cy - 4, 28); }
    else if (this._state === 'done') { put(list, 'ji', cx - 44, -8, 42, { r: -0.08 }); put(list, 'ya', cx - 10, -14, 34); put(list, 'n', cx + 22, -10, 42, { r: 0.06 }); put(list, 'e', cx + 52, -14, 42, { r: 0.12 }); }
    else if (this._state === 'error') { put(list, 'ga', cx - 30, -8, 52, { r: -0.08 }); put(list, 'bar', cx + 8, -10, 38); put(list, 'n', cx + 40, -6, 52, { r: 0.08 }); }
    else if (this._state === 'needs') { put(list, 'to', cx + 54 + Math.sin(this.ph * 5) * 4, cy - 10, 38); put(list, 'n', cx + 80, cy - 2, 34); }
    if (backList.length) letters(g, backList, 3);
    if (this._state === 'thinking') {
      g.save(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy - 4, 62, 18, -0.14, 0, TAU); g.stroke(); g.restore();
    }
    g.save(); g.translate(cx, cy); g.scale(1 + (1 - this.sq.x) * 0.4, this.sq.x); g.translate(-cx, -cy);
    const p = slab(cx - br, cy - br, br * 2, br * 2, br); box(g, p, 4.4);
    g.save(); g.clip(p); dots(g, cx - br, cy - 12, cx + br, cy + br, (x, y) => 0.65 * ((y - (cy - 10)) / (br * 1.3))); g.restore();
    if (this._state === 'done') { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 15, cy + 2); g.lineTo(cx - 3, cy + 14); g.lineTo(cx + 18, cy - 12); g.stroke(); }
    else if (this._state === 'error') { g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(cx - 10, cy - br + 4); g.lineTo(cx + 2, cy - 8); g.lineTo(cx - 14, cy + 10); g.lineTo(cx + 6, cy + br - 6); g.stroke(); }
    edge(g, p, 3.4); g.restore();
    if (list.length) letters(g, list, 4);
    this.loose(); this.marks('arcs', 'ticks');
  }
}
define('impact-orb', ImpactOrb);
})();

/* === range === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactRange extends CanvasStage {
  static css = ':host{width:310px}.lab{display:flex;gap:.5em;margin:0 2px 6px;font-weight:900;font-size:15px}output{font-weight:600;color:#6d6862}.hit{position:relative;z-index:2;height:44px;touch-action:pan-y;cursor:grab}';
  bleed = [100, 145, 100, 145];
  origin() { return this.hit ? this.hit.offsetTop + 22 : 42; }
  html() { return '<div class="lab"><span class="t">' + this.safe('label','Price') + '</span><output class="t"></output></div><div class="hit" id="h" role="group" aria-label="Range slider"></div>'; }
  setup() {
    this._manualFx = true;
    this.a = this.spring(+this.attr('from', 20) / 100, 620, 34);
    this.b = this.spring(+this.attr('to', 80) / 100, 620, 34);
    this.m1 = this.spring(0, 1050, 5.5); this.show = this.spring(0, 560, 24);
    this.drag = -1; this.gone = 0; this._txt();
    const h = this.$('#h'), at = (e) => { const r = h.getBoundingClientRect(); return clamp((e.clientX - r.left - 14) / Math.max(1, r.width - 28)); };
    h.addEventListener('pointerdown', (e) => {
      ensureAudio(); const k = at(e);
      this.drag = Math.abs(k - this.a.x) < Math.abs(k - this.b.x) ? 0 : 1;
      try { h.setPointerCapture(e.pointerId); } catch {}
      this.show.to = 1; this.m1.v -= 220; sfx('switch', 0.4, 1.2); this._mv(k);
    });
    h.addEventListener('pointermove', (e) => { if (this.drag >= 0) this._mv(at(e)); });
    const end = () => {
      if (this.drag < 0) return; this.drag = -1; const s = this.b.x - this.a.x;
      this.m1.v += 540 + 960 * s; sfx('boing', 0.5 + 0.5 * s, lerp(1.4, 0.9, s));
      this.gone = 0.52; this.emit('change', { from: Math.round(this.a.to * 100), to: Math.round(this.b.to * 100) }); wake(this);
    };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  }
  _mv(k) { if (this.drag === 0) this.a.to = Math.min(k, this.b.to - 0.1); else this.b.to = Math.max(k, this.a.to + 0.1); this._txt(); wake(this); }
  _txt() { const p = this.attr('prefix', '$'); this.$('output').textContent = p + Math.round(this.a.to * 100) + ' to ' + p + Math.round(this.b.to * 100); }
  _x(k) { return 14 + clamp(k, 0, 1) * Math.max(10, this.W - 28); }
  _y(x, xa, xb) { const u = clamp((x - xa) / Math.max(1, xb - xa)); return this.m1.x * Math.sin(u * Math.PI); }
  step(dt) {
    if (this.gone > 0 && (this.gone -= dt) <= 0) {
      const xa = this._x(this.a.x), xb = this._x(this.b.x);
      this.toss('bi', xa + 24, -10, 42, -130, -480, -3.2, { life: 0.78 });
      this.toss('yo', (xa + xb) / 2, -10, 38, 0, -520, 1.4, { life: 0.8 });
      this.toss('n', xb - 24, -10, 42, 140, -490, 3.8, { life: 0.8 });
      this.show.to = this.show.x = 0; sfx('drop', 0.4, 1.15);
    } return this.drag >= 0 || this.gone > 0;
  }
  paint(g) {
    const W = this.W, xa = this._x(this.a.x), xb = this._x(this.b.x), span = Math.max(10, xb - xa);
    g.strokeStyle = ZImpact.accent; g.lineWidth = 18; g.lineCap = 'round';
    g.beginPath(); g.moveTo(13.7, 4.2); g.lineTo(W - 5.3, 4.2); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(9.5, 0); g.lineTo(W - 9.5, 0); g.stroke();
    g.strokeStyle = PAPER; g.lineWidth = 11.6; g.beginPath(); g.moveTo(9.5, 0); g.lineTo(W - 9.5, 0); g.stroke();
    g.strokeStyle = INK; g.lineWidth = lerp(24, 14, clamp(span / W));
    g.beginPath(); for (let i = 0; i <= 24; i++) { const x = lerp(xa, xb, i / 24), y = this._y(x, xa, xb); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    if (this.show.x > 0.05) {
      const z = this.show.x, sx = clamp(span / 160, 0.5, 1.6), sy = clamp(150 / span, 0.82, 1.6), list = [];
      put(list, 'bi', xa + 26, this._y(xa + 26, xa, xb) - 6, 46 * z, { sx, sy });
      put(list, 'yo', lerp(xa, xb, 0.36), this._y(lerp(xa, xb, 0.36), xa, xb) - 2, 34 * z, { sx, sy });
      put(list, 'bar', lerp(xa, xb, 0.6), this._y(lerp(xa, xb, 0.6), xa, xb) - 2, 32 * z, { sx: sx * 1.2, sy });
      put(list, 'n', xb - 26, this._y(xb - 26, xa, xb) - 6, 46 * z, { sx, sy });
      letters(g, list, 4);
    }
    for (const x of [xa, xb]) {
      g.fillStyle = ZImpact.accent; g.beginPath(); g.arc(x + 4, 4, 14, 0, TAU); g.fill();
      g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 3.2; g.beginPath(); g.arc(x, 0, 14, 0, TAU); g.fill(); g.stroke();
    } this.loose();
  }
}
define('impact-range', ImpactRange);
})();

/* === approve === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactApprove extends CanvasStage {
  static css = ':host{width:300px;height:60px}.hit{position:absolute;inset:0;z-index:2;touch-action:pan-y;cursor:grab}.lbl{position:absolute;inset:0;display:grid;place-items:center;padding-left:28px;font-weight:900;font-size:15px;pointer-events:none;z-index:1}.ok{color:#fff;padding:0 28px 0 0;opacity:0}';
  bleed = [180, 220, 180, 140];
  html() { return '<span class="lbl n"><slot>Slide to approve</slot></span><span class="lbl ok" role="status">' + this.safe('done','Approved') + '</span><div class="hit" id="h"></div>'; }
  setup() {
    this._manualFx = true;
    this.k = this.spring(0, 380, 34); this.push = this.spring(0, 420, 15); this.dip = this.spring(0, 700, 16);
    this.drag = false; this.home = false; this.ok = false; this.ink = 0; this.dust = 0; this.want = 0; this.leave = 0;
    const h = this.$('#h'), span = () => Math.max(10, this.W - 60);
    const at = (e) => { const r = h.getBoundingClientRect(); return clamp((e.clientX - r.left - 30) / span()); };
    h.addEventListener('pointerdown', (e) => {
      ensureAudio(); if (this.ok) { this.reset(); return; }
      this.drag = true; this.home = false; try { h.setPointerCapture(e.pointerId); } catch {}
      this.want = at(e); wake(this);
    });
    h.addEventListener('pointermove', (e) => { if (this.drag) { this.want = at(e); wake(this); } });
    const end = () => { if (!this.drag) return; this.drag = false; if (!this.ok) { this.want = 0; this.home = true; } wake(this); };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
  }
  reset() { this.ok = false; this.ink = 0; this.want = 0; this.home = true; this.st = []; sfx('drop', 0.4, 1); wake(this); }
  _zu(i) {
    const h = [42, 48, 56][i] * ZImpact.scale, x = 30 + [0.2, 0.46, 0.72][i] * (this.W - 60);
    this.stand('zu', x, 30 + h * 0.42, h, { from: [65, 0], dur: 0.05, kick: 0.7, size: 1.25, is: { i, y: 0.8 }, land: () => { sfx('don', 0.25 + 0.12 * i, 0.72 + 0.06 * i); this.dip.v += 110; } });
  }
  _lock() {
    this.ok = true; this.drag = false; this.want = 1; this.ink = 0.001; this.leave = 1.1;
    hum('drag', 0); sfx('clang', 1); sfx('boom', 0.6, 1.2); this.push.v += 360;
    for (const s of [...this.st]) this.throw(s, -260 + 60 * s.i, -80, -3 + s.i, { life: 0.55 });
    const gs = ['ga', 'shi', ['ya', 0.68], 'n', 'e'], r = row(gs, 80 * ZImpact.scale, -0.06);
    this.burst(this.W - 30, 30, 0.44); this.chips(this.W - 12, 30, 7, 1, 0.86);
    r.forEach((q, i) => this.stand(q.g, this.W / 2 + q.x - r.w / 2, 12, q.h, {
      delay: 0.03 + i * 0.048, from: [0, -240], size: 1.3, tilt: [-0.05, 0, 0.02, 0.03, 0.07][i], is: { gate: true, i },
      land: () => { sfx('don', 0.4 + 0.08 * i, 0.85 + 0.05 * i); this.dip.v += 140; if (i === 4) { this.puff(-6, 50, -68, -14, 34); this.puff(this.W + 6, 50, 68, -14, 34); } },
    })); this.emit('approve');
  }
  step(dt) {
    this.k.k = this.home ? 210 : 1400; this.k.d = this.home ? 19 : 72; this.k.to = this.want;
    if (this.home && this.k.x < 0.01) { this.home = false; this.k.x = 0; }
    if (!this.ok) {
      for (let i = 0; i < 3; i++) {
        const has = this.st.some((s) => s.i === i), at = [0.28, 0.54, 0.8][i];
        if (!has && !this.home && this.k.x > at) this._zu(i);
        if (has && this.k.x < at - 0.06) { const s = this.st.find((q) => q.i === i); this.throw(s, -150, -340, -3, { life: 0.72 }); }
      }
      if (this.drag && this.want > 0.96 && this.k.x > 0.94) this._lock();
    }
    const grind = this.drag && !this.ok ? clamp(Math.abs(this.k.v) * 2) : 0;
    hum('drag', grind * 0.72, 0.8 + 0.3 * this.k.x);
    if (grind > 0.25 && (this.dust += dt) > 0.08) { this.dust = 0; this.puff(26 + this.k.x * (this.W - 60), 50, -70, -14, 22); }
    if (this.ink && this.ink < 1) this.ink = Math.min(1, this.ink + dt / 0.17);
    if (this.leave > 0 && (this.leave -= dt) <= 0) for (const s of [...this.st]) if (s.gate) this.throw(s, [-180, -80, 10, 100, 200][s.i], -520, [-4,-2,1,3,5][s.i], { life: 0.85 });
    this.$('.n').style.opacity = this.ink ? 0 : 1; this.$('.ok').style.opacity = this.ink >= 1 ? 1 : 0;
    return this.drag || this.home || this.leave > 0 || (this.ink > 0 && this.ink < 1);
  }
  paint(g) {
    const W = this.W, x = 30 + clamp(this.k.x, 0, 1) * (W - 60);
    g.save(); g.translate(this.push.x, this.dip.x);
    const p = slab(0, 0, W, 60, 30); if (this.boom) { g.strokeStyle = PAPER; g.lineWidth = 12; g.stroke(p); }
    box(g, p, 4.6); g.save(); g.clip(p);
    if (x > 34) dots(g, 0, 0, x, 64, (a, b) => clamp((x - a) / 42) * clamp((b / 60 - 0.25) * 1.5));
    if (this.ink) { const b = W - this.ink * W; g.fillStyle = INK; g.fillRect(b, -4, W - b, 68); if (this.ink < 1) { g.save(); g.translate(b * 2, 0); g.scale(-1, 1); spikes(g, b, 0, 60, 50); g.restore(); } }
    g.restore(); edge(g, p);
    this.standing(this.st.filter((s) => !s.gate));
    if (!this.ink) {
      g.fillStyle = ZImpact.accent; g.beginPath(); g.arc(x + 3, 33, 22, 0, TAU); g.fill();
      g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 3.2; g.beginPath(); g.arc(x, 30, 22, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 6, 30); g.lineTo(x + 6, 30); g.lineTo(x + 1, 24); g.moveTo(x + 6, 30); g.lineTo(x + 1, 36); g.stroke();
    } else if (this.ink >= 1) {
      g.fillStyle = PAPER; g.beginPath(); g.arc(W - 30, 30, 17, 0, TAU); g.fill();
      g.strokeStyle = INK; g.lineWidth = 4.2; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(W - 37, 29); g.lineTo(W - 32, 36); g.lineTo(W - 22, 23); g.stroke();
    } g.restore();
    this.standing(this.st.filter((s) => s.gate)); this.loose(); this.marks('puff');
  }
}
define('impact-approve', ImpactApprove);
})();

/* === tabs === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactTabs extends CanvasStage {
  bleed = [140, 140, 140, 140];
  static css = ':host{width:312px;height:52px}.row{position:absolute;inset:0;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;padding:0 5px;z-index:1;border-radius:99px}.row>*{line-height:52px;text-align:center;font-weight:900;font-size:15px}.w{color:#fff;pointer-events:none}';
  html() {
    const ns = this.attr('tabs', 'Day,Week,Month').split(',').map((s) => s.trim()); this.n = ns.length;
    return '<div class="row b" role="tablist">' + ns.map((s, i) => '<button type="button" role="tab" data-i="' + i + '">' + esc(s) + '</button>').join('') + '</div><div class="row w" aria-hidden="true">' + ns.map((s) => '<span>' + esc(s) + '</span>').join('') + '</div>';
  }
  setup() {
    this._manualFx = true;
    this.i = 0; this.a = this.spring(0, 900, 50); this.b2 = this.spring(1, 900, 50); this.nud = this.spring(0, 560, 17);
    this.way = 1; this.w = null; this.tw = (this.W - 10) / this.n;
    this.$('.b').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { ensureAudio(); this.select(+b.dataset.i); } });
  }
  sized() { this.tw = (this.W - 10) / this.n; }
  _px(u) { return 5 + u * this.tw; }
  select(i) {
    if (i === this.i) { this.nud.v += 40; wake(this); return; }
    const dir = Math.sign(i - this.i); this.i = i; this.way = dir;
    const lead = dir > 0 ? this.b2 : this.a, trail = dir > 0 ? this.a : this.b2;
    this.a.to = i; this.b2.to = i + 1;
    lead.k = 1150; lead.d = 52; trail.k = 330; trail.d = 33; sfx('swish', 0.78, 1.1);
    const c = (this._px(this.a.x) + this._px(this.b2.x)) / 2;
    this.w = { t: 0, dir, x: new Spring(c, 420, 26) }; this.emit('change', { index: i }); wake(this);
  }
  step(dt) {
    if (this.w) {
      this.w.t += dt; this.w.x.to = (this._px(this.a.x) + this._px(this.b2.x)) / 2; this.w.x.step(dt);
      if (this.w.t > 0.34) {
        const d = this.w.dir;
        this.toss('shi', this.w.x.x - 24, -6, 46, d * 560, -240, d * 2.5, { life: 0.56 });
        this.toss('yu', this.w.x.x + 8, -2, 34, d * 640, -290, d * 3.5, { life: 0.58 });
        this.toss('tu', this.w.x.x + 34, -4, 36, d * 710, -320, d * 4.5, { life: 0.6 });
        this.w = null; sfx('drop', 0.25, 1.35);
      }
    }
    const xa = this._px(this.a.x), xb = this._px(this.b2.x);
    this.$('.w').style.clipPath = 'inset(5px ' + (this.W - xb).toFixed(2) + 'px 5px ' + xa.toFixed(2) + 'px round 99px)';
    return !!this.w;
  }
  paint(g) {
    const W = this.W, xa = this._px(this.a.x), xb = this._px(this.b2.x), dir = this.way;
    const sp = clamp(Math.abs((dir > 0 ? this.a.v : this.b2.v) * this.tw) / 860);
    g.save(); g.translate(this.nud.x, 0);
    const p = slab(0, 0, W, 52, 26); box(g, p, 4.4);
    g.save(); g.clip(p);
    if (sp > 0.05) {
      const tail = dir > 0 ? xa + 16 : xb - 16;
      g.save(); g.translate(tail, 0); g.scale(-dir, 1); spikes(g, 0, 8, 44, 68 * sp, 5); g.restore();
      dots(g, dir > 0 ? tail - 80 : tail, 0, dir > 0 ? tail : tail + 80, 52, (a) => sp * (1 - Math.abs(a - tail) / 80));
    }
    g.fillStyle = INK; g.fill(slab(xa, 5, Math.max(20, xb - xa), 42, 99));
    g.restore(); edge(g, p); g.restore();
    if (this.w) {
      const l = [], x = this.w.x.x, sx = 1 + clamp(Math.abs(this.w.x.v) / 1100) * 0.65, sy = 1 / Math.sqrt(sx);
      g.save(); g.strokeStyle = INK; g.lineCap = 'round';
      for (const [oy, len, lw] of [[-32, 74, 2.2], [-22, 108, 2.4], [-12, 92, 2.0], [-2, 68, 1.8]]) {
        g.lineWidth = lw; g.beginPath(); g.moveTo(x - 32 * dir, oy); g.lineTo(x - (32 + len) * dir, oy); g.stroke();
      }
      g.restore();
      put(l, 'shi', x - 26, -18, 48 * ZImpact.scale, { sx, sy, k: -dir * 0.25 });
      put(l, 'yu', x + 4, -12, 34 * ZImpact.scale, { sx, sy, k: -dir * 0.25 });
      put(l, 'tu', x + 30, -14, 38 * ZImpact.scale, { sx, sy, k: -dir * 0.25 });
      letters(g, l, 4);
    } this.loose();
  }
}
define('impact-tabs', ImpactTabs);
})();

/* === stepper === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactStepper extends CanvasStage {
  static css = ':host{width:224px;height:56px}button{position:absolute;z-index:2;top:4px;width:48px;height:48px;border-radius:50%}.m{left:5px}.p{right:5px}.n{position:absolute;z-index:1;left:60px;right:60px;top:0;height:56px;display:grid;place-items:center;pointer-events:none}.n span{font-size:28px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}';
  bleed = [130, 130, 130, 135];
  html() { return '<button class="m" id="m" type="button" aria-label="Fewer"></button><div class="n"><span id="v" class="t">' + this.safe('value','2') + '</span></div><button class="p" id="p" type="button" aria-label="More"></button>'; }
  setup() {
    this._manualFx = true;
    this.v = +this.attr('value', 2); this.min = +this.attr('min', 0); this.max = +this.attr('max', 9);
    this.bump = this.spring(0, 520, 13); this.pop = this.spring(1, 340, 13); this.sq = this.spring(1, 480, 15);
    this.nud = this.spring(0, 900, 20); this.pr = [this.spring(0, 900, 36), this.spring(0, 900, 36)];
    this.$('#m').onpointerdown = () => { ensureAudio(); this.pr[0].to = 1; wake(this); };
    this.$('#p').onpointerdown = () => { ensureAudio(); this.pr[1].to = 1; wake(this); };
    for (const k of ['pointerup','pointerleave','pointercancel']) {
      this.$('#m').addEventListener(k, () => { this.pr[0].to = 0; wake(this); });
      this.$('#p').addEventListener(k, () => { this.pr[1].to = 0; wake(this); });
    }
    this.$('#p').onclick = () => this.bumpBy(1); this.$('#m').onclick = () => this.bumpBy(-1);
  }
  bumpBy(d) {
    ensureAudio(); const n = clamp(this.v + d, this.min, this.max);
    if (n === this.v) { this.nud.v += d * 260; sfx('don', 0.34, 0.9); wake(this); return; }
    this.v = n; this.$('#v').textContent = String(n);
    const up = d > 0; this.bump.v = 0; this.bump.x = up ? 5 : -5; this.bump.v += up ? 480 : -480;
    if (up) { this.pop.x = 0.5; this.pop.v = 44; this.sq.x = 1; }
    else { this.pop.x = 1; this.sq.x = 0.6; this.sq.v = -4; }
    sfx('poko', up ? 0.8 : 0.66, up ? 1 + 0.045 * (n - this.min) : 0.72);
    if (up) {
      this.puff(this.W / 2 - 36, -2, -52, -16, 19); this.puff(this.W / 2 + 36, -2, 52, -16, 19);
      this.mark('ticks', { x: this.W / 2, y: 10, r: 28, len: 14, w: 0.75, set: [[-2.62,0.8,5],[-2.25,1.2,5.5],[-1.88,1,5]] });
      this.mark('word', { g: ['po', 'ko'], x: this.W / 2 + 48, y: -14, h: 48 * ZImpact.scale, rot: 0.08, life: 0.58 });
    } else {
      this.mark('ticks', { x: this.W / 2, y: 44, r: 28, len: 13, w: 0.75, set: [[1.1,1,5],[0.75,1.2,5.5],[0.4,0.8,5]] });
      this.mark('word', { g: ['pe', 'ko'], x: this.W / 2 - 54, y: 92, h: 48 * ZImpact.scale, rot: 0.06, life: 0.58 });
    } this.emit('change', { value: this.v }); wake(this);
  }
  paint(g) {
    const W = this.W, SH = 56, b = this.bump.x;
    const hump = (x) => Math.exp(-(((x - W / 2) / 30) ** 2));
    g.save(); g.translate(this.nud.x, 0);
    const p = slab(0, 0, W, SH, SH / 2, (x) => -(b > 0 ? b : b * 0.55) * hump(x), (x) => -(b < 0 ? b : b * 0.3) * hump(x)); box(g, p, 4.4);
    const a = clamp(Math.abs(b) / 14);
    if (a > 0.04) { g.save(); g.clip(p); dots(g, W / 2 - 48, -16, W / 2 + 48, SH + 16, (x, y) => a * (1 - Math.hypot((x - W / 2) / 44, (y - (b > 0 ? SH : 0)) / 44))); g.restore(); }
    else { g.save(); g.clip(p); dots(g, 0, 32, W, SH, (x, y) => 0.3 * ((y - 32) / 24)); g.restore(); }
    edge(g, p);
    this.pr.forEach((s, i) => {
      const cx = i ? W - 29 : 29, cy = SH / 2, r = 17.5 * (1 - 0.1 * s.x), dead = i ? this.v >= this.max : this.v <= this.min;
      g.globalAlpha = dead ? 0.32 : 1; g.beginPath(); g.arc(cx, cy, r, 0, TAU);
      g.fillStyle = s.x > 0.5 ? INK : PAPER; g.fill(); g.lineWidth = 2.8; g.strokeStyle = INK; g.stroke();
      g.strokeStyle = s.x > 0.5 ? PAPER : INK; g.lineWidth = 3.8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - 7, cy); g.lineTo(cx + 7, cy); if (i) { g.moveTo(cx, cy - 7); g.lineTo(cx, cy + 7); } g.stroke(); g.globalAlpha = 1;
    }); g.restore();
    const sy = this.pop.x * this.sq.x, sx = this.pop.x * (1 + (1 - this.sq.x) * 0.72);
    this.$('#v').style.transform = 'translate(' + this.nud.x.toFixed(1) + 'px,' + (-b * 0.8).toFixed(1) + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
    this.marks('puff', 'ticks', 'word'); this.loose();
  }
}
define('impact-stepper', ImpactStepper);
})();

/* === rating === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactRating extends CanvasStage {
  static css = ':host{width:248px;height:54px}.stars{position:relative;z-index:2;display:grid;grid-template-columns:repeat(5,1fr);height:54px;padding:0 12px;align-items:center}button{height:100%}';
  bleed = [120, 125, 120, 100];
  html() { return '<div class="stars" role="radiogroup" aria-label="Rating">' + [1,2,3,4,5].map((i) => '<button type="button" data-i="' + i + '" aria-label="' + i + ' stars"></button>').join('') + '</div>'; }
  setup() {
    this._manualFx = true;
    this.v = clamp(+this.attr('value', 3), 0, 5);
    this.sz = [0,1,2,3,4].map(() => this.spring(1, 520, 14));
    this.STAR = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 === 0 ? 15.5 : 6.8;
      if (i === 0) this.STAR.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else this.STAR.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    this.STAR.closePath();
    this.$$('button').forEach((b) => b.onclick = () => {
      ensureAudio(); const n = +b.dataset.i; this.v = n;
      for (let i = 0; i < n; i++) { this.sz[i].x = 0.45; this.sz[i].v = 11 + i * 2; }
      const sx = 12 + ((n - 0.5) / 5) * (this.W - 24);
      sfx('kira', n === 5 ? 0.92 : 0.65, 0.88 + n * 0.08);
      if (n === 5) {
        this.chips(this.W / 2, 12, 5, 0.72, 0.68);
        this.star(24, -4, 18); this.star(this.W - 20, -2, 22); this.star(this.W / 2 + 26, -18, 14);
        this.mark('word', { g: ['ki', 'ra', 'ki', 'ra'], x: this.W / 2, y: -10, h: 48 * ZImpact.scale, life: 0.78 });
      } else {
        this.star(sx + 10, -4, 16);
        this.mark('word', { g: ['ki', 'ra', ['tu', 0.78]], x: sx, y: -8, h: 42 * ZImpact.scale, life: 0.56 });
      }
      this.emit('change', { value: n }); wake(this);
    });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 54, 27); box(g, p, 4.4);
    g.save(); g.clip(p); dots(g, 0, 32, W, 54, (x, y) => 0.34 * ((y - 32) / 22)); g.restore(); edge(g, p);
    for (let i = 0; i < 5; i++) {
      const cx = 12 + ((i + 0.5) / 5) * (W - 24), cy = 27.5, s = this.sz[i].x * (i < this.v ? 1.04 : 0.96);
      g.save(); g.translate(cx, cy); g.scale(s, s);
      if (i < this.v) { g.fillStyle = INK; g.fill(this.STAR); }
      else { g.fillStyle = PAPER; g.fill(this.STAR); }
      g.strokeStyle = INK; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(this.STAR);
      g.restore();
    }
    this.loose(); this.marks('word', 'star');
  }
}
define('impact-rating', ImpactRating);
})();

/* === like === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactLike extends CanvasStage {
  bleed = [120, 145, 130, 130];
  static css = 'button{position:relative;z-index:1;display:flex;align-items:center;height:56px;padding:0 28px 0 88px;border-radius:99px;font-size:20px;font-weight:900;font-variant-numeric:tabular-nums;line-height:28px}.c{display:flex;height:28px;overflow:clip}.roll{display:grid}.roll i{font-style:normal;height:28px}';
  html() { return '<button type="button" aria-pressed="false"><span class="c"><span class="pre"></span><span class="roll"><i></i><i></i></span></span></button>'; }
  setup() {
    this._manualFx = true;
    this.HEART = new Path2D('M500 960 C380 850 20 610 14 318 C10 150 128 42 268 44 C372 46 452 108 500 208 C548 104 640 38 742 42 C884 48 994 160 986 326 C974 612 622 852 500 960Z');
    this.btn = this.$('button'); this.pre = this.$('.pre'); this.roll = this.$('.roll');
    this.n = +this.attr('count', 128) || 0; this.on = this.hasAttribute('pressed');
    this.z = this.spring(1, 460, 15); this.sq = this.spring(1, 420, 13); this.swell = this.spring(0, 480, 14);
    this.rl = this.spring(0, 680, 34); this.dot = this.spring(this.on ? 1 : 0, 110, 19);
    this.beat = 0; this.gone = 0; this.sag = null; this._num(this.n, this.n);
    this.btn.onclick = () => { ensureAudio(); this.toggle(!this.on); this.emit('change', { pressed: this.on, count: this.n }); };
  }
  _num(a0, b0) {
    const a = a0.toLocaleString('en-US'), b = b0.toLocaleString('en-US');
    let i = 0; while (i < a.length - 1 && a.length === b.length && a[i] === b[i]) i++;
    this.pre.textContent = b.slice(0, i);
    const [x, y] = this.roll.children, up = b0 >= a0;
    x.textContent = up ? a.slice(i) : b.slice(i); y.textContent = up ? b.slice(i) : a.slice(i);
    this.rl.x = up ? 0 : 1; this.rl.to = up ? 1 : 0; if (a0 === b0) this.rl.x = this.rl.to;
  }
  toggle(v) {
    if (v === this.on) return; this.on = v; const old = this.n; this.n += v ? 1 : -1;
    this.btn.setAttribute('aria-pressed', String(v)); this.st = []; this.sag = null; this.beat = 0;
    if (v) { this.late = old; this.beat = 0.001; this._thump(1); }
    else { this._num(old, this.n); this.dot.to = 0; this.z.to = 1; this.sq.x = 0.56; this.swell.v -= 180; sfx('drop', 0.5, 0.72); this.sag = { t: 0, h: 46 * ZImpact.scale, r: row(['shi', ['yu', 0.7], 'n'], 46 * ZImpact.scale, -0.02) }; }
    wake(this);
  }
  _thump(num) {
    const two = num === 2; sfx('heart', two ? 1 : 0.82, two ? 1.12 : 0.96);
    this.z.x = two ? 1.22 : 0.62; this.z.v = two ? 26 : 22; this.swell.v += two ? 420 : 290;
    this.mark('arcs', { x: 44, y: 28, rx: two ? 34 : 28, ry: two ? 36 : 30 }); this.dot.to = 1;
    const h = 56 * ZImpact.scale, r = row(['do', 'ki', ['tu', 0.8]], h, -0.05), x0 = this.W / 2 + 8 - r.w / 2;
    if (!two) this.stand(r[0].g, x0 + r[0].x, -6, r[0].h, { dur: 0.055, from: [-20, 48], size: 1.45, tilt: -0.07, is: { i: 0 } });
    else {
      this.stand(r[1].g, x0 + r[1].x, -9, r[1].h, { dur: 0.055, from: [-20, 48], size: 1.6, is: { i: 1 } });
      this.stand(r[2].g, x0 + r[2].x, -12, r[2].h, { delay: 0.08, dur: 0.055, from: [-20, 48], size: 1.3, tilt: 0.08, is: { i: 2 } });
      this._num(this.late, this.n); this.gone = 0.62;
    }
  }
  step(dt) {
    if (this.beat > 0 && (this.beat += dt) >= 0.17) { this.beat = 0; this._thump(2); }
    if (this.gone > 0 && (this.gone -= dt) <= 0) { for (const s of [...this.st]) this.throw(s, [-130, 20, 170][s.i], -380 - 40 * s.i, [-3, 1.4, 4][s.i], { life: 0.66 }); sfx('drop', 0.25, 1.35); }
    if (this.sag && (this.sag.t += dt) > 1.1) this.sag = null;
    this.roll.style.transform = 'translateY(' + (-28 * this.rl.x).toFixed(2) + 'px)';
    return this.beat > 0 || this.gone > 0 || !!this.sag;
  }
  paint(g) {
    const W = this.W, s = this.swell.x, hump = (x) => Math.exp(-(((x - 44) / 33) ** 2)) * s;
    if (this.sag) {
      const { t, h, r } = this.sag, x0 = W / 2 + 6 - r.w / 2, l = [];
      r.forEach((q, j) => { const up = easeOut(clamp((t - j * 0.03) / 0.1)), k = clamp((t - 0.34 - j * 0.1) / 0.46); if (k >= 1) return; put(l, q.g, x0 + q.x, -5 - q.h / 2 + (1 - up) * h + easeIn(k) * (h + 18), q.h, { r: 0.06 + easeOut(k) * 0.5, sy: lerp(1, 0.72, easeOut(k)) }); });
      if (l.length) letters(g, l, 4);
    }
    const p = slab(0, 0, W, 56, 28, (x) => -hump(x), hump); box(g, p, 4.4);
    if (this.dot.x > 0.03) { g.save(); g.clip(p); dots(g, 0, 0, W, 72, (a, b) => this.dot.x * 1.05 * (b / 56 - 0.42) * clamp((a - 76) / 36)); g.restore(); }
    edge(g, p); this.marks('arcs');
    const z = 0.028 * Math.max(0.2, this.z.x), sy = this.sq.x, sx = 1 + (1 - sy) * 0.55;
    g.save(); g.translate(44, 29 + 14 * (1 - sy)); g.scale(z * sx, z * sy); g.translate(-500, -500);
    if (this.on && this.z.x > 1.08) { g.strokeStyle = PAPER; g.lineWidth = 12 / z; g.stroke(this.HEART); }
    g.lineWidth = 3.2 / z; g.strokeStyle = INK; g.fillStyle = this.on ? INK : PAPER; g.fill(this.HEART); g.stroke(this.HEART); g.restore();
    this.standing(); this.loose();
  }
}
define('impact-like', ImpactLike);
})();

/* === dropdown === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactDropdown extends CanvasStage {
  bleed = [100, 100, 100, 180];
  static css = ':host{width:236px;height:52px;z-index:20}:host([data-open]){z-index:99}.lid{position:relative;z-index:3;width:100%;height:52px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-weight:900;font-size:15px;transform-origin:9px 52px;transition:transform .24s cubic-bezier(.25,1.5,.4,1)}.lid.open{transform:rotate(-5.5deg)}.menu{position:absolute;left:0;right:0;top:52px;z-index:2;border:3px solid #0b0b0b;border-radius:0 0 14px 14px;background:#fff;box-shadow:5px 5px 0 #FFD900;padding:4px 0 0;display:flex;flex-direction:column;transform-origin:top center;transition:transform .22s cubic-bezier(.2,1.4,.3,1),opacity .16s;overflow:hidden}.menu.off{opacity:0;pointer-events:none;transform:scaleY(.6) translateY(-8px)}.menu button{height:44px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;text-align:left;font-weight:800;font-size:14.5px;border-top:2px solid #0b0b0b}.menu button:first-child{border-top:0}.menu button:hover,.menu button.on{background:#0b0b0b;color:#fff}.menu button.on::after{content:"\\2713";font-weight:900;font-size:15px}';
  html() {
    this.opts = this.attr('options', 'Newest,Oldest,Popular,Punchy').split(',').map((s) => s.trim());
    return '<button class="lid" type="button" id="lid" aria-expanded="false"><span><small style="color:#6d6862;font-weight:600;margin-right:6px">' + this.safe('label','Sort') + '</small><b id="val">' + esc(this.opts[0]) + '</b></span><span>\u25be</span></button><div class="menu off" id="menu">' + this.opts.map((o, i) => '<button type="button" data-i="' + i + '" class="' + (i ? '' : 'on') + '">' + esc(o) + '</button>').join('') + '</div>';
  }
  setup() {
    this._manualFx = true;
    this.open = false; this.sel = 0; this.lid = this.$('#lid'); this.menu = this.$('#menu'); this.ang = this.spring(0, 420, 15);
    this.lid.onclick = (e) => { e.stopPropagation(); ensureAudio(); this.toggle(!this.open); };
    this.$$('#menu button').forEach((b) => b.onclick = () => {
      ensureAudio(); this.sel = +b.dataset.i; this.$('#val').textContent = this.opts[this.sel];
      this.$$('#menu button').forEach((x, i) => x.classList.toggle('on', i === this.sel));
      this.toggle(false); sfx('don', 0.65, 1.15);
      this.puff(-6, 46, -48, -14, 24); this.puff(this.W + 6, 46, 48, -14, 24);
      this.mark('word', { g: ['pa', 'ta', 'n'], x: this.W / 2, y: -6, h: 46 * ZImpact.scale, life: 0.55 });
      this.emit('change', { value: this.opts[this.sel] }); wake(this);
    });
    this._close = (e) => { if (this.open && !e.composedPath().includes(this)) this.toggle(false); };
    document.addEventListener('click', this._close);
  }
  _out() { document.removeEventListener('click', this._close); }
  toggle(v) {
    this.open = v; this.toggleAttribute('data-open', v); this.ang.to = v ? -0.096 : 0;
    this.lid.classList.toggle('open', v); this.menu.classList.toggle('off', !v);
    this.lid.setAttribute('aria-expanded', String(v));
    if (v) { sfx('paka', 0.72, 1.05); this.mark('ticks', { x: 9, y: 52, r: 16, len: 10, set: [[-2.7,0.9,4],[-2.1,1.1,4.5],[2.4,0.9,4]] }); this.mark('word', { g: ['pa', 'ka', ['tu', 0.76]], x: this.W / 2 - 6, y: -12, h: 48 * ZImpact.scale, life: 0.56 }); }
    wake(this);
  }
  paint(g) {
    const p = slab(0, 0, this.W, 52, 14); this.marks('puff');
    g.save(); g.translate(9, 52); g.rotate(this.ang.x); g.translate(-9, -52);
    box(g, p, 4.4); g.save(); g.clip(p); dots(g, this.W * 0.65, 0, this.W, 52, (x) => 0.35 * ((x - this.W * 0.65) / (this.W * 0.35))); g.restore();
    edge(g, p); g.restore();
    if (Math.abs(this.ang.x) > 0.01) {
      g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 2.8;
      g.beginPath(); g.arc(9, 52, 5.2, 0, TAU); g.fill(); g.stroke();
    }
    this.loose(); this.marks('word', 'ticks');
  }
}
define('impact-dropdown', ImpactDropdown);
})();

/* === dial === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactDial extends CanvasStage {
  static css = ':host{width:244px;height:198px}.hit{position:relative;z-index:2;width:244px;height:162px;touch-action:none;cursor:grab}.cap{display:block;text-align:center;font-size:13.5px;font-weight:900;position:relative;z-index:2}';
  bleed = [100, 100, 100, 80];
  html() { return '<div class="hit" id="hit" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + this.safe('value','75') + '"></div><span class="cap t" id="cp">' + this.safe('label','Impact') + ' &middot; ' + this.safe('value','75') + '%</span>'; }
  setup() {
    this.v = clamp(Number(this.attr('value', 75)), 0, 100); this.sv = this.spring(this.v, 480, 26);
    this.pop = this.spring(1, 560, 16); this.off = this.spring(4.6, 900, 34);
    this.master = this.hasAttribute('master'); this.drag = false; this.hushK = this.v ? 0 : 1;
    const apply = (val) => {
      const prev = this.v; this.v = clamp(Math.round(val), 0, 100); this.sv.to = this.v;
      this.$('#hit').setAttribute('aria-valuenow', String(this.v));
      this.$('#cp').textContent = this.attr('label','Impact') + ' \u00b7 ' + this.v + '%';
      if (this.master) { ZImpact.vol = 0.06 + (this.v / 100) * 1.04; ZImpact.scale = 0.65 + (this.v / 100) * 0.55; }
      if (Math.floor(this.v / 12) !== Math.floor(prev / 12)) { this.pop.v += 1.4; sfx('don', lerp(0.18, 0.72, this.v / 100), lerp(1.6, 0.85, this.v / 100)); }
      wake(this);
    };
    const hit = this.$('#hit');
    const calc = (e) => {
      const r = hit.getBoundingClientRect();
      const raw = Math.atan2(e.clientX - (r.left + 122), -(e.clientY - (r.top + 98)));
      apply(clamp((raw + 2.25) / 3.5) * 100);
    };
    hit.addEventListener('pointerdown', (e) => { ensureAudio(); this.drag = true; this.off.to = 1.6; try { hit.setPointerCapture(e.pointerId); } catch {} calc(e); });
    hit.addEventListener('pointermove', (e) => { if (this.drag) calc(e); });
    hit.addEventListener('pointerup', () => { if (!this.drag) return; this.drag = false; this.off.to = 4.6; this.emit('change', { value: this.v }); sfx('pop', 0.45, 0.7 + this.v / 130); wake(this); });
    hit.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { apply(this.v + 5); this.emit('change', { value: this.v }); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { apply(this.v - 5); this.emit('change', { value: this.v }); }
    });
    if (this.master) { ZImpact.vol = 0.06 + (this.v / 100) * 1.04; ZImpact.scale = 0.65 + (this.v / 100) * 0.55; }
  }
  step(dt) { const z = this.v === 0 && this.sv.x < 2; this.hushK = z ? Math.min(1, this.hushK + dt / 0.65) : 0; return z && this.hushK < 1; }
  paint(g) {
    const cx = 122, cy = 98, r = 46, off = this.off.x, p = slab(cx - r, cy - r, r * 2, r * 2, r);
    const M = Array.from({ length: 8 }, (_, i) => {
      const f = i / 7, h = lerp(13, 46, f ** 1.5), rad = r + 13 + h * 0.34, ang = lerp(-2.22, 1.05, f);
      return { f, h, rad, ang, x: cx + Math.sin(ang) * rad, y: cy - Math.cos(ang) * rad };
    });
    const lit = Math.round((this.sv.x / 100) * 8), active = [];
    M.forEach((m, i) => {
      if (i < lit) put(active, 'do', m.x, m.y, m.h, { r: lerp(-0.18, 0.1, m.f) });
      else { g.fillStyle = '#b8b2ab'; g.beginPath(); g.arc(cx + Math.sin(m.ang) * (r + 14), cy - Math.cos(m.ang) * (r + 14), 2.4, 0, TAU); g.fill(); }
    });
    if (this.hushK > 0) hush(g, cx - 50, 100, cy - r - 24, 0.036, easeOut(this.hushK), 1);
    g.save(); g.translate(cx + (4.6 - off), cy + (4.6 - off)); g.scale(this.pop.x, this.pop.x); g.translate(-cx, -cy);
    box(g, p, off); g.save(); g.clip(p); dots(g, cx - r, cy - r, cx + r, cy + r, (x, y) => clamp(((y - cy) * 0.92 + (x - cx) * 0.3) / r - 0.16) * 1.25); g.restore();
    edge(g, p, 3.2);
    const na = lerp(-2.22, 1.05, clamp(this.sv.x / 100));
    g.save(); g.translate(cx, cy); g.rotate(na);
    const poly = new Path2D(); poly.moveTo(-4, -14); poly.lineTo(-5.5, -r + 8); poly.lineTo(5.5, -r + 8); poly.lineTo(4, -14); poly.closePath();
    g.fillStyle = INK; g.fill(poly); g.restore(); g.restore();
    if (active.length) letters(g, active, 3);
    if (this.sv.x >= 82) {
      const blast = [], k = clamp((this.sv.x - 82) / 18);
      put(blast, 'do', cx + r + 32, cy - 6, lerp(58, 92, k) * ZImpact.scale, { r: 0.08 });
      letters(g, blast, 4.5, -0.14);
      if (this.v >= 92 && Math.random() < 0.06) this.chips(cx + r + 42, cy + 16, 1, 0.5, 0.52);
    }
  }
}
define('impact-dial', ImpactDial);
})();

/* === voice === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactVoice extends CanvasStage {
  static css = ':host{width:210px;height:176px}button{position:relative;z-index:2;display:grid;place-items:center;margin:24px auto 0;width:96px;height:96px;border-radius:50%;color:#0b0b0b}.cp{display:block;margin-top:18px;text-align:center;font-weight:800;font-size:13px}';
  bleed = [120, 110, 120, 90];
  html() { return '<button type="button" id="b" aria-pressed="false" aria-label="Voice toggle"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5M8 22h8"/></svg></button><span class="cp t" id="cp">Tap to talk</span>'; }
  setup() {
    this._manualFx = true; this.on = false; this.ph = 0; this.wt = 0; this.mode = 0;
    this.$('#b').onclick = (e) => {
      ensureAudio(); this.on = !this.on; this.wt = 0;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      e.currentTarget.style.color = this.on ? '#FFD900' : '#0b0b0b';
      this.$('#cp').textContent = this.on ? 'Tap to stop' : 'Tap to talk';
      sfx(this.on ? 'pop' : 'drop', 0.65, this.on ? 1.1 : 0.88);
      this.emit(this.on ? 'start' : 'stop'); wake(this);
    };
  }
  step(dt) {
    if (!this.on) return false; this.ph += dt * 4.2; this.wt += dt;
    if (this.wt > 0.55) {
      this.wt = 0; this.mode = (this.mode + 1) % 3;
      this.mark('word', { g: [['bo', 'so'], ['pe', 'ra'], ['wa', 'bar', 'tu', 'e']][this.mode], x: 105 + rnd(-34, 34), y: -6, h: [36, 48, 62][this.mode] * ZImpact.scale, vx: rnd(-20, 20), life: 0.68 });
      if (this.mode === 2) sfx('don', 0.45, 1.2);
    } return true;
  }
  paint(g) {
    const cx = 105, cy = 72, pulse = this.on ? 1 + 0.08 * Math.sin(this.ph * 2) : 1;
    if (this.on) {
      g.save();
      dots(g, cx - 102, cy - 84, cx + 102, cy + 62, (x, y) => {
        const d = Math.hypot(x - cx, (y - cy) * 1.15);
        return d > 48 && d < 104 ? (1 - (d - 48) / 56) * (0.62 + 0.25 * Math.sin(this.ph * 3 - d * 0.08)) : 0;
      }, 6.2, 3.1);
      g.restore();
    }
    const r = 48 * pulse, p = slab(cx - r, cy - r, r * 2, r * 2, r);
    box(g, p, 4.6, LINE, this.on ? INK : PAPER);
    if (!this.on) { g.save(); g.clip(p); dots(g, cx - r, cy - 6, cx + r, cy + r, (x, y) => 0.42 * ((y - cy + 6) / r)); g.restore(); }
    edge(g, p, 3.2); this.loose(); this.marks('word');
  }
}
define('impact-voice', ImpactVoice);
})();

/* === chat === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactChat extends CanvasStage {
  static css = ':host{width:310px;display:block}.box{position:relative;z-index:2;border:3px solid #0b0b0b;border-radius:16px;background:#fff;box-shadow:5px 5px 0 #FFD900;overflow:hidden}.msgs{height:132px;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:7px}.b{max-width:85%;padding:7px 11px;border:2.4px solid #0b0b0b;border-radius:12px;font-size:12.5px;font-weight:700;animation:pop .24s cubic-bezier(.2,1.5,.3,1)}.it{align-self:flex-start;background:#FEF9F5}.me{align-self:flex-end;background:#FFD900}@keyframes pop{from{transform:translateY(14px) scale(.86);opacity:0}}.bar{display:flex;border-top:2.5px solid #0b0b0b}.bar input{flex:1;padding:9px 11px;font-size:13px;font-weight:700}.bar button{padding:0 14px;border-left:2.5px solid #0b0b0b;background:#0b0b0b;color:#fff;font-size:12px;font-weight:900}';
  bleed = [80, 90, 80, 60];
  html() { return '<div class="box"><div class="msgs" id="m"><div class="b it">Morning. What are we building?</div></div><form class="bar" id="f"><input id="i" placeholder="Say something..." autocomplete="off"><button type="submit">Send</button></form></div>'; }
  setup() {
    this._manualFx = true;
    this.linesList = ['Done. Also tightened every stroke.', 'On it \u2014 zero bloat, all impact.', 'Crisp. Feel the recoil on that?', 'Good idea. Shipped in 12ms.'];
    this.idx = 0;
    this.$('#f').onsubmit = (e) => {
      e.preventDefault(); ensureAudio();
      const inp = this.$('#i'), v = inp.value.trim(); if (!v) return; inp.value = '';
      this.add(v, 'me'); sfx('swish', 0.72, 1.15);
      this.mark('word', { g: ['bi', ['yu', 0.72], 'n'], x: this.W - 56, y: -6, h: 44 * ZImpact.scale, life: 0.5 });
      const reply = this.linesList[this.idx++ % this.linesList.length];
      setTimeout(() => {
        const el = this.add('', 'it'), words = reply.split(' '); let w = 0;
        const iv = setInterval(() => {
          el.textContent += (w ? ' ' : '') + words[w++]; this.$('#m').scrollTop = 9999;
          sfx('key', 0.3, 1 + w * 0.04); this.toss('to', 40 + w * 14, 10, 20, rnd(-30, 30), -120, rnd(-3, 3), { life: 0.38, pop: true });
          if (w >= words.length) { clearInterval(iv); this.emit('said', { text: reply }); }
        }, 120);
      }, 420); this.emit('send', { value: v }); wake(this);
    };
  }
  add(txt, who) { const d = document.createElement('div'); d.className = 'b ' + who; d.textContent = txt; const m = this.$('#m'); m.appendChild(d); m.scrollTop = 9999; return d; }
  paint() { this.loose(); this.marks('word'); }
}
define('impact-chat', ImpactChat);
})();

/* === delete === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactDelete extends CanvasStage {
  static css = ':host{width:320px;height:90px}p{position:absolute;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:168px;font-weight:900;font-size:14.5px;z-index:2;pointer-events:none}p.b{font-size:12px;font-weight:600;color:#635d53}:host([data-ask]) p{max-width:110px}button{position:absolute;z-index:3;top:25px;width:62px;height:40px;border-radius:12px;border:2.8px solid #0b0b0b;font-size:11.5px;font-weight:900;background:#fff;box-shadow:3px 3px 0 #0b0b0b}button[hidden]{display:none}.del,.keep,.undo{right:12px}.yes{right:80px;background:#0b0b0b;color:#fff}.keep{background:#FFD900}';
  bleed = [160, 175, 160, 190];
  html() { return '<p class="a" style="left:66px;top:24px">' + this.safe('name','Summer photos') + '</p><p class="b" style="left:66px;top:46px">' + this.safe('detail','248 files') + '</p><button type="button" class="del">Delete</button><button type="button" class="yes" hidden>Delete</button><button type="button" class="keep" hidden>Keep</button><button type="button" class="undo" hidden>Undo</button>'; }
  setup() {
    this._manualFx = true;
    this.mode = 'rest'; this.q = 0; this.pt = -1; this.back = 0; this.bits = [];
    this.off = this.spring(4.6, 700, 32); this.dip = this.spring(0, 620, 17);
    this.$('.del').onclick = () => this._ask(); this.$('.keep').onclick = () => this._keep();
    this.$('.yes').onclick = () => this._break(); this.$('.undo').onclick = () => this._undo();
  }
  _show(mode) {
    this.mode = mode;
    this.toggleAttribute('data-ask', mode === 'ask');
    this.$('.del').hidden = mode !== 'rest'; this.$('.yes').hidden = mode !== 'ask';
    this.$('.keep').hidden = mode !== 'ask'; this.$('.undo').hidden = mode !== 'gone';
    this.$('.a').hidden = mode === 'gone'; this.$('.b').hidden = mode === 'gone';
  }
  _ask() { ensureAudio(); this._show('ask'); this.off.to = 0; this.q = 0; sfx('key', 0.35, 0.72); wake(this); }
  _keep() {
    ensureAudio(); this._show('rest'); this.off.to = 4.6; sfx('poko', 0.45, 0.85);
    this.puff(this.W / 2 + 40, -14, 46, -10, 22);
    this.mark('word', { g: ['ho', ['tu', 0.78]], x: this.W / 2, y: -6, h: 48 * ZImpact.scale, life: 0.62 });
    this.emit('keep'); wake(this);
  }
  _thumb(sg, dimmed) {
    const ic = slab(16, 23, 38, 44, 9); sg.fillStyle = dimmed ? '#e5dfd5' : ZImpact.accent; sg.fill(ic);
    sg.save(); sg.clip(ic);
    sg.fillStyle = INK; sg.beginPath(); sg.moveTo(14, 67); sg.lineTo(29, 44); sg.lineTo(39, 55); sg.lineTo(48, 42); sg.lineTo(56, 67); sg.closePath(); sg.fill();
    sg.beginPath(); sg.arc(43, 34, 4.5, 0, TAU); sg.fillStyle = PAPER; sg.fill(); sg.restore();
    edge(sg, ic, 2.8);
  }
  _cut() {
    const W = this.W, H = 90, d = this.dpr;
    const src = document.createElement('canvas'); src.width = W * d; src.height = H * d;
    const sg = src.getContext('2d'); sg.setTransform(d, 0, 0, d, 0, 0);
    const p = slab(0, 0, W, H, 18); sg.fillStyle = PAPER; sg.fill(p);
    sg.save(); sg.clip(p); dots(sg, 0, 44, W, H, (x, y) => 0.42 * ((y - 44) / 46)); sg.restore();
    this._thumb(sg, false); edge(sg, p, 3.2);
    sg.fillStyle = INK; sg.font = '900 15px ' + FONT; sg.fillText(this.attr('name','Summer photos'), 66, 39);
    // Jagged zigzag columns (real cracked-glass manga polygons!)
    const ys = [0, 0.25, 0.5, 0.75, 1];
    const cols = [0, 0.23, 0.48, 0.73, 1].map((t, i) => ys.map((y, j) => [i && i < 4 ? W * t + (j % 2 ? 14 : -14) + rnd(-6, 6) : W * t, y * H]));
    this.bits = [];
    for (let i = 0; i < 4; i++) for (let r = 0; r < 2; r++) {
      const s = r * 2, e = s + 2;
      const pts = [...cols[i].slice(s, e + 1), ...cols[i + 1].slice(s, e + 1).reverse()];
      const x0 = Math.min(...pts.map((q) => q[0])) - 3, y0 = Math.min(...pts.map((q) => q[1])) - 3;
      const bw = Math.max(...pts.map((q) => q[0])) - x0 + 6, bh = Math.max(...pts.map((q) => q[1])) - y0 + 6;
      const c = document.createElement('canvas'); c.width = Math.ceil(bw * d); c.height = Math.ceil(bh * d);
      const cg = c.getContext('2d'); cg.setTransform(d, 0, 0, d, -x0 * d, -y0 * d);
      const cp = new Path2D(); pts.forEach(([px, py], k) => k ? cp.lineTo(px, py) : cp.moveTo(px, py)); cp.closePath();
      cg.save(); cg.clip(cp); cg.drawImage(src, 0, 0, W, H); cg.restore();
      cg.strokeStyle = ZImpact.accent; cg.lineWidth = 4.5; cg.stroke(cp);
      cg.strokeStyle = INK; cg.lineWidth = 2.8; cg.stroke(cp);
      const cx = x0 + bw / 2, cy = y0 + bh / 2, u = (cx - W / 2) / (W / 2);
      this.bits.push({ c, bw, bh, cx, cy, vx: u * 290 + rnd(-40, 40), vy: (r ? -140 : -340) - rnd(0, 90), vr: u * 3.1 + rnd(-1.3, 1.3) });
    }
  }
  _break() {
    ensureAudio(); this._cut(); this._show('gone'); this.pt = 0; this.back = 0;
    sfx('snap', 1); sfx('boom', 0.85, 1.1);
    this.burst(this.W / 2, 42, 0.36); this.chips(this.W / 2, 45, 8, 1.0, 0.82);
    this.mark('word', { g: ['ba', 'ki', ['tu', 0.8], 'e'], x: this.W / 2, y: 8, h: 72 * ZImpact.scale, life: 0.72 });
    this.emit('delete'); wake(this);
  }
  _undo() { ensureAudio(); this._show('rest'); this.back = 1; this.off.to = 4.6; sfx('drop', 0.4, 0.72); this.emit('undo'); wake(this); }
  step(dt) {
    if (this.mode === 'ask') this.q = Math.min(1, this.q + dt / 0.72);
    if (this.pt >= 0 && !this.back && this.pt < 0.95) this.pt += dt;
    if (this.back > 0) {
      this.back = Math.max(0, this.back - dt / 0.42); this.pt = 0.95 * (this.back ** 1.35);
      if (!this.back) { this.pt = -1; this.bits = []; this.dip.v += 120; sfx('switch', 0.6, 0.98); }
    } return this.mode === 'ask' && this.q < 1 || this.pt >= 0 && this.pt < 0.95 || this.back > 0;
  }
  paint(g) {
    const W = this.W;
    if (this.pt < 0) {
      g.save(); g.translate(0, this.dip.x);
      const p = slab(0, 0, W, 90, 18); box(g, p, this.off.x, LINE, PAPER, this.mode === 'ask' ? '#cfc8bc' : ZImpact.accent);
      g.save(); g.clip(p); dots(g, 0, 44, W, 90, (x, y) => (this.mode === 'ask' ? 0.85 : 0.35) * ((y - 44) / 46)); g.restore();
      this._thumb(g, this.mode === 'ask'); edge(g, p); g.restore();
      if (this.mode === 'ask') hush(g, 48, W - 96, -18, 0.048, easeOut(this.q), 1);
    } else {
      for (const b of this.bits) {
        const t = this.pt, x = b.cx + b.vx * t, y = b.cy + b.vy * t + 960 * t * t;
        g.save(); g.globalAlpha = clamp(1 - t * 0.7); g.translate(x, y); g.rotate(b.vr * t);
        g.drawImage(b.c, -b.bw / 2, -b.bh / 2, b.bw, b.bh); g.restore();
      }
    } this.loose(); this.marks('word', 'puff');
  }
}
define('impact-delete', ImpactDelete);
})();

/* === drop === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactDrop extends CanvasStage {
  static css = ':host{width:310px;height:126px}.pick{position:absolute;inset:0;z-index:2;opacity:0;cursor:pointer}.cap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:13.5px;font-weight:900;pointer-events:none;z-index:1}';
  bleed = [180, 190, 180, 110];
  html() { return '<input class="pick" type="file" multiple aria-label="Drop a file"><div class="cap" id="cp"><span>Drop or click a file</span><small style="color:#635d53;font-weight:600">Reads name &amp; size only</small></div>'; }
  setup() {
    this._manualFx = true; this.list = []; this.rope = new Rope(0, 310, 42, 2600, 17, 1500); this.dents = []; this.sink = this.spring(0, 300, 13);
    this.$('.pick').onchange = (e) => { ensureAudio(); [...e.target.files].forEach((f) => this.take(f)); e.target.value = ''; };
    this.addEventListener('dragover', (e) => e.preventDefault());
    this.addEventListener('drop', (e) => { e.preventDefault(); ensureAudio(); [...(e.dataTransfer?.files || [])].forEach((f) => this.take(f)); });
  }
  sized() { this.rope.span(0, this.W); }
  take(file) {
    ensureAudio(); const sz = file.size || 2000, p = clamp((Math.log10(Math.max(1, sz)) - 3) / 6.3);
    const big = p > 0.84, mid = p > 0.32, ext = ((file.name || 'FILE').match(/\.(\w{1,4})$/)?.[1] || 'FILE').toUpperCase();
    this.list.push({ name: file.name || 'file', p, ext, sq: this.spring(0.55, 480, 14), h: lerp(38, 66, p) });
    if (this.list.length > 3) this.list.shift();
    this.$('#cp').style.opacity = '0';
    const d = new Spring(0, lerp(620, 300, p), lerp(21, 13, p)); d.to = 28 * (0.14 + 0.86 * p * p); d.v = 240 + 260 * p;
    this.dents.push({ x: this.W / 2, d, t: lerp(0.18, 0.52, p), w: lerp(34, 72, p) });
    this.rope.kick(this.W / 2, lerp(180, 920, p * p), lerp(26, 60, p)); this.sink.v += lerp(25, 420, p * p);
    if (big) {
      sfx('boom', 1, 0.82); sfx('thud', 1, 0.75); this.burst(this.W / 2, 54, 0.44); this.chips(this.W / 2, 16, 8, 1.05, 0.85);
      this.puff(-8, 108, -68, -18, 42); this.puff(this.W + 8, 108, 68, -18, 42);
      this.mark('word', { g: ['zu', 'shi', 'bar', 'n'], x: this.W / 2, y: -12, h: 72 * ZImpact.scale, life: 0.82 });
    } else if (mid) {
      sfx('thud', 0.8, 1.05); this.chips(this.W / 2, 20, 4, 0.7, 0.72); this.puff(-4, 108, -50, -16, 28); this.puff(this.W + 4, 108, 50, -16, 28);
      this.mark('word', { g: ['do', 'sa', ['tu', 0.82]], x: this.W / 2, y: -10, h: 56 * ZImpact.scale, life: 0.7 });
    } else {
      sfx('poko', 0.4, 1.35); this.mark('word', { g: ['po', 'to', ['tu', 0.8]], x: this.W / 2, y: -6, h: 42 * ZImpact.scale, life: 0.6 });
    } this.emit('add', { name: file.name, size: sz }); wake(this);
  }
  _top(x) { let y = this.rope.at(x); for (const { x: q, d, w } of this.dents) y += d.x * Math.exp(-(((x - q) / w) ** 2)); return y; }
  step(dt) {
    for (const d of this.dents) { d.t -= dt; if (d.t < 0) d.d.to = 0; d.d.step(dt); }
    this.dents = this.dents.filter((d) => d.t > 0 || !d.d.still);
    for (const f of this.list) { f.sq.to = 1; f.sq.step(dt); }
    return this.rope.step(dt) || this.dents.length > 0 || this.list.some((f) => !f.sq.still);
  }
  _sheet(g, f, cx, by) {
    const h = f.h, w = h * 0.78, c = h * 0.28, sy = f.sq.x, sx = 1 + (1 - sy) * 0.5;
    g.save(); g.translate(cx, by); g.scale(sx, sy);
    const poly = new Path2D(); poly.moveTo(-w/2, 0); poly.lineTo(-w/2, -h); poly.lineTo(w/2 - c, -h); poly.lineTo(w/2, -h + c); poly.lineTo(w/2, 0); poly.closePath();
    box(g, poly, 3.6, 2.8); edge(g, poly, 2.8);
    g.beginPath(); g.moveTo(w/2 - c, -h); g.lineTo(w/2 - c, -h + c); g.lineTo(w/2, -h + c); g.stroke();
    g.fillStyle = INK; g.font = '900 ' + Math.max(9, Math.round(h * 0.22)) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(f.ext, 0, -h * 0.38); g.restore();
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 126, 22, (x) => this._top(x), (x) => this._top(x) * 0.48);
    g.save(); g.translate(0, this.sink.x);
    this.marks('puff'); if (this.boom) { g.strokeStyle = PAPER; g.lineWidth = 12; g.stroke(p); }
    box(g, p, 4.6); g.save(); g.clip(p); dots(g, 0, 0, W, 130, (x, y) => 0.46 * (y / 126)); g.restore();
    g.save(); g.setLineDash([8, 8]); g.strokeStyle = 'rgba(11,11,11,.28)'; g.lineWidth = 2.4; g.stroke(slab(10, 10, W - 20, 106, 14, (x) => this._top(x) * 0.65)); g.restore();
    edge(g, p);
    this.list.forEach((f, i) => {
      const cx = this.list.length === 1 ? 74 : lerp(58, W - 58, i / (this.list.length - 1));
      const baseY = 86 + this._top(cx) * 0.45;
      this._sheet(g, f, cx, baseY);
      g.fillStyle = INK; g.font = '800 10.5px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'top';
      g.fillText(f.name.slice(0, 13), cx, baseY + 4);
      g.fillStyle = SOFT; g.font = '600 9.5px ' + FONT;
      g.fillText(f.p > 0.84 ? '2 GB' : f.p > 0.32 ? '4 MB' : '2 KB', cx, baseY + 16);
    }); g.restore(); this.loose(); this.marks('word');
  }
}
define('impact-drop', ImpactDrop);
})();

/* === timer === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactTimer extends CanvasStage {
  static css = ':host{width:258px;height:132px}.btns{position:absolute;left:14px;right:14px;bottom:14px;z-index:2;display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px}button{height:36px;border:2.6px solid #0b0b0b;border-radius:99px;background:#fff;box-shadow:2.5px 2.5px 0 #FFD900;font-size:12px;font-weight:900}button.on{background:#0b0b0b;color:#fff;box-shadow:2.5px 2.5px 0 #FFD900}';
  bleed = [120, 140, 120, 90];
  html() { return '<div class="btns"><button id="go" type="button">Start</button><button id="add" type="button">+10 sec</button><button id="rst" type="button">Reset</button></div>'; }
  setup() {
    this._manualFx = true;
    this.init = +this.attr('seconds', 10); this.left = this.init; this.run = false; this.acc = 0; this.gt = 0; this.pop = this.spring(1, 520, 15);
    this.$('#go').onclick = () => {
      ensureAudio(); if (this.left <= 0) this.left = this.init;
      this.run = !this.run; this.$('#go').textContent = this.run ? 'Pause' : 'Start'; this.$('#go').classList.toggle('on', this.run);
      sfx('switch', 0.6, this.run ? 1.1 : 0.86); wake(this);
    };
    this.$('#add').onclick = () => { ensureAudio(); this.left = Math.min(99, this.left + 10); this.pop.x = 1.18; sfx('poko', 0.6, 1.15); wake(this); };
    this.$('#rst').onclick = () => { ensureAudio(); this.run = false; this.left = this.init; this.$('#go').textContent = 'Start'; this.$('#go').classList.remove('on'); sfx('drop', 0.5, 1.0); wake(this); };
  }
  step(dt) {
    if (!this.run) return false; this.acc += dt; this.gt += dt;
    if (this.gt > 0.58) { this.gt = 0; }
    if (this.acc >= 1) {
      this.acc -= 1; this.left--; this.pop.x = 1.16;
      if (this.left > 0) sfx('tick', 0.65, this.left <= 3 ? 1.25 : 0.92);
      else {
        this.run = false; this.$('#go').textContent = 'Start'; this.$('#go').classList.remove('on');
        sfx('ring', 0.95); this.burst(this.W / 2, 48, 0.42);
        this.mark('word', { g: ['ji', 'ri', 'ri', 'ri', 'e'], x: this.W / 2, y: -12, h: 52 * ZImpact.scale, life: 0.9 }); this.emit('done');
      }
    } return this.run;
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 132, 22);
    if (this.run) {
      const dread = [];
      for (let i = 0; i < 4; i++) {
        const bob = Math.sin(ZImpact.clock * 6 + i * 1.4) * 5;
        put(dread, 'go', 36 + i * 62, -30 + bob + (i % 2) * 8, lerp(44, 60, i / 3) * ZImpact.scale, { r: lerp(-0.08, 0.08, i / 3) });
      }
      letters(g, dread, 4.2, -0.14);
    }
    this.marks('word');
    box(g, p, 4.6); g.save(); g.clip(p); dots(g, 0, 82, W, 132, (x, y) => 0.36 * ((y - 82) / 50)); g.restore(); edge(g, p);
    const m = Math.floor(this.left / 60), s = this.left % 60, str = m + ':' + String(s).padStart(2, '0');
    const l = [], h = 64 * this.pop.x;
    put(l, str[0], 56, 46, h); g.fillStyle = INK; g.beginPath(); g.arc(96, 36, 5.4, 0, TAU); g.arc(92, 56, 5.4, 0, TAU); g.fill();
    put(l, str[2], 136, 46, h); put(l, str[3], 196, 46, h);
    letters(g, l, 2.8, -0.18); this.loose();
  }
}
define('impact-timer', ImpactTimer);
})();

/* === keypad === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactKeypad extends CanvasStage {
  static css = ':host{width:204px;height:262px;display:inline-block}.k{position:absolute;width:48px;height:48px;border-radius:50%;z-index:2;touch-action:none}';
  bleed = [120, 125, 120, 90];
  html() {
    const place = [1,2,3,4,5,6,7,8,9,0,'back'];
    return place.map((n, i) => {
      const x = i < 9 ? 36 + (i % 3) * 66 : (i === 9 ? 102 : 168);
      const y = i < 9 ? 66 + Math.floor(i / 3) * 58 : 238;
      return '<button type="button" class="k" data-n="' + n + '" aria-label="' + (n === 'back' ? 'Delete' : n) + '" style="left:' + (x - 24) + 'px;top:' + (y - 24) + 'px"></button>';
    }).join('');
  }
  setup() {
    this._manualFx = true; const place = [1,2,3,4,5,6,7,8,9,0,'back'];
    this.pin = this.attr('code', '1234'); this.cur = ''; this.falls = [];
    this.slots = [0,1,2,3].map(() => ({ z: this.spring(0, 700, 19), y: this.spring(0, 420, 14) }));
    this.pads = place.map((n, i) => ({
      n, i, x: i < 9 ? 36 + (i % 3) * 66 : (i === 9 ? 102 : 168), y: i < 9 ? 66 + Math.floor(i / 3) * 58 : 238,
      ox: this.spring(0, 520, 15), oy: this.spring(0, 520, 15), off: this.spring(3.8, 1200, 42), z: this.spring(1, 620, 16),
    }));
    this.$$('.k').forEach((b, i) => {
      const p = this.pads[i]; b.onpointerdown = () => { ensureAudio(); p.off.to = 0.7; this.press(p); };
      for (const k of ['pointerup','pointerleave','pointercancel']) b.addEventListener(k, () => { p.off.to = 3.8; wake(this); });
    });
  }
  press(p) {
    const n = p.n, says = ['go','pi','po','pa','ka','ko','to','ta','do','ga'];
    if (n === 'back') {
      if (this.cur.length) {
        const idx = this.cur.length - 1;
        this.falls.push({ x: 102 + (idx - 1.5) * 28, y: 18, vx: rnd(-70, 70), vy: -140, t: 0 });
        this.slots[idx].z.to = 0; this.cur = this.cur.slice(0, -1);
      } p.z.v -= 4; sfx('pop', 0.38, 1.2); wake(this); return;
    }
    if (this.cur.length >= 4) return;
    const f = p.i / 9; this.cur += String(n);
    const sl = this.slots[this.cur.length - 1]; sl.z.to = 1; sl.z.v = 14; sl.y.v = 110 + f * 120;
    p.z.v -= 4.5 + f * 3; p.oy.v += 50 + f * 90;
    for (const q of this.pads) if (q !== p) {
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, v = (28 + f * 260) * ((66 / d) ** 1.25);
      q.ox.v += (dx / d) * v; q.oy.v += (dy / d) * v;
    }
    sfx('poko', 0.45, 1.6 - f * 0.72);
    this.mark('ticks', { x: p.x, y: p.y, r: 24, len: 10 + f * 8, life: 0.24 });
    this.mark('word', { g: [says[n]], x: p.x + (p.i % 3 === 0 ? -12 : 12), y: p.y - 22, h: (32 + f * 20) * ZImpact.scale, life: 0.38 });
    if (this.cur.length === 4) {
      const entered = this.cur;
      setTimeout(() => {
        if (entered === this.pin) {
          sfx('pinpon', 0.9); this.burst(102, -32, 0.32);
          this.mark('word', { g: ['pi', 'n', 'po', 'bar', 'n', 'e'], x: 102, y: -18, h: 44 * ZImpact.scale, life: 0.9 });
          this.emit('unlock', { code: entered });
        } else {
          sfx('buzz', 0.82); sfx('thud', 0.55, 0.9);
          for (let i = 0; i < 4; i++) { this.falls.push({ x: 102 + (i - 1.5) * 28, y: 18, vx: rnd(-85, 85), vy: -120 - rnd(0, 140), t: 0 }); this.slots[i].z.to = 0; }
          for (const q of this.pads) { q.ox.v += rnd(-260, 260); q.oy.v += rnd(-220, 220); }
          this.mark('word', { g: ['bu', 'bu', 'bar', 'e'], x: 102, y: -18, h: 46 * ZImpact.scale, life: 0.82 });
          this.emit('error');
        } this.cur = ''; wake(this);
      }, 240);
    } wake(this);
  }
  step(dt) {
    for (const f of this.falls) { f.t += dt; f.vy += 1200 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    this.falls = this.falls.filter((f) => f.t < 0.72); return this.falls.length > 0;
  }
  paint(g) {
    const l = [];
    for (const p of this.pads) {
      const cx = p.x + p.ox.x, cy = p.y + p.oy.x, r = 22.5 * p.z.x, kp = slab(cx - r, cy - r, r * 2, r * 2, r);
      if (p.n === 'back') {
        g.strokeStyle = INK; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(cx + 10, cy); g.lineTo(cx - 10, cy); g.lineTo(cx - 3, cy - 7); g.moveTo(cx - 10, cy); g.lineTo(cx - 3, cy + 7); g.stroke();
      } else {
        box(g, kp, p.off.x, 2.8);
        g.save(); g.clip(kp); dots(g, cx - r, cy - r, cx + r, cy + r, (x, y) => clamp(((y - cy) * 0.9 + (x - cx) * 0.3) / r - 0.14)); g.restore();
        edge(g, kp, 2.8);
        put(l, String(p.n), cx, cy + 1, 24 * p.z.x);
      }
    }
    if (l.length) letters(g, l, 0, -0.18);
    // Keep the 4 crisp PIN indicator dots on top of everything
    for (let i = 0; i < 4; i++) {
      const cx = 102 + (i - 1.5) * 28, cy = 18 + this.slots[i].y.x, z = clamp(this.slots[i].z.x);
      g.beginPath(); g.arc(cx, cy, 8.5, 0, TAU); g.fillStyle = PAPER; g.fill();
      g.lineWidth = 2.8; g.strokeStyle = INK; g.stroke();
      if (z > 0.05) { g.beginPath(); g.arc(cx, cy, 8.5 * z, 0, TAU); g.fillStyle = INK; g.fill(); }
    }
    for (const f of this.falls) { g.beginPath(); g.arc(f.x, f.y, 7.5 * (1 - f.t * 0.6), 0, TAU); g.fillStyle = INK; g.fill(); }
    this.marks('ticks', 'word'); this.loose();
  }
}
define('impact-keypad', ImpactKeypad);
})();

/* === bell === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactBell extends CanvasStage {
  static css = ':host{width:118px;height:106px}button{position:absolute;inset:0;width:100%;height:100%;border-radius:26px;z-index:2}';
  bleed = [180, 220, 180, 110];
  html() { return '<button type="button" id="b" aria-label="Notifications"></button>'; }
  setup() {
    this._manualFx = true;
    this.BELL = new Path2D('M-26 14 C-19 8 -18 1 -18 -9 C-18 -22 -11 -29 0 -29 C11 -29 18 -22 18 -9 C18 1 19 8 26 14Z');
    this.n = 0; this.L = []; this.a = this.spring(0, 210, 4.2); this.lean = this.spring(0, 72, 4.8);
    this.rope = new Rope(0, 118, 26, 2600, 17, 1300); this.side = 1;
    const init = clamp(+this.attr('count', 3), 0, 8);
    for (let i = 0; i < init; i++) this._push(true);
    this.$('#b').onclick = () => { ensureAudio(); this.clear(); };
  }
  sized() { this.rope.span(0, this.W); }
  ring(count = 1) {
    ensureAudio(); this.side = -this.side; this.a.v += this.side * 9; this.lean.v += this.side * 42;
    sfx('rin', 0.72, 0.94 + Math.random() * 0.16);
    for (let i = 0; i < count; i++) this._push(false);
    this.mark('arcs', { x: 59, y: 54, rx: 40, ry: 34 }); wake(this);
  }
  _push(quiet) {
    this.n++; if (this.L.length >= 16) return;
    const k = Math.floor(this.L.length / 2);
    const col = k % 2, rowIdx = Math.floor(k / 2);
    const xBase = 59 + (col ? 26 : -26) + rnd(-4, 4);
    const yBase = -14 - rowIdx * 28 + rnd(-2, 2);
    this.L.push({ g: 'ri', x: xBase - 11, y: yBase, r: rnd(-0.14, 0.14), h: 30, row: rowIdx });
    this.L.push({ g: 'n', x: xBase + 11, y: yBase + rnd(-2, 2), r: rnd(-0.14, 0.14), h: 28, row: rowIdx });
    if (!quiet) this.rope.kick(59, 320, 32);
  }
  clear() {
    const was = this.n; this.n = 0;
    for (const l of this.L) this.toss(l.g, l.x, l.y + 18, l.h, (l.x - 59) * 6 + rnd(-110, 110), -360 - rnd(0, 220), rnd(-6, 6), { life: 0.85 });
    this.L = []; this.a.v += this.side * 10; this.rope.kick(59, -420, 44);
    if (was) { sfx('whoosh', 0.7, 1.05); this.puff(22, -6, -90, -28, 30); this.puff(96, -6, 90, -28, 30); }
    else sfx('switch', 0.35, 1.2);
    this.emit('open', { count: was }); wake(this);
  }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 106, 26, (x) => this.rope.at(x)); box(g, p, 4.8);
    g.save(); g.clip(p); dots(g, 0, 0, W, 106, (x, y) => clamp(((y - 52) * 0.9 + (x - 52) * 0.4) / 56)); g.restore(); edge(g, p);
    g.save(); g.translate(W / 2, 52); g.rotate(this.a.x * 0.08);
    g.beginPath(); g.arc(0, 18.5, 6.2, 0, TAU); g.fillStyle = INK; g.fill();
    g.fillStyle = PAPER; g.fill(this.BELL);
    g.save(); g.clip(this.BELL); dots(g, 2, -26, 26, 15, (x, y) => 0.46 * ((x + 2) / 26)); g.restore();
    g.strokeStyle = INK; g.lineWidth = 3.6; g.stroke(this.BELL); g.restore();
    if (this.n > 0) {
      g.fillStyle = INK; g.beginPath(); g.arc(W - 14, 14, 14, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.font = '900 12px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(this.n), W - 14, 14);
    }
    if (this.L.length) {
      const list = [];
      for (const l of this.L) put(list, l.g, l.x + this.lean.x * (0.08 + l.row * 0.08), l.y + this.rope.at(59) * 0.5, l.h, { r: l.r });
      letters(g, list, 3);
    } this.loose(); this.marks('arcs', 'puff');
  }
}
define('impact-bell', ImpactBell);
})();

/* === copy === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactCopy extends CanvasStage {
  static css = `:host{width:200px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 14px}`;
  bleed = [240, 220, 240, 140];
  html() { return '<button type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span class="zi-lbl"><slot>Copy</slot></span></button>'; }
  setup() {
    this.btn = this.$('button'); this.txt = this.$('.zi-lbl');
    this.off = this.spring(4.4, 900, 34); this.pop = this.spring(1, 450, 14);
    this.rope = new ElasticBand(this.W || 240, 24);
    this.tone = this.spring(0, 180, 18); this.copied = 0; this.orig = this.textContent.trim() || 'Copy';
    this.btn.addEventListener('pointerdown', () => { wake(this); this.off.to = 0.8; wake(this); });
    for (const k of ['pointerup','pointerleave','pointercancel']) this.btn.addEventListener(k, () => { this.off.to = 4.4; wake(this); });
    this.btn.addEventListener('click', async () => {
      wake(this);
      const val = this.attr('text', this.orig);
      try { await navigator.clipboard.writeText(val); } catch {}
      this.copied = 1.3; this.tone.x = 1; this.tone.to = 0; this.pop.v += 2.6;
      this.rope.dent(this.W / 2, 520, 42);
      if (this.txt) this.txt.textContent = 'Copied!';
      sfx('snap', 0.85, 1.05); sfx('kira', 0.45, 1.15);
      this.star(this.W - 14, -6, 19);
      this.ticks(this.W / 2, 2, 44, 7);
      this.chips(this.W / 2, 4, 6, 0.78);
      this.puff(-6, 44, -52, -16, 26); this.puff(this.W + 6, 44, 52, -16, 26);
      this.slamWord('\u30d1\u30c1\u30c3', this.W / 2, 6, 56, { bend: (x) => this.rope.at(x), onLand: (s, i) => { this.rope.dent(s.x, 380, 32); if (i === 0) sfx('don', 0.35, 1.2); } });
      this.emit('copy', { text: val });
      wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) {
    if (this.copied > 0 && (this.copied -= dt) <= 0) this.txt.textContent = this.orig;
    return this.rope.step(dt) || this.copied > 0;
  }
  paint(g) {
    const W = this.W, off = this.off.x, dx = 4.4 - off, dy = 4.4 - off;
    g.save(); g.translate(W / 2 + dx, 27 + dy); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 16, (x) => this.rope.at(x));
    comicBox(g, p, off);
    g.save(); g.clip(p);
    if (this.tone.x > 0.04) { g.fillStyle = ZImpact.accent; g.globalAlpha = clamp(this.tone.x * 0.85); g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, W, 54, (x, y) => this.tone.x * (y / 54)); }
    else { halftone(g, W * 0.52, 0, W, 54, (x, y) => 0.36 * (x / W + y / 54 - 0.85) * 2.2); }
    g.restore();
    comicEdge(g, p); g.restore();
      
  }
}
define('impact-copy', ImpactCopy);
})();

/* === hold-confirm === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactHoldConfirm extends CanvasStage {
  static css = `:host{width:220px;height:56px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:18px;display:grid;place-items:center}`;
  bleed = [260, 260, 260, 160];
  html() { return '<button type="button"><span class="zi-lbl"><slot>Hold to Fire</slot></span></button>'; }
  setup() {
    this.btn = this.$('button'); this.txt = this.$('.zi-lbl'); this.base = this.textContent.trim() || 'Hold to Fire';
    this.p = 0; this.held = false; this.done = 0; this.lastLabel = '';
    this.pop = this.spring(1, 460, 14); this.rope = new ElasticBand(this.W || 240, 24);
    const setLbl = (s) => { if (this.lastLabel !== s) { this.lastLabel = s; this.txt.textContent = s; } };
    this._setLbl = setLbl;
    const down = (e) => {
      if (e.button && e.button !== 0) return;
      wake(this); this.held = true; this.done = 0; this.holdStart = performance.now();
      try { if (e.pointerId !== undefined) this.btn.setPointerCapture(e.pointerId); } catch {}
      this.emit('hold', { started: true }); wake(this);
    };
    const up = (e) => {
      if (!this.held) return;
      this.held = false;
      try { if (e?.pointerId !== undefined) this.btn.releasePointerCapture(e.pointerId); } catch {}
      wake(this);
    };
    this._up = up;
    this.btn.addEventListener('pointerdown', down);
    this.btn.addEventListener('pointerup', up);
    this.btn.addEventListener('pointercancel', up);
    this.btn.addEventListener('lostpointercapture', up);
    this.btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down({}); } });
    this.btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up({}); });
  }
  _in() { window.addEventListener('pointerup', this._up); }
  _out() { window.removeEventListener('pointerup', this._up); }
  sized() { this.rope.span(this.W); }
  _fire() {
    this.done = 1.2; this.p = 0; this.held = false; this.pop.v += 3.6;
    this.rope.dent(this.W / 2, 760, 48);
    hum('rumble', 0);
    sfx('boom', 0.9, 1); sfx('don', 0.75, 1.05);
    this.burst(this.W / 2, 28, 92);
    this.puff(-8, 44, -68, -22, 42); this.puff(this.W + 8, 44, 68, -22, 42);
    this.chips(this.W / 2, 10, 10, 1.0);
    this.slamWord('\u30c9\u30f3!', this.W / 2, 8, 72, { bend: (x) => this.rope.at(x), hold: 0.52 });
    this._setLbl('SMASHED!');
    this.emit('confirm', { fired: true });
  }
  step(dt) {
    if (this.held) {
      this.p = clamp((performance.now() - (this.holdStart || performance.now())) / 900);
      this.tremble = this.p * 2.5;
      hum('rumble', 0.65 * this.p, 0.8 + 0.45 * this.p);
      if ((this._gt = (this._gt || 0) + dt) > 0.24 && this.p > 0.15 && this.p < 0.96) {
        this._gt = 0; this.toss('go', rnd(28, this.W - 28), 6, 30 + this.p * 24, rnd(-50, 50), -220, rnd(-2.2, 2.2), { life: 0.55, pop: true });
      }
      this._setLbl(Math.round(this.p * 100) + '%');
      if (this.p >= 1) this._fire();
    } else {
      hum('rumble', 0);
      this.p = Math.max(0, this.p - dt * 2.4); this.tremble = 0;
      if (this.done <= 0) this._setLbl(this.base);
    }
    if (this.done > 0) { this.done = Math.max(0, this.done - dt); if (this.done === 0) this._setLbl(this.base); }
    return this.rope.step(dt) || this.held || this.p > 0 || this.done > 0;
  }
  paint(g) {
    const W = this.W, j = this.held ? this.p * 2.2 : 0, t = ZImpact.clock;
    g.save(); g.translate(W / 2 + Math.sin(t * 77) * j, 28 + Math.cos(t * 63) * j); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -28);
    const p = slab(0, 0, W, 56, 18, (x) => this.rope.at(x));
    comicBox(g, p, this.held ? 1.8 : 4.6);
    g.save(); g.clip(p);
    if (this.p > 0.01 || this.done > 0) {
      g.fillStyle = ZImpact.accent; g.fillRect(0, 0, W * (this.done > 0 ? 1 : this.p), 56);
      halftone(g, 0, 0, W * (this.done > 0 ? 1 : this.p), 56, (x, y) => 0.62 * (y / 56 + 0.1));
    } else {
      halftone(g, W * 0.56, 0, W, 56, (x, y) => 0.36 * (x / W + y / 56 - 0.9) * 2.2);
    }
    g.restore();
    comicEdge(g, p); g.restore();
     
  }
}
define('impact-hold-confirm', ImpactHoldConfirm);
})();

/* === split-btn === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactSplitBtn extends CanvasStage {
  static css = `:host{width:236px;height:52px}.wrap{position:relative;z-index:2;display:grid;grid-template-columns:1fr 48px;height:52px}.main,.arr{height:52px;font-weight:800;font-size:15px}.arr{border-left:3px solid ${INK}}.menu{position:absolute;left:0;right:0;top:60px;background:${PAPER};border:3px solid ${INK};border-radius:14px;box-shadow:4px 4px 0 ${ZImpact.accent};padding:5px;display:grid;gap:3px;z-index:40}.menu[hidden]{display:none}.it{padding:8px 10px;border-radius:9px;text-align:left;font-weight:700;font-size:14px}.it:hover{background:${ZImpact.accent}}`;
  bleed = [180, 140, 180, 220];
  html() {
    return '<div class="wrap"><button class="main" type="button" id="go">Publish</button><button class="arr" type="button" id="tg" aria-label="Options">&#9662;</button><div class="menu" id="m" hidden><button class="it" type="button">Publish live</button><button class="it" type="button">Save draft</button><button class="it" type="button">Schedule</button></div></div>';
  }
  setup() {
    this.open = false; this.pop = this.spring(1, 480, 15); this.rope = new ElasticBand(this.W || 240, 24);
    const m = this.$('#m'), goBtn = this.$('#go');
    goBtn.addEventListener('click', () => { wake(this); this.pop.v += 2.5; this.rope.dent(90, 480, 44); sfx('don', 0.65, 1.05); this.puff(-6, 44, -46, -14, 24); this.chips(90, 6, 4, 0.65); this.ticks(90, 4, 34, 6); this.slamWord('\u30c9\u30f3!', 92, 6, 58, { bend: (x) => this.rope.at(x) }); this.emit('action', { label: goBtn.textContent }); wake(this); });
    this.$('#tg').addEventListener('click', () => { wake(this); this.open = !this.open; m.hidden = !this.open; m.style.boxShadow = '4px 4px 0 ' + ZImpact.accent; sfx('paka', 0.65, this.open ? 1 : 1.15); this.ticks(this.W - 24, 26, 30, 7); this.slamWord(this.open ? '\u30d1\u30ab\u30c3' : '\u30d1\u30bf\u30f3', this.W - 44, 4, 46, { hold: 0.36 }); this.emit('toggle', { open: this.open }); wake(this); });
    this.root.querySelectorAll('.it').forEach((b) => b.addEventListener('click', () => { goBtn.textContent = b.textContent; this.open = false; m.hidden = true; sfx('switch', 0.6, 1.1); this.slamWord('\u30ab\u30c1\u30c3', 92, 4, 46, { hold: 0.32 }); this.emit('select', { label: b.textContent }); wake(this); }));
    this._off = (e) => { if (!e.composedPath().includes(this)) { this.open = false; m.hidden = true; } };
  }
  _in() { document.addEventListener('pointerdown', this._off, true); }
  _out() { document.removeEventListener('pointerdown', this._off, true); }
  sized() { this.rope.span(this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x));
    comicBox(g, p, 4.4);
    g.save(); g.clip(p); halftone(g, 0, 0, W, 52, (x, y) => 0.35 * (y / 52)); g.restore();
    comicEdge(g, p); g.restore();
    
  }
}
define('impact-split-btn', ImpactSplitBtn);
})();

/* === fab === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactFab extends CanvasStage {
  static css = `:host{width:190px;height:86px;display:inline-flex;align-items:center;justify-content:center}.core{position:relative;z-index:3;width:58px;height:58px;border-radius:50%;font-size:26px;font-weight:900;display:grid;place-items:center}.orb{position:absolute;z-index:2;width:40px;height:40px;border-radius:50%;background:${PAPER};border:3px solid ${INK};box-shadow:3px 3px 0 ${ZImpact.accent};font-size:13px;font-weight:800;display:grid;place-items:center;transition:transform .26s cubic-bezier(.25,1.55,.4,1),opacity .18s;opacity:0;pointer-events:none}.orb.on{opacity:1;pointer-events:auto}`;
  bleed = [180, 170, 180, 150];
  html() { return '<div style="position:relative;width:58px;height:58px;display:grid;place-items:center"><button class="orb" data-a="New" type="button" style="left:9px;top:9px">N</button><button class="orb" data-a="Pin" type="button" style="left:9px;top:9px">P</button><button class="orb" data-a="Go" type="button" style="left:9px;top:9px">G</button><button class="core" id="c" type="button" aria-label="Open menu">+</button></div>'; }
  setup() {
    this.open = false; this.pop = this.spring(1, 500, 14);
    const orbs = [...this.root.querySelectorAll('.orb')];
    const dirs = [[-64, -18], [0, -64], [64, -18]];
    const draw = () => {
      this.$('#c').textContent = this.open ? '\u00d7' : '+';
      orbs.forEach((o, i) => { o.classList.toggle('on', this.open); o.style.transform = this.open ? `translate(${dirs[i][0]}px,${dirs[i][1]}px)` : 'translate(0,0) scale(.4)'; });
    };
    this.$('#c').addEventListener('click', () => {
      wake(this); this.open = !this.open; this.pop.v += 3;
      sfx(this.open ? 'pop' : 'swish', 0.75, this.open ? 1 : 1.15);
      this.ticks(this.W / 2, 43, 42, 7);
      if (this.open) { this.puff(this.W / 2 - 28, 66, -48, -12, 22); this.puff(this.W / 2 + 28, 66, 48, -12, 22); this.slamWord('\u30dd\u30f3!', this.W / 2, 4, 54, { hold: 0.38 }); }
      else { this.lines(this.W / 2, 43, -1, 58); }
      draw(); this.emit('toggle', { open: this.open }); wake(this);
    });
    orbs.forEach((o) => o.addEventListener('click', () => {
      sfx('kira', 0.65, 1.1); this.star(this.W / 2, 8, 18); this.chips(this.W / 2, 26, 5, 0.7);
      this.slamWord('\u30ad\u30e9\u30c3', this.W / 2, 2, 46, { hold: 0.36 });
      this.open = false; draw(); this.emit('pick', { action: o.dataset.a }); wake(this);
    }));
  }
  paint(g) {
    const cx = this.W / 2, cy = 43, r = 29 * this.pop.x;
    const p = slab(cx - r, cy - r, r * 2, r * 2, r);
    comicBox(g, p, 4.4);
    g.save(); g.clip(p); if (this.open) { g.fillStyle = ZImpact.accent; g.fill(p); } halftone(g, cx - r, cy - r, cx + r, cy + r, (x, y) => 0.45 * ((y - (cy - r)) / (r * 2))); g.restore();
    comicEdge(g, p);
    
  }
}
define('impact-fab', ImpactFab);
})();

/* === undo-btn === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactUndoBtn extends CanvasStage {
  static css = `:host{width:170px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:16px}`;
  bleed = [220, 140, 220, 130];
  html() { return '<button type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg><span class="zi-lbl">Undo <span id="n">3</span></span></button>'; }
  setup() {
    this.left = 3; this.off = this.spring(4.2, 900, 32); this.sh = this.spring(0, 620, 18);
    this.$('button').addEventListener('click', () => {
      wake(this);
      if (this.left <= 0) this.left = 3; else this.left--;
      this.$('#n').textContent = this.left;
      this.sh.x = -14; this.sh.to = 0;
      sfx('whoosh', 0.72, 1.15);
      this.lines(10, 14, -1, 78);
      this.lines(4, 26, -1, 102);
      this.lines(16, 38, -1, 72);
      this.puff(this.W + 4, 42, 54, -14, 26);
      this.chips(this.W / 2, 18, 5, 0.72);
      this.slamWord('\u30b7\u30e5\u30c3', this.W / 2, 4, 52, { dir: -1, from: [65, -24], hold: 0.32 });
      this.emit('undo', { remaining: this.left }); wake(this);
    });
  }
  paint(g) {
    const W = this.W, dx = this.sh.x, p = slab(dx, 0, W, 52, 16);
    comicBox(g, p, this.off.x);
    g.save(); g.clip(p); halftone(g, W * 0.5, 0, W, 52, (x, y) => 0.34 * (x / W + y / 52 - 0.85) * 2.2); g.restore();
    comicEdge(g, p);
     
  }
}
define('impact-undo-btn', ImpactUndoBtn);
})();

/* === download === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactDownload extends CanvasStage {
  static css = `:host{width:210px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:grid;place-items:center}`;
  bleed = [220, 180, 220, 150];
  html() { return '<button type="button"><span class="zi-lbl" id="tx"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg> Download</span></button>'; }
  setup() {
    this.p = 0; this.run = false; this.pop = this.spring(1, 460, 15); this.rope = new ElasticBand(this.W || 240, 24);
    this.$('button').addEventListener('click', () => {
      if (this.run) return;
      wake(this); this.run = true; this.p = 0; sfx('whoosh', 0.55, 0.9); wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) {
    if (!this.run) return this.rope.step(dt);
    this.p = Math.min(1, this.p + dt * 0.92);
    this.$('#tx').textContent = Math.round(this.p * 100) + '%';
    if ((this._gt = (this._gt || 0) + dt) > 0.22 && this.p < 0.95) { this._gt = 0; this.toss('go', this.W * this.p, 12, 24 + this.p * 20, rnd(-30, 30), -180, rnd(-2, 2), { life: 0.45, pop: true }); }
    if (this.p >= 1) {
      this.run = false; this.pop.v += 2.8; this.rope.dent(this.W / 2, 620, 46);
      this.$('#tx').textContent = 'Saved!';
      sfx('pinpon', 0.65, 1.05); this.star(this.W - 14, -4, 18);
      this.puff(-6, 48, -56, -16, 30); this.puff(this.W + 6, 48, 56, -16, 30);
      this.chips(this.W / 2, 46, 7, 0.75);
      this.slamWord('\u30c9\u30b9\u30f3', this.W / 2, 6, 56, { bend: (x) => this.rope.at(x), hold: 0.48 });
      this.emit('complete', { saved: true });
      setTimeout(() => { if (!this.run) this.$('#tx').textContent = '\u2193 Download'; }, 1300);
    }
    return this.rope.step(dt) || this.run;
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 27); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 16, undefined, (x) => this.rope.at(x));
    comicBox(g, p, 4.4);
    if (this.p > 0.01) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fillRect(0, 0, W * this.p, 54); halftone(g, 0, 0, W * this.p, 54, (x, y) => 0.72 * (y / 54)); g.restore(); }
    comicEdge(g, p); g.restore();
     
  }
}
define('impact-download', ImpactDownload);
})();

/* === share === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactShare extends CanvasStage {
  static css = `:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 12px}`;
  bleed = [220, 200, 220, 150];
  html() { return '<button type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span class="zi-lbl" id="tx"><slot>Share Link</slot></span></button>'; }
  setup() {
    this.pop = this.spring(1, 500, 14);
    this.$('button').addEventListener('click', async () => {
      wake(this);
      const url = this.attr('url', location.href);
      try { await navigator.clipboard.writeText(url); } catch {}
      this.pop.v += 3.2; sfx('pop', 0.75, 1.0); sfx('kira', 0.5, 1.2);
      this.ticks(this.W / 2, 26, 52, 7);
      this.star(14, -4, 18); this.star(this.W - 14, -6, 20);
      this.burst(this.W / 2, 26, 86);
      this.puff(-6, 42, -52, -16, 26); this.puff(this.W + 6, 42, 52, -16, 26);
      this.chips(this.W / 2, 8, 6, 0.8);
      this.slamWord('\u30d0\u30f3!', this.W / 2, 6, 62, { hold: 0.44 });
      const tx = this.$('#tx'); const old = tx.textContent; tx.textContent = 'Link Copied!';
      setTimeout(() => { tx.textContent = old; }, 1200);
      this.emit('share', { url }); wake(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16);
    comicBox(g, p, 4.4);
    g.save(); g.clip(p); halftone(g, W * 0.52, 0, W, 52, (x, y) => 0.36 * (x / W + y / 52 - 0.88) * 2.2); g.restore();
    comicEdge(g, p); g.restore();
    
  }
}
define('impact-share', ImpactShare);
})();

/* === refresh === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactRefresh extends CanvasStage {
  static css = `:host{width:64px;height:64px}button{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font-size:26px;font-weight:900}`;
  bleed = [150, 150, 150, 150];
  html() { return '<button type="button" aria-label="Reload"><span id="ic" style="display:inline-flex;transition:transform .48s cubic-bezier(.25,1.5,.4,1)"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></span></button>'; }
  setup() {
    this.rot = 0; this.pop = this.spring(1, 500, 14);
    this.$('button').addEventListener('click', () => {
      wake(this); this.rot += 360; this.$('#ic').style.transform = `rotate(${this.rot}deg)`;
      this.pop.v += 3; sfx('swish', 0.72, 1.05); setTimeout(() => sfx('rin', 0.45, 1.2), 260);
      this.ticks(32, 32, 36, 8);
      this.star(56, 4, 16);
      this.puff(-2, 44, -42, -10, 20); this.puff(66, 44, 42, -10, 20);
      this.toss('ku', 14, 6, 30, -85, -240, -4, { life: 0.52, pop: true });
      this.toss('ru', 48, 6, 30, 85, -260, 4, { life: 0.55, pop: true });
      this.emit('refresh', { count: this.rot / 360 }); wake(this);
    });
  }
  paint(g) {
    const r = 30 * this.pop.x;
    const p = slab(32 - r, 32 - r, r * 2, r * 2, r);
    comicBox(g, p, 4.2); g.save(); g.clip(p); halftone(g, 2, 2, 62, 62, (x, y) => 0.42 * (y / 62)); g.restore(); comicEdge(g, p);
    
  }
}
define('impact-refresh', ImpactRefresh);
})();

/* === bookmark === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactBookmark extends CanvasStage {
  static css = `:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:16px}`;
  bleed = [190, 170, 190, 130];
  html() { return '<button type="button" aria-pressed="false"><span class="zi-lbl" id="tx"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Save Note</span></button>'; }
  setup() {
    this.on = false; this.fill = this.spring(0, 260, 20); this.sq = this.spring(1, 520, 14);
    this.$('button').addEventListener('click', (e) => {
      wake(this); this.on = !this.on; this.fill.to = this.on ? 1 : 0; this.sq.x = 0.78;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      this.$('#tx').innerHTML = this.on ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="#0b0b0b" stroke="#0b0b0b" stroke-width="2.2" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Saved' : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Save Note';
      sfx(this.on ? 'switch' : 'drop', 0.7, this.on ? 0.95 : 1.15);
      if (this.on) { this.star(24, -4, 18); this.ticks(this.W / 2, 4, 36, 6); this.chips(this.W / 2, 4, 5, 0.65); this.puff(-4, 44, -44, -14, 22); this.puff(this.W + 4, 44, 44, -14, 22); this.slamWord('\u30ac\u30c1\u30c3', this.W / 2, 6, 54, { hold: 0.42 }); }
      else { this.slamWord('\u30b5\u30c3', this.W / 2, 4, 46, { dir: -1, hold: 0.28 }); }
      this.emit('change', { saved: this.on }); wake(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(1 + (1 - this.sq.x) * 0.2, this.sq.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16);
    comicBox(g, p, 4.4);
    g.save(); g.clip(p);
    if (this.fill.x > 0.02) { g.fillStyle = ZImpact.accent; g.globalAlpha = clamp(this.fill.x); g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, W, 52, (x, y) => this.fill.x * 0.45 * (y / 52)); }
    else { halftone(g, W * 0.54, 0, W, 52, (x, y) => 0.34 * (x / W + y / 52 - 0.88) * 2.2); }
    g.restore();
    comicEdge(g, p); g.restore();
     
  }
}
define('impact-bookmark', ImpactBookmark);
})();

/* === upvote === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactUpvote extends CanvasStage {
  static css = `:host{width:136px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;font-variant-numeric:tabular-nums}`;
  bleed = [150, 170, 150, 120];
  html() { return '<button type="button" aria-pressed="false"><span class="zi-lbl"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l9 14H3z"/></svg> <span id="n">42</span></span></button>'; }
  setup() {
    this.on = false; this.n = Number(this.attr('value', 42)); this.$('#n').textContent = this.n;
    this.hop = this.spring(0, 560, 15);
    this.$('button').addEventListener('click', (e) => {
      wake(this); this.on = !this.on; this.n += this.on ? 1 : -1;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      this.$('#n').textContent = this.n;
      this.hop.v = this.on ? -280 : 120;
      sfx(this.on ? 'poko' : 'drop', 0.72, this.on ? 1.1 : 0.9);
      if (this.on) { this.star(this.W / 2, -14, 16); this.ticks(this.W / 2, 4, 34, 6); this.puff(12, 6, -42, -14, 20); this.puff(this.W - 12, 6, 42, -14, 20); this.slamWord('\u30dd\u30b3', this.W / 2, 2, 48, { hold: 0.36 }); }
      else { this.toss('pe', this.W / 2, 44, 32, -40, 120, -2, { life: 0.45, pop: true }); }
      this.emit('vote', { count: this.n, voted: this.on }); wake(this);
    });
  }
  paint(g) {
    const W = this.W, dy = this.hop.x * 0.08;
    const p = slab(0, dy, W, 52, 16);
    comicBox(g, p, 4.2);
    if (this.on) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 0, W, 52, (x, y) => 0.48 * (y / 52)); g.restore(); }
    comicEdge(g, p); 
  }
}
define('impact-upvote', ImpactUpvote);
})();

/* === search === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactSearch extends CanvasStage {
  static css = `:host{width:290px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:36px 1fr 40px;align-items:center;height:52px;padding:0 6px}input{height:40px;font-size:15px;font-weight:700;padding:0 4px}.cl{width:34px;height:34px;border-radius:50%;font-weight:900;font-size:16px}.cl[hidden]{display:none}`;
  bleed = [160, 140, 160, 120];
  html() { return '<div class="row"><span style="display:grid;place-items:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></span><input type="search" id="q" placeholder="' + esc(this.attr('placeholder', 'Search...')) + '"><button class="cl" id="cl" type="button" hidden>&#215;</button></div>'; }
  setup() {
    this.rope = new ElasticBand(this.W || 240, 24);
    const q = this.$('#q'), cl = this.$('#cl');
    q.addEventListener('input', () => {
      wake(this); cl.hidden = !q.value; const cx = 40 + Math.min(200, q.value.length * 14);
      this.rope.dent(cx, 280, 28);
      this.toss((this._a = (this._a || 0) + 1) & 1 ? 'ka' : 'ta', cx, 10, 28, rnd(-65, 65), -240, rnd(-2.5, 2.5), { life: 0.48, pop: true });
      this.ticks(cx, 4, 12, 4, 10);
      sfx('key', 0.45, rnd(0.95, 1.15)); this.emit('input', { value: q.value }); wake(this);
    });
    cl.addEventListener('click', () => {
      q.value = ''; cl.hidden = true; q.focus(); this.rope.dent(this.W - 20, 520, 36);
      this.lines(this.W - 16, 18, 1, 78); this.lines(this.W - 10, 34, 1, 66);
      sfx('swish', 0.65, 1.2); this.chips(this.W/2, 20, 5, 0.7);
      this.slamWord('\u30b5\u30c3', this.W - 44, 4, 48, { hold: 0.32 });
      this.emit('input', { value: '' }); wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x));
    comicBox(g, p, 4.2);
    g.save(); g.clip(p); halftone(g, W * 0.62, 0, W, 52, (x, y) => 0.34 * (x / W + y / 52 - 0.92) * 2.2); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-search', ImpactSearch);
})();

/* === password === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactPassword extends CanvasStage {
  static css = `:host{width:280px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:1fr 64px;align-items:center;height:52px;padding:0 8px 0 14px}input{font-size:16px;font-weight:700;height:40px}.ey{font-size:13px;font-weight:800;padding:6px 8px;border:2.4px solid ${INK};border-radius:10px;background:${PAPER}}`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="row"><input type="password" id="pw" value="impact9000" aria-label="Password"><button class="ey" id="ey" type="button">Show</button></div>'; }
  setup() {
    this.show = false; this.sh = this.spring(0, 520, 16);
    this.$('#ey').addEventListener('click', () => {
      wake(this); this.show = !this.show; this.$('#pw').type = this.show ? 'text' : 'password';
      this.$('#ey').textContent = this.show ? 'Hide' : 'Show';
      this.$('#ey').style.background = this.show ? ZImpact.accent : PAPER;
      this.sh.x = 6; this.sh.to = 0; sfx('paka', 0.65, this.show ? 1.15 : 0.9);
      this.ticks(this.W - 36, 26, 26, 7);
      this.puff(this.W + 4, 44, 46, -12, 22);
      this.slamWord(this.show ? '\u30d1\u30ab\u30c3' : '\u30d1\u30bf\u30f3', this.W - 60, 4, 48, { hold: 0.36 });
      this.emit('toggle', { visible: this.show }); wake(this);
    });
  }
  paint(g) {
    const W = this.W, p = slab(0, this.sh.x * 0.4, W, 52, 16);
    comicBox(g, p, 4.2); if (this.show) { g.save(); g.clip(p); halftone(g, 0, 0, W, 52, (x, y) => 0.32 * (x / W)); g.restore(); } comicEdge(g, p);
    
  }
}
define('impact-password', ImpactPassword);
})();

/* === textarea === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactTextarea extends CanvasStage {
  static css = `:host{width:290px;height:108px}textarea{position:relative;z-index:2;width:100%;height:78px;padding:12px 14px 4px;border:0;background:transparent;font:700 14.5px/1.35 ${FONT};resize:none;outline:none}.cnt{position:relative;z-index:2;text-align:right;font-size:12px;font-weight:800;padding:2px 14px 6px;color:#555}`;
  bleed = [150, 140, 150, 120];
  html() { return '<textarea id="ta" placeholder="Write impact notes...">Drop manga SFX here!</textarea><div class="cnt" id="cn">20 / 160</div>'; }
  setup() {
    this.rope = new ElasticBand(this.W || 240, 24);
    const ta = this.$('#ta'), cn = this.$('#cn');
    ta.addEventListener('input', () => {
      wake(this); const n = ta.value.length; cn.textContent = n + ' / 160';
      const hx = 24 + (n * 19) % Math.max(40, this.W - 48);
      this.rope.dent(hx, 260, 34); sfx('key', 0.42, rnd(0.92, 1.15));
      this.toss(n % 2 ? 'ka' : 'ta', hx, 8, 26 + Math.min(18, n * 0.6), rnd(-70, 70), -250, rnd(-2.8, 2.8), { life: 0.52, pop: true });
      this.ticks(hx, 4, 12, 4, 10);
      this.emit('input', { length: n }); wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 108, 16, (x) => this.rope.at(x));
    comicBox(g, p, 4.4); comicEdge(g, p);
  }
}
define('impact-textarea', ImpactTextarea);
})();

/* === otp === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactOtp extends CanvasStage {
  static css = `:host{width:236px;height:86px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;height:54px}.row input{width:100%;height:54px;text-align:center;font:900 22px/1 ${FONT}}.ost{position:relative;z-index:2;text-align:center;font-size:12.5px;font-weight:800;margin-top:12px;color:#555}`;
  bleed = [180, 170, 180, 150];
  html() { return '<div class="row">' + [0,1,2,3].map((i) => '<input maxlength="1" inputmode="numeric" aria-label="Digit ' + (i+1) + '">').join('') + '</div><div class="ost" id="st">Try 1234</div>'; }
  setup() {
    this.ok = false; this.bad = 0; this.ins = [...this.root.querySelectorAll('input')];
    const check = () => {
      const code = this.ins.map((x) => x.value).join('');
      if (code.length < 4) return;
      if (code === this.attr('code', '1234')) {
        this.ok = true; this.$('#st').textContent = 'UNLOCKED!';
        sfx('jan', 0.8, 1); sfx('pinpon', 0.7, 1.05);
        this.burst(this.W / 2, 27, 88); this.star(16, -4, 18); this.star(this.W - 16, -4, 18);
        this.puff(-6, 42, -52, -14, 28); this.puff(this.W + 6, 42, 52, -14, 28);
        this.chips(this.W / 2, 8, 7, 0.82);
        this.slamWord('\u30b8\u30e3\u30fc\u30f3!', this.W / 2, 4, 58, { hold: 0.5 });
        this.emit('unlock', { code });
      } else {
        this.ok = false; this.bad = 0.5; this.$('#st').textContent = 'Wrong code!';
        sfx('buzz', 0.7, 1); this.chips(this.W / 2, 52, 7, 0.68);
        this.slamWord('\u30d6\u30d6\u30fc!', this.W / 2, 4, 52, { hold: 0.42 });
        setTimeout(() => { this.ins.forEach((x) => x.value = ''); this.ins[0].focus(); }, 420);
        this.emit('error', { code });
      }
      wake(this);
    };
    this.ins.forEach((el, i) => el.addEventListener('input', () => {
      wake(this); el.value = el.value.replace(/[^0-9]/g, '').slice(0, 1);
      sfx('key', 0.55, 0.95 + i * 0.08);
      if (el.value) { this.toss(i % 2 ? 'po' : 'pi', 28 + i * 58, 6, 28, rnd(-40, 40), -210, rnd(-2.2, 2.2), { life: 0.45, pop: true }); this.ticks(28 + i * 58, 4, 16, 4, 10); }
      if (el.value && this.ins[i + 1]) this.ins[i + 1].focus();
      check(); wake(this);
    }));
  }
  step(dt) { if (this.bad > 0) this.bad = Math.max(0, this.bad - dt); return this.bad > 0; }
  paint(g) {
    const W = this.W, bw = (W - 30) / 4, sx = this.bad > 0 ? Math.sin(ZImpact.clock * 85) * 6 : 0;
    for (let i = 0; i < 4; i++) {
      const p = slab(i * (bw + 10) + sx, 0, bw, 54, 12);
      comicBox(g, p, 3.8);
      if (this.ok) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 0, W, 54, (x, y) => 0.45 * (y / 54)); g.restore(); }
      comicEdge(g, p);
    }
     
  }
}
define('impact-otp', ImpactOtp);
})();

/* === tags === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactTags extends CanvasStage {
  static css = `:host{width:300px;min-height:56px}.wrap{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;align-items:center}.tg{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border:2.4px solid ${INK};border-radius:999px;background:${ZImpact.accent};font-size:13px;font-weight:800;cursor:pointer}.wrap input{flex:1;min-width:72px;font-size:14px;font-weight:700}`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="wrap" id="w"><input id="in" placeholder="Add tag + Enter"></div>'; }
  setup() {
    this.tags = ['comic', 'sfx'];
    const w = this.$('#w'), inp = this.$('#in');
    const draw = () => {
      w.querySelectorAll('.tg').forEach((n) => n.remove());
      this.tags.forEach((t, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tg'; b.textContent = t + ' \u00d7';
        b.style.background = ZImpact.accent;
        b.onclick = () => { wake(this); this.tags.splice(i, 1); sfx('swish', 0.6, 1.2); this.chips(60 + i * 44, 18, 4, 0.65); this.puff(60 + i * 44, 12, 30, -14, 18); this.slamWord('\u30b5\u30c3', 60 + i * 44, 2, 42, { hold: 0.28 }); draw(); this.emit('change', { tags: this.tags }); wake(this); };
        w.insertBefore(b, inp);
      });
      requestAnimationFrame(() => { this._size?.(); wake(this); });
    };
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim()) {
        e.preventDefault(); wake(this); this.tags.push(inp.value.trim().slice(0, 14)); inp.value = '';
        sfx('don', 0.55, 1.2); this.ticks(this.W / 2, 0, 32, 7); this.chips(this.W / 2, 2, 4, 0.6); this.slamWord('\u30d0\u30f3!', this.W / 2, 2, 52, { hold: 0.38 }); draw(); this.emit('change', { tags: this.tags }); wake(this);
      }
    });
    draw();
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(54, this.H), 16); comicBox(g, p, 4.2); comicEdge(g, p);   }
}
define('impact-tags', ImpactTags);
})();

/* === radio === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactRadio extends CanvasStage {
  static css = `:host{width:220px;height:126px}.ls{position:relative;z-index:2;display:grid;gap:6px}.op{display:flex;align-items:center;gap:12px;height:36px;padding-left:44px;font-weight:800;font-size:15px;text-align:left}`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="ls">' + ['Manga Ink','Speed Lines','Halftone'].map((t, i) => '<button class="op" type="button" data-i="' + i + '" role="radio">' + t + '</button>').join('') + '</div>'; }
  setup() {
    this.sel = 0; this.y = this.spring(18, 420, 22); this.sq = this.spring(1, 560, 14);
    this.root.querySelectorAll('.op').forEach((b) => b.addEventListener('click', () => {
      wake(this); this.sel = Number(b.dataset.i); this.y.to = 18 + this.sel * 42; this.sq.x = 0.65;
      sfx('switch', 0.65, 1.05 + this.sel * 0.08);
      this.ticks(18, 18 + this.sel * 42, 24, 7);
      this.puff(-6, 18 + this.sel * 42, -38, -10, 18);
      this.slamWord('\u30ab\u30c1\u30c3', 118, 6 + this.sel * 28, 44, { hold: 0.34 });
      this.emit('change', { value: this.sel, label: b.textContent }); wake(this);
    }));
  }
  paint(g) {
    for (let i = 0; i < 3; i++) {
      const cy = 18 + i * 42, p = slab(3, cy - 14, 28, 28, 14);
      comicBox(g, p, i === this.sel ? 3.2 : 1.6);
      if (i === this.sel) { g.save(); g.clip(p); halftone(g, 3, cy - 14, 31, cy + 14, (x, y) => 0.65 * (y / (cy + 14))); g.restore(); }
      comicEdge(g, p);
    }
    const ry = this.y.x, s = this.sq.x;
    g.save(); g.translate(17, ry); g.scale(1 + (1 - s) * 0.4, s); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 7.5, 0, TAU); g.fill(); g.restore();
    
  }
}
define('impact-radio', ImpactRadio);
})();

/* === switch-group === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactSwitchGroup extends CanvasStage {
  static css = `:host{width:260px;height:132px}.rows{position:relative;z-index:2;display:grid;gap:6px;padding:12px 14px}.rw{display:flex;justify-content:space-between;align-items:center;height:30px;font-weight:800;font-size:14.5px}.sw{width:54px;height:26px;border-radius:999px;border:2.6px solid ${INK};background:${PAPER};position:relative;transition:background .15s}.sw i{position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:${INK};transition:transform .2s cubic-bezier(.25,1.5,.4,1)}.sw.on i{transform:translateX(26px)}`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="rows">' + [['Shake FX',true],['Halftone',true],['Sound',false]].map(([l,v],i) => '<div class="rw"><span>' + l + '</span><button class="sw' + (v?' on':'') + '" type="button" data-i="' + i + '" aria-pressed="' + v + '"><i></i></button></div>').join('') + '</div>'; }
  setup() {
    this.state = [true, true, false];
    const btns = [...this.root.querySelectorAll('.sw')];
    const sync = () => btns.forEach((b, i) => { b.classList.toggle('on', this.state[i]); b.style.background = this.state[i] ? ZImpact.accent : PAPER; });
    btns.forEach((b, i) => b.addEventListener('click', () => {
      wake(this); this.state[i] = !this.state[i]; sync();
      sfx('switch', 0.65, this.state[i] ? 1.1 : 0.85);
      this.ticks(this.W - 34, 24 + i * 36, 22, 5, 11);
      this.slamWord(this.state[i] ? '\u30ab\u30c1\u30c3' : '\u30dd\u30b3', this.W - 44, 12 + i * 28, 42, { hold: 0.3 });
      this.emit('change', { index: i, on: this.state[i] }); wake(this);
    }));
    sync();
  }
  paint(g) { const p = slab(0, 0, this.W, 132, 18); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-switch-group', ImpactSwitchGroup);
})();

/* === segmented === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactSegmented extends CanvasStage {
  static css = `:host{width:270px;height:48px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(3,1fr);height:48px}.row button{font-weight:800;font-size:14.5px}`;
  bleed = [160, 120, 160, 120];
  html() { return '<div class="row">' + ['Low','Med','Max'].map((t,i) => '<button type="button" data-i="' + i + '">' + t + '</button>').join('') + '</div>'; }
  setup() {
    this.i = 1; this.x = this.spring(90, 420, 22);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); const n = Number(b.dataset.i); const dir = n > this.i ? 1 : -1;
      this.i = n; this.x.to = n * (this.W / 3);
      sfx('swish', 0.65, 1 + n * 0.08);
      const tx = this.x.to + this.W / 6;
      this.lines(tx - dir * 24, 14, dir, 74); this.lines(tx - dir * 16, 24, dir, 96); this.lines(tx - dir * 24, 34, dir, 70);
      this.ticks(tx, 24, 28, 5, 11);
      this.slamWord('\u30b7\u30e5\u30c3', tx, 2, 48, { dir, from: [-dir * 45, -18], hold: 0.32 });
      this.emit('change', { index: n, label: b.textContent }); wake(this);
    }));
  }
  sized() { this.x.to = this.i * (this.W / 3); }
  paint(g) {
    const W = this.W, sw = W / 3, p = slab(0, 0, W, 48, 16);
    comicBox(g, p, 4.2);
    const pill = slab(this.x.x + 4, 4, sw - 8, 40, 12);
    g.fillStyle = ZImpact.accent; g.fill(pill); g.save(); g.clip(pill); halftone(g, this.x.x, 4, this.x.x + sw, 44, (x, y) => 0.45 * (y / 44)); g.restore(); comicEdge(g, pill, 2.5);
    comicEdge(g, p); 
  }
}
define('impact-segmented', ImpactSegmented);
})();

/* === date-pill === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactDatePill extends CanvasStage {
  static css = `:host{width:240px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:46px 1fr 46px;align-items:center;height:52px;text-align:center;font-weight:900;font-size:15px}.row button{height:48px;font-size:20px;font-weight:900}`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="row"><button id="p" type="button" aria-label="Prev day">&lsaquo;</button><span id="lb">Dec 25, 2026</span><button id="n" type="button" aria-label="Next day">&rsaquo;</button></div>'; }
  setup() {
    this.dt = new Date(2026, 11, 25); this.hop = this.spring(0, 560, 16);
    const fmt = () => this.dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const bump = (dir) => {
      wake(this); this.dt.setDate(this.dt.getDate() + dir); this.$('#lb').textContent = fmt();
      this.hop.v = dir * 140; sfx('tick', 0.75, dir > 0 ? 1.15 : 0.9);
      this.lines(dir > 0 ? this.W + 10 : -10, 26, dir, 64);
      this.ticks(this.W / 2, 26, 30, 5, 11);
      this.slamWord('\u30ab\u30c1\u30c3', this.W / 2, 4, 46, { dir, hold: 0.3 });
      this.emit('change', { date: fmt() }); wake(this);
    };
    this.$('#p').onclick = () => bump(-1); this.$('#n').onclick = () => bump(1);
  }
  paint(g) { const p = slab(this.hop.x * 0.04, 0, this.W, 52, 16); comicBox(g, p, 4.2); comicEdge(g, p); }
}
define('impact-date-pill', ImpactDatePill);
})();

/* === color-swatch === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactColorSwatch extends CanvasStage {
  static css = `:host{width:272px;height:56px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:10px;height:56px}.sw{width:34px;height:34px;border-radius:50%;border:3px solid ${INK};box-shadow:2.5px 2.5px 0 ${INK};transition:transform .16s cubic-bezier(.25,1.5,.4,1)}.sw.on{transform:translateY(-5px) scale(1.12)}`;
  bleed = [150, 140, 150, 120];
  html() {
    const cols = ['#FFD900','#FF5A36','#FF4095','#38BDF8','#22C55E','#A855F7'];
    return '<div class="row">' + cols.map((c,i) => '<button class="sw' + (i===0?' on':'') + '" type="button" data-c="' + c + '" style="background:' + c + '" aria-label="Accent ' + c + '"></button>').join('') + '</div>';
  }
  setup() {
    const sws = [...this.root.querySelectorAll('.sw')];
    sws.forEach((b) => b.addEventListener('click', () => {
      wake(this); const c = b.dataset.c;
      ZImpact.accent = c;
      sws.forEach((x) => x.classList.toggle('on', x === b));
      sfx('don', 0.65, 1.15);
      this.burst(b.offsetLeft + 17, 28, 72);
      this.star(b.offsetLeft + 17, -4, 19);
      this.puff(-6, 46, -48, -14, 24); this.puff(this.W + 6, 46, 48, -14, 24);
      this.chips(b.offsetLeft + 17, 10, 5, 0.78);
      this.slamWord('\u30c9\u30f3!', this.W / 2, 4, 58, { hold: 0.42 });
      // Wake every active Impact control to repaint with the new second ink!
      if (ZImpact.live) document.querySelectorAll('*').forEach((el) => { if (el._render && el.cv) wake(el); });
      window.dispatchEvent(new CustomEvent('impact-ink', { detail: { color: c } }));
      this.emit('change', { color: c }); wake(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, 56, 18); comicBox(g, p, 4.2); comicEdge(g, p);  }
}
define('impact-color-swatch', ImpactColorSwatch);
})();

/* === meter === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactMeter extends CanvasStage {
  static css = `:host{width:260px;height:54px}.hit{position:relative;z-index:2;display:grid;grid-template-columns:repeat(8,1fr);gap:5px;height:40px;margin-top:7px}.hit button{height:100%}`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="hit">' + Array.from({length:8},(_,i)=>'<button type="button" data-n="'+(i+1)+'" aria-label="Level '+(i+1)+'"></button>').join('') + '</div>'; }
  setup() {
    this.v = Number(this.attr('value', 5)); this.pop = this.spring(1, 500, 14);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); this.v = Number(b.dataset.n); this.pop.v += 2.2;
      sfx('tick', 0.65, 0.8 + this.v * 0.08);
      const bx = (this.v - 0.5) * (this.W / 8);
      this.ticks(bx, 20, 22, 5, 10); this.chips(bx, 18, 3, 0.55);
      if (this.v === 8) { sfx('boom', 0.65, 1.15); this.burst(this.W - 22, 18, 78); this.star(this.W - 14, 2, 20); this.slamWord('\u30c9\u30fc\u30f3', this.W / 2, 4, 56, { hold: 0.44 }); }
      else { this.slamWord('\u30ab\u30c1\u30c3', bx, 6, 42, { hold: 0.3 }); }
      this.emit('change', { value: this.v }); wake(this);
    }));
  }
  paint(g) {
    const W = this.W, bw = (W - 35) / 8;
    for (let i = 0; i < 8; i++) {
      const h = 22 + i * 3.2, y = 48 - h, on = i < this.v;
      const p = slab(i * (bw + 5), y, bw, h, 5);
      comicBox(g, p, on ? 3.5 : 1.5);
      if (on) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, y, W, 48, (x, yy) => 0.55 * (yy / 48)); g.restore(); }
      comicEdge(g, p, 2.6);
    }
    
  }
}
define('impact-meter', ImpactMeter);
})();

/* === speedometer === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactSpeedometer extends CanvasStage {
  static css = `:host{width:190px;height:118px}button{position:absolute;inset:0;z-index:2;font-size:12px;font-weight:800;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px}`;
  bleed = [160, 140, 160, 120];
  html() { return '<button type="button"><span id="lb">Tap to Rev!</span></button>'; }
  setup() {
    this.pct = 0.25; this.ang = this.spring(-Math.PI + 0.25 * Math.PI, 260, 12);
    this.$('button').addEventListener('click', () => {
      wake(this); this.pct = this.pct >= 1 ? 0.15 : Math.min(1, this.pct + 0.22);
      this.ang.to = -Math.PI + this.pct * Math.PI;
      this.$('#lb').textContent = Math.round(this.pct * 100) + ' MPH';
      sfx(this.pct >= 0.95 ? 'boom' : 'whoosh', 0.65, 0.8 + this.pct * 0.6);
      this.lines(95, 28, 1, 56);
      if (this.pct >= 0.95) { this.shake = 0.8; this.burst(95, 48, 84); this.star(162, 20, 20); this.puff(12, 92, -46, -14, 24); this.puff(178, 92, 46, -14, 24); this.chips(95, 18, 7, 0.8); this.slamWord('\u30c9\u30f3!', 95, 6, 62, { hold: 0.46 }); }
      else { this.slamWord('\u30d6\u30fc\u30f3', 95, 6, 46, { hold: 0.34 }); }
      this.emit('change', { speed: Math.round(this.pct * 100) }); wake(this);
    });
  }
  paint(g) {
    const cx = 95, cy = 92, r = 68;
    const bg = slab(12, 8, 166, 98, 22); comicBox(g, bg, 4.4); comicEdge(g, bg);
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, 0); g.strokeStyle = '#d4cec6'; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, this.ang.x); g.strokeStyle = ZImpact.accent; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke();
    const nx = cx + Math.cos(this.ang.x) * (r - 12), ny = cy + Math.sin(this.ang.x) * (r - 12);
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(nx, ny); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke();
    g.beginPath(); g.arc(cx, cy, 8, 0, TAU); g.fillStyle = INK; g.fill();
    
  }
}
define('impact-speedometer', ImpactSpeedometer);
})();

/* === battery === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactBattery extends CanvasStage {
  static css = `:host{width:200px;height:56px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:15px}`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="zl-lbl" id="tx">60%</span></button>'; }
  setup() {
    this.v = Number(this.attr('value', 60)); this.fv = this.spring(this.v, 220, 18);
    this.$('button').addEventListener('click', () => {
      wake(this); this.v = this.v >= 100 ? 20 : this.v + 20; this.fv.to = this.v;
      this.$('#tx').textContent = this.v + '%';
      sfx(this.v === 100 ? 'pinpon' : 'pop', 0.65, 0.8 + this.v / 250);
      this.ticks(this.W - 22, 26, 26, 5, 12);
      if (this.v === 100) { this.burst(this.W / 2, 26, 82); this.star(this.W - 8, -2, 22); this.chips(this.W / 2, 4, 6, 0.78); this.puff(-6, 46, -46, -14, 24); this.puff(this.W + 6, 46, 46, -14, 24); this.slamWord('\u30b8\u30e3\u30fc\u30f3!', this.W / 2, 4, 56, { hold: 0.48 }); }
      else { this.slamWord('\u30d4\u30fc\u30f3', this.W / 2, 4, 46, { hold: 0.34 }); }
      this.emit('change', { charge: this.v }); wake(this);
    });
  }
  paint(g) {
    const p = slab(0, 4, this.W - 14, 48, 12); comicBox(g, p, 4.2);
    const tip = slab(this.W - 13, 18, 10, 20, 4); g.fillStyle = INK; g.fill(tip);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fillRect(0, 4, (this.W - 14) * clamp(this.fv.x / 100), 48);
    halftone(g, 0, 4, (this.W - 14) * clamp(this.fv.x / 100), 52, (x, y) => 0.55 * (y / 52)); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-battery', ImpactBattery);
})();

/* === equalizer === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactEqualizer extends CanvasStage {
  static css = `:host{width:200px;height:78px}button{position:absolute;inset:0;z-index:2}`;
  bleed = [120, 100, 120, 100];
  html() { return '<button type="button" aria-label="Toggle equalizer"></button>'; }
  setup() {
    this.on = true; this.h = [34, 52, 42, 60, 28]; this.ph = 0;
    this.$('button').addEventListener('click', () => { wake(this); this.on = !this.on; sfx('switch', 0.6, this.on ? 1.1 : 0.85); this.ticks(this.W / 2, 24, 34, 6); this.puff(-4, 64, -44, -14, 22); this.puff(this.W + 4, 64, 44, -14, 22); this.slamWord(this.on ? '\u30d3\u30e8\u30f3' : '\u30b5\u30c3', this.W / 2, 6, 48, { hold: 0.36 }); this.emit('toggle', { active: this.on }); wake(this); });
  }
  step(dt) {
    if (this.on) { this.ph += dt * 7; this.h = this.h.map((_, i) => 18 + Math.abs(Math.sin(this.ph + i * 0.9)) * 46); }
    return this.on;
  }
  paint(g) {
    const bw = 28;
    this.h.forEach((h, i) => {
      const x = 14 + i * 36, p = slab(x, 70 - h, bw, h, 6);
      comicBox(g, p, 3.4); g.save(); g.clip(p); g.fillStyle = i % 2 ? ZImpact.accent : PAPER; g.fill(p); halftone(g, x, 70 - h, x + bw, 70, (xx, yy) => 0.55 * (yy / 70)); g.restore(); comicEdge(g, p, 2.6);
    });
  }
}
define('impact-equalizer', ImpactEqualizer);
})();

/* === pitch-pad === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactPitchPad extends CanvasStage {
  static css = `:host{width:230px;height:110px}.pad{position:absolute;inset:0;z-index:2;touch-action:none;cursor:crosshair}`;
  bleed = [120, 120, 120, 100];
  html() { return '<div class="pad" id="pad" role="slider" tabindex="0" aria-label="XY Synth Pad" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"></div>'; }
  setup() {
    this.px = 0.5; this.py = 0.45; this.drag = false;
    const set = (e) => {
      const r = this.getBoundingClientRect();
      this.px = clamp((e.clientX - r.left) / r.width); this.py = clamp((e.clientY - r.top) / r.height);
      sfx('pop', 0.45, 0.7 + this.px * 0.9);
      if ((this._pt = (this._pt || 0) + 1) % 3 === 1) { this.star(this.px * this.W, this.py * 110, 16); this.arcs(this.px * this.W, this.py * 110, 22, 20); this.toss(this.px > 0.5 ? 'pi' : 'po', this.px * this.W, Math.max(8, this.py * 110 - 16), 28, rnd(-45, 45), -190, rnd(-2.5, 2.5), { life: 0.46, pop: true }); }
      this.emit('change', { x: +this.px.toFixed(2), y: +this.py.toFixed(2) }); wake(this);
    };
    const pd = this.$('#pad');
    pd.addEventListener('pointerdown', (e) => { wake(this); this.drag = true; pd.setPointerCapture(e.pointerId); set(e); });
    pd.addEventListener('pointermove', (e) => { if (this.drag) set(e); });
    pd.addEventListener('pointerup', () => { this.drag = false; });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 110, 16); comicBox(g, p, 4.4);
    g.save(); g.clip(p); halftone(g, 0, 0, W, 110, (x, y) => 0.42 * (1 - Math.hypot(x / W - this.px, y / 110 - this.py))); g.restore();
    const cx = this.px * W, cy = this.py * 110;
    g.strokeStyle = INK; g.lineWidth = 2; g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(cx, 6); g.lineTo(cx, 104); g.moveTo(6, cy); g.lineTo(W - 6, cy); g.stroke(); g.setLineDash([]);
    const dot = slab(cx - 10, cy - 10, 20, 20, 10); g.fillStyle = ZImpact.accent; g.fill(dot); comicEdge(g, dot, 2.8);
    comicEdge(g, p); 
  }
}
define('impact-pitch-pad', ImpactPitchPad);
})();

/* === tilt-card === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactTiltCard extends CanvasStage {
  static css = `:host{width:230px;height:112px}.cd{position:relative;z-index:2;height:112px;padding:14px 16px;display:grid;align-content:center;gap:4px;cursor:pointer;transition:transform .16s ease-out}`;
  bleed = [120, 100, 120, 100];
  html() { return '<div class="cd" id="cd"><strong style="font-size:18px">Z-IMPACT #01</strong><span style="font-size:13px;font-weight:700;color:#555">Hover to glint &middot; Click to stamp</span></div>'; }
  setup() {
    this.hx = 0.5; this.hy = 0.5; const cd = this.$('#cd');
    cd.addEventListener('pointermove', (e) => {
      const r = this.getBoundingClientRect();
      this.hx = (e.clientX - r.left) / r.width; this.hy = (e.clientY - r.top) / r.height;
      cd.style.transform = `perspective(380px) rotateY(${(this.hx-0.5)*16}deg) rotateX(${(0.5-this.hy)*12}deg)`;
      wake(this);
    });
    cd.addEventListener('pointerleave', () => { cd.style.transform = ''; wake(this); });
    cd.addEventListener('click', () => { wake(this); sfx('kira', 0.65, 1.15); this.star(this.hx * this.W, this.hy * 112, 22); this.star(this.W - 18, 4, 18); this.ticks(this.hx * this.W, this.hy * 112, 28, 6); this.chips(this.hx * this.W, 10, 5, 0.72); this.puff(-4, 96, -42, -12, 22); this.puff(this.W + 4, 96, 42, -12, 22); this.slamWord('\u30d4\u30ab\u30c3', this.W / 2, 4, 52, { hold: 0.4 }); this.emit('stamp', { x: +this.hx.toFixed(2) }); wake(this); });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 112, 18); comicBox(g, p, 4.8);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.globalAlpha = 0.28; g.fillRect(this.hx * W - 36, 0, 72, 112); g.globalAlpha = 1;
    halftone(g, 0, 0, W, 112, (x, y) => 0.45 * (y / 112) * Math.max(0.25, 1 - Math.abs(x / W - this.hx))); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-tilt-card', ImpactTiltCard);
})();

/* === power-bar === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactPowerBar extends CanvasStage {
  static css = `:host{width:280px;height:52px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:15px}`;
  bleed = [180, 170, 180, 130];
  html() { return '<button type="button"><span class="zl-lbl" id="tx">Tap to Charge!</span></button>'; }
  setup() {
    this.v = 0.2; this.rope = new ElasticBand(this.W || 240, 24);
    this.$('button').addEventListener('click', () => {
      wake(this); this.v = Math.min(1, this.v + 0.16);
      this.rope.dent(this.W * this.v, 480, 32);
      sfx('don', 0.55, 0.85 + this.v * 0.55);
      this.toss('go', this.W * this.v, 6, 26 + this.v * 24, rnd(-45, 45), -210, rnd(-2.2, 2.2), { life: 0.48, pop: true });
      this.ticks(this.W * this.v, 6, 22, 5, 11);
      if (this.v >= 1) {
        sfx('boom', 0.85, 1); this.burst(this.W / 2, 26, 92);
        this.puff(-8, 44, -64, -20, 38); this.puff(this.W + 8, 44, 64, -20, 38);
        this.chips(this.W / 2, 8, 10, 0.98);
        this.slamWord('\u30c9\u30f3!', this.W / 2, 6, 70, { bend: (x) => this.rope.at(x), hold: 0.5 });
        this.v = 0.15;
      }
      this.$('#tx').textContent = Math.round(this.v * 100) + '% POWER';
      this.emit('charge', { power: Math.round(this.v * 100) }); wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x)); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fillRect(0, 0, W * this.v, 52); halftone(g, 0, 0, W * this.v, 52, (x, y) => 0.65 * (y / 52)); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-power-bar', ImpactPowerBar);
})();

/* === volume-bars === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactVolumeBars extends CanvasStage {
  static css = `:host{width:210px;height:62px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;height:62px;align-items:end}.row button{height:100%}`;
  bleed = [120, 120, 120, 100];
  html() { return '<div class="row">' + [1,2,3,4,5,6].map((n)=>'<button type="button" data-n="'+n+'" aria-label="Step '+n+'"></button>').join('') + '</div>'; }
  setup() {
    this.v = 4;
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); this.v = Number(b.dataset.n); sfx('tick', 0.7, 0.75 + this.v * 0.12);
      const bx = (this.v - 0.5) * (this.W / 6);
      this.ticks(bx, 18, 20, 5, 10); this.chips(bx, 16, 3 + (this.v === 6 ? 4 : 0), 0.65);
      if (this.v === 6) { this.puff(-4, 52, -44, -14, 24); this.puff(this.W + 4, 52, 44, -14, 24); this.slamWord('\u30c9\u30fc\u30f3', this.W / 2, 4, 54, { hold: 0.42 }); }
      else { this.slamWord('\u30c9', bx, 4, 38 + this.v * 3, { hold: 0.28 }); }
      this.emit('change', { level: this.v }); wake(this);
    }));
  }
  paint(g) {
    const W = this.W, bw = (W - 40) / 6;
    for (let i = 0; i < 6; i++) {
      const h = 16 + i * 8, y = 58 - h, p = slab(i * (bw + 8), y, bw, h, 7);
      comicBox(g, p, i < this.v ? 3.5 : 1.5);
      if (i < this.v) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, y, W, 58, (x, yy) => 0.48 * (yy / 58)); g.restore(); }
      comicEdge(g, p, 2.5);
    }
  }
}
define('impact-volume-bars', ImpactVolumeBars);
})();

/* === alert === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactAlert extends CanvasStage {
  static css = `:host{width:300px;height:60px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;height:60px;padding:0 14px;font-size:14.5px;font-weight:800}button{width:30px;height:30px;border-radius:50%;font-size:18px;font-weight:900}`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="row" id="rw"><span>&#9888; <slot>Warning!</slot></span><button id="x" type="button" aria-label="Dismiss">&times;</button></div>'; }
  setup() {
    this.gone = false;
    this.$('#x').addEventListener('click', () => {
      wake(this); this.gone = true; this.$('#rw').style.opacity = '0.25';
      sfx('swish', 0.65, 1.15); this.puff(this.W - 24, 30, 48, -16, 40); this.puff(24, 30, -48, -16, 34);
      this.lines(this.W, 20, 1, 78); this.lines(this.W, 40, 1, 66); this.chips(this.W / 2, 24, 5, 0.7);
      this.slamWord('\u30ac\u30fc\u30f3', this.W / 2, 4, 54, { hold: 0.42 });
      this.emit('dismiss');
      setTimeout(() => { this.gone = false; this.$('#rw').style.opacity = '1'; wake(this); }, 1400);
      wake(this);
    });
  }
  paint(g) {
    if (this.gone) {  return; }
    const p = slab(0, 0, this.W, 60, 16); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.globalAlpha = 0.25; g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, this.W, 60, (x, y) => 0.42 * (x / this.W)); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-alert', ImpactAlert);
})();

/* === banner === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactBanner extends CanvasStage {
  static css = `:host{width:320px;height:56px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;height:56px;padding:0 12px 0 16px;font-weight:900;font-size:14.5px}.cta{padding:6px 12px;border:2.6px solid ${INK};border-radius:10px;background:${PAPER};font-size:13px;font-weight:800}`;
  bleed = [150, 130, 150, 120];
  html() { return '<div class="row"><span>NEW &middot; Vol. 04 Live!</span><button class="cta" id="b" type="button">Check it</button></div>'; }
  setup() {
    this.pop = this.spring(1, 500, 14);
    this.$('#b').addEventListener('click', () => { wake(this); this.pop.v += 2.4; sfx('jan', 0.65, 1.1); this.burst(this.W - 44, 28, 80); this.star(this.W - 24, -4, 20); this.puff(-6, 46, -48, -14, 26); this.puff(this.W + 6, 46, 48, -14, 26); this.chips(this.W / 2, 8, 6, 0.78); this.slamWord('\u30b8\u30e3\u30fc\u30f3!', this.W / 2, 4, 56, { hold: 0.46 }); this.emit('action'); wake(this); });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 56, 16); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 0, W, 56, (x, y) => 0.4 * (y / 56)); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-banner', ImpactBanner);
})();

/* === tooltip === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactTooltip extends CanvasStage {
  static css = `:host{width:160px;height:50px}.tg{position:relative;z-index:2;width:100%;height:50px;display:grid;place-items:center;font-weight:800}.bb{position:absolute;left:50%;bottom:58px;transform:translateX(-50%) scale(.85);opacity:0;pointer-events:none;white-space:nowrap;padding:7px 12px;border:3px solid ${INK};border-radius:12px;background:${PAPER};box-shadow:3px 3px 0 ${ZImpact.accent};font-size:13px;font-weight:800;transition:transform .16s cubic-bezier(.25,1.5,.4,1),opacity .14s;z-index:40}.bb.on{opacity:1;transform:translateX(-50%) scale(1)}`;
  bleed = [160, 140, 160, 100];
  html() { return '<div class="bb" id="bb">' + esc(this.attr('tip', 'Impact tip!')) + '</div><button class="tg" id="tg" type="button"><slot>Hover me</slot></button>'; }
  setup() {
    const bb = this.$('#bb'), tg = this.$('#tg');
    const show = (v) => { bb.style.boxShadow = '3px 3px 0 ' + ZImpact.accent; bb.classList.toggle('on', v); if (v) { wake(this); sfx('pop', 0.4, 1.25); this.arcs(this.W / 2, 16, 48, 28); this.ticks(this.W / 2, 0, 32, 6, 12); this.puff(-4, 36, -38, -12, 18); this.puff(this.W + 4, 36, 38, -12, 18); this.slamWord('\u30dd\u30f3!', this.W / 2, -6, 46, { hold: 0.34 }); wake(this); } };
    tg.addEventListener('pointerenter', () => show(true));
    tg.addEventListener('pointerleave', () => show(false));
    tg.addEventListener('click', () => { show(!bb.classList.contains('on')); this.emit('toggle'); });
  }
  paint(g) { const p = slab(0, 0, this.W, 50, 14); comicBox(g, p, 4); comicEdge(g, p); }
}
define('impact-tooltip', ImpactTooltip);
})();

/* === popover === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactPopover extends CanvasStage {
  static css = `:host{width:170px;height:50px}.tg{position:relative;z-index:2;width:100%;height:50px;display:grid;place-items:center;font-weight:800}.pp{position:absolute;left:0;top:58px;width:210px;padding:12px 14px;border:3px solid ${INK};border-radius:14px;background:${PAPER};box-shadow:4px 4px 0 ${ZImpact.accent};font-size:13.5px;z-index:45}.pp[hidden]{display:none}`;
  bleed = [150, 110, 180, 180];
  html() { return '<button class="tg" id="tg" type="button"><slot>Quick Spec</slot></button><div class="pp" id="pp" hidden><strong>Shadow DOM</strong><div style="color:#555;margin-top:4px;font-weight:600">Zero deps, halftone ink, Escape closes.</div></div>'; }
  setup() {
    const pp = this.$('#pp');
    this.$('#tg').addEventListener('click', () => {
      wake(this); pp.hidden = !pp.hidden; pp.style.boxShadow = '4px 4px 0 ' + ZImpact.accent;
      sfx('paka', 0.6, pp.hidden ? 0.9 : 1.15);
      this.ticks(this.W / 2, 4, 30, 6); this.puff(8, 42, -38, -12, 20);
      this.slamWord(pp.hidden ? '\u30d1\u30bf\u30f3' : '\u30d1\u30ab\u30c3', this.W / 2, 4, 48, { hold: 0.36 });
      this.emit('toggle', { open: !pp.hidden }); wake(this);
    });
    this._off = (e) => { if (!e.composedPath().includes(this)) pp.hidden = true; };
    this._esc = (e) => { if (e.key === 'Escape') pp.hidden = true; };
  }
  _in() { document.addEventListener('pointerdown', this._off, true); document.addEventListener('keydown', this._esc); }
  _out() { document.removeEventListener('pointerdown', this._off, true); document.removeEventListener('keydown', this._esc); }
  paint(g) { const p = slab(0, 0, this.W, 50, 14); comicBox(g, p, 4); comicEdge(g, p); }
}
define('impact-popover', ImpactPopover);
})();

/* === badge === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactBadge extends CanvasStage {
  static css = `:host{width:130px;height:40px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:13.5px;letter-spacing:.04em}`;
  bleed = [100, 100, 100, 100];
  html() { return '<button type="button"><span id="tx">LIVE</span></button>'; }
  setup() {
    const list = ['LIVE','NEW','HOT','DONE']; let i = 0; this.pop = this.spring(1, 560, 13);
    this.$('button').addEventListener('click', () => {
      wake(this); i = (i + 1) % list.length; this.$('#tx').textContent = list[i]; this.pop.v += 3.2;
      sfx('pop', 0.6, 0.95 + i * 0.08); this.star(this.W - 8, 2, 16); this.ticks(this.W / 2, 20, 34, 6); this.chips(this.W / 2, 4, 4, 0.62); this.slamWord('\u30d0\u30f3!', this.W / 2, 2, 46, { hold: 0.34 });
      this.emit('change', { status: list[i] }); wake(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 20); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -20);
    const p = slab(0, 2, W, 36, 18); comicBox(g, p, 3.6); g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 2, W, 38, (x, y) => 0.45 * (y / 38)); g.restore(); comicEdge(g, p, 2.8); g.restore();
    
  }
}
define('impact-badge', ImpactBadge);
})();

/* === spinner === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactSpinner extends CanvasStage {
  static css = `:host{width:84px;height:84px}button{position:absolute;inset:0;z-index:2;border-radius:50%}`;
  bleed = [100, 100, 100, 100];
  html() { return '<button type="button" aria-label="Toggle spin speed"></button>'; }
  setup() {
    this.a = 0; this.fast = false;
    this.$('button').addEventListener('click', () => { wake(this); this.fast = !this.fast; sfx('swish', 0.6, this.fast ? 1.3 : 0.9); this.ticks(42, 42, 34, 7); this.puff(-2, 58, -42, -12, 18); this.puff(86, 58, 42, -12, 18); this.toss('ku', 24, 12, 30, -80, -240, -4, { life: 0.52, pop: true }); this.toss('ru', 62, 12, 30, 80, -250, 4, { life: 0.55, pop: true }); this.emit('toggle', { turbo: this.fast }); wake(this); });
  }
  step(dt) { this.a += dt * (this.fast ? 11 : 4.2); return true; }
  paint(g) {
    const cx = 42, cy = 42, r = 28;
    const bg = slab(cx - r, cy - r, r * 2, r * 2, r); comicBox(g, bg, 3.6); comicEdge(g, bg);
    g.beginPath(); g.arc(cx, cy, 18, this.a, this.a + 4.1); g.strokeStyle = this.fast ? ZImpact.accent : INK; g.lineWidth = 6.5; g.lineCap = 'round'; g.stroke();
    if (this.fast) { g.beginPath(); g.arc(cx, cy, 18, this.a, this.a + 4.1); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); }
  }
}
define('impact-spinner', ImpactSpinner);
})();

/* === skeleton === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactSkeleton extends CanvasStage {
  static css = `:host{width:260px;height:78px}.bx{position:relative;z-index:2;padding:12px 14px;cursor:pointer;display:grid;gap:6px;height:78px;align-content:center}`;
  bleed = [100, 100, 100, 100];
  html() { return '<div class="bx" id="bx"></div>'; }
  setup() {
    this.loaded = false; this.ph = 0;
    const bx = this.$('#bx');
    const draw = () => { bx.innerHTML = this.loaded ? '<strong>Ready to ship!</strong><span style="font-size:13px;color:#555;font-weight:700">Click to reset shimmer</span>' : ''; };
    bx.addEventListener('click', () => { wake(this); this.loaded = !this.loaded; sfx(this.loaded ? 'pop' : 'tick', 0.6, 1); draw(); if (this.loaded) { this.star(this.W - 16, 4, 18); this.chips(this.W / 2, 24, 6, 0.72); this.puff(-6, 60, -46, -14, 24); this.puff(this.W + 6, 60, 46, -14, 24); this.slamWord('\u30b8\u30e3\u30fc\u30f3!', this.W / 2, 4, 52, { hold: 0.42 }); } this.emit('toggle', { loaded: this.loaded }); wake(this); });
    draw();
  }
  step(dt) { this.ph += dt * 3; return !this.loaded; }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 78, 16); comicBox(g, p, 4.2);
    if (!this.loaded) {
      const sh = (Math.sin(this.ph) * 0.5 + 0.5);
      for (const [y, w] of [[18, W * 0.52], [38, W * 0.84], [55, W * 0.66]]) {
        const b = slab(16, y, w, 11, 5.5); g.fillStyle = '#e8e4de'; g.fill(b);
        g.save(); g.clip(b); halftone(g, 16, y, 16 + w, y + 11, (x) => 0.4 + 0.45 * sh * (1 - Math.abs(x / W - sh))); g.restore();
      }
    }
    comicEdge(g, p);
  }
}
define('impact-skeleton', ImpactSkeleton);
})();

/* === confetti === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactConfetti extends CanvasStage {
  static css = `:host{width:200px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:18px;font-weight:900}`;
  bleed = [300, 280, 300, 180];
  html() { return '<button type="button"><span class="zl-lbl"><slot>Celebrate!</slot></span></button>'; }
  setup() {
    this.pop = this.spring(1, 440, 12);
    this.$('button').addEventListener('click', () => {
      wake(this); this.pop.v += 3.5;
      sfx('jan', 0.85, 1); sfx('boom', 0.55, 1.15);
      this.burst(this.W / 2, 27, 94);
      this.chips(this.W / 2, 8, 14, 1.08);
      this.puff(-6, 42, -74, -26, 42); this.puff(this.W + 6, 42, 74, -26, 42);
      this.puff(24, 10, -42, -38, 28); this.puff(this.W - 24, 10, 42, -38, 28);
      this.star(18, -22, 22); this.star(this.W - 18, -24, 24);
      this.slamWord('\u30b8\u30e3\u30fc\u30f3!', this.W / 2, 4, 62, { hold: 0.5 });
      this.emit('blast'); wake(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 27); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 18); comicBox(g, p, 4.6); g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 26, W, 54, (x, y) => 0.38 * ((y - 26) / 28)); g.restore(); comicEdge(g, p); g.restore();
  }
}
define('impact-confetti', ImpactConfetti);
})();

/* === modal-trigger === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactModalTrigger extends CanvasStage {
  static css = `:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px}`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="zl-lbl"><slot>Open Modal</slot></span></button>'; }
  setup() {
    this.$('button').addEventListener('click', () => {
      wake(this); sfx('don', 0.7, 1.05); this.burst(this.W / 2, 26, 78); this.ticks(this.W / 2, 26, 42, 7); this.chips(this.W / 2, 10, 6, 0.78); this.puff(-6, 44, -46, -14, 26); this.puff(this.W + 6, 44, 46, -14, 26); this.slamWord('\u30c9\u30f3!', this.W / 2, 6, 56, { hold: 0.36 }); this.emit('open');
      const ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(11,11,11,.46);display:grid;place-items:center;padding:20px;z-index:2147483000';
      const sr = ov.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>*{box-sizing:border-box;font-family:${FONT}}.bx{width:min(380px,100%);background:${PAPER};border:3.5px solid ${INK};border-radius:20px;box-shadow:8px 8px 0 ${ZImpact.accent};padding:22px;display:grid;gap:12px}.hd{display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:21px}.btn{padding:9px 16px;border:3px solid ${INK};border-radius:12px;background:${ZImpact.accent};font-weight:900;cursor:pointer;box-shadow:3px 3px 0 ${INK}}.btn.alt{background:${PAPER}}</style><div class="bx" role="dialog" aria-modal="true"><div class="hd"><span>Impact Dialog!</span><button class="btn alt" id="x" type="button" style="padding:4px 10px">&times;</button></div><p style="margin:0;color:#444;font-weight:600">Body-level Shadow DOM portal with zero clipping. Press Escape or click outside to close.</p><div style="display:flex;justify-content:flex-end;gap:10px"><button class="btn alt" id="c" type="button">Cancel</button><button class="btn" id="ok" type="button">Awesome!</button></div></div>`;
      const close = () => { document.removeEventListener('keydown', onKey); ov.remove(); this.emit('close'); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      ov.addEventListener('pointerdown', (e) => { if (e.target === ov) close(); });
      sr.querySelector('#x').onclick = close; sr.querySelector('#c').onclick = close;
      sr.querySelector('#ok').onclick = () => { sfx('kira', 0.7, 1.15); this.emit('confirm'); close(); };
      document.body.appendChild(ov);
    });
  }
  paint(g) { const p = slab(0, 0, this.W, 52, 16); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-modal-trigger', ImpactModalTrigger);
})();

/* === drawer-trigger === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactDrawerTrigger extends CanvasStage {
  static css = `:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px}`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="zl-lbl"><slot>Open Drawer</slot></span></button>'; }
  setup() {
    this.$('button').addEventListener('click', () => {
      wake(this); sfx('whoosh', 0.7, 1.05); this.lines(this.W, 14, 1, 84); this.lines(this.W, 26, 1, 106); this.lines(this.W, 38, 1, 78); this.puff(-4, 40, -48, -14, 24); this.slamWord('\u30b7\u30e5\u30c3', this.W / 2, 4, 52, { hold: 0.34 }); this.emit('open');
      const ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(11,11,11,.42);display:flex;justify-content:flex-end;z-index:2147483000';
      const sr = ov.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>*{box-sizing:border-box;font-family:${FONT}}.pn{width:min(320px,90vw);height:100%;background:${PAPER};border-left:4px solid ${INK};box-shadow:-6px 0 0 ${ZImpact.accent};padding:22px;display:grid;align-content:start;gap:12px;animation:sl .2s ease-out}@keyframes sl{from{transform:translateX(100%)}to{transform:translateX(0)}}.it{padding:11px 14px;border:3px solid ${INK};border-radius:12px;background:${PAPER};font-weight:800;text-align:left;cursor:pointer}.it:hover{background:${ZImpact.accent}}</style><aside class="pn" role="dialog" aria-modal="true"><div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:21px">Z-Impact Menu</strong><button id="x" type="button" style="border:3px solid ${INK};border-radius:10px;padding:3px 9px;background:${ZImpact.accent};font-weight:900;cursor:pointer">&times;</button></div><button class="it" type="button">Overview</button><button class="it" type="button">Soundboard</button><button class="it" type="button">Accent Ink</button></aside>`;
      const close = () => { document.removeEventListener('keydown', onKey); ov.remove(); this.emit('close'); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      ov.addEventListener('pointerdown', (e) => { if (e.target === ov) close(); });
      sr.querySelector('#x').onclick = close;
      sr.querySelectorAll('.it').forEach((b) => b.onclick = () => { sfx('pop', 0.65, 1.1); this.emit('navigate', { item: b.textContent }); close(); });
      document.body.appendChild(ov);
    });
  }
  paint(g) { const p = slab(0, 0, this.W, 52, 16); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-drawer-trigger', ImpactDrawerTrigger);
})();

/* === accordion === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactAccordion extends CanvasStage {
  static css = `:host{width:300px;min-height:110px}.ls{position:relative;z-index:2;display:grid;padding:6px 12px}.hd{display:flex;justify-content:space-between;align-items:center;padding:10px 4px;font-weight:900;font-size:14.5px;border-bottom:2.5px dashed #ccc}.bd{padding:6px 4px 10px;font-size:13.5px;font-weight:600;color:#444}`;
  bleed = [100, 90, 100, 90];
  html() {
    const qs = [['Procedural Web Audio?','Yes \u2014 20 live synthesized SFX built in.'],['Zero dependencies?','100% pure custom elements.']];
    return '<div class="ls">' + qs.map(([q,a],i)=>'<button class="hd" type="button" data-i="'+i+'"><span>'+q+'</span><span>'+(i===0?'-':'+')+'</span></button><div class="bd" '+(i===0?'':'hidden')+'>'+a+'</div>').join('') + '</div>';
  }
  setup() {
    const bds = [...this.root.querySelectorAll('.bd')];
    this.root.querySelectorAll('.hd').forEach((h, i) => h.addEventListener('click', () => {
      wake(this); const open = bds[i].hidden; bds[i].hidden = !open; h.lastChild.textContent = open ? '-' : '+';
      sfx('paka', 0.55, open ? 1.1 : 0.9);
      this.ticks(this.W - 24, 24 + i * 42, 26, 5, 11); this.puff(this.W + 4, 36 + i * 42, 42, -12, 20);
      this.slamWord(open ? '\u30d1\u30ab\u30c3' : '\u30d1\u30bf\u30f3', this.W / 2, 4 + i * 24, 46, { hold: 0.34 });
      requestAnimationFrame(() => { this._size(); wake(this); });
      this.emit('toggle', { index: i, open }); wake(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(96, this.H), 16); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-accordion', ImpactAccordion);
})();

/* === breadcrumb === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactBreadcrumb extends CanvasStage {
  static css = `:host{width:280px;height:44px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:6px;height:44px;font-size:14px;font-weight:800}.row button{padding:4px 8px;border-radius:8px}.row button.on{background:${ZImpact.accent}}`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="row">' + ['Home','Vault','Z-Impact'].map((t,i)=>(i?'<span>&rsaquo;</span>':'')+'<button type="button" data-i="'+i+'" class="'+(i===2?'on':'')+'">'+t+'</button>').join('') + '</div>'; }
  setup() {
    const btns = [...this.root.querySelectorAll('button')];
    btns.forEach((b, i) => b.addEventListener('click', () => {
      wake(this); btns.forEach((x) => { x.classList.toggle('on', x === b); x.style.background = x === b ? ZImpact.accent : 'transparent'; });
      sfx('tick', 0.65, 1 + i * 0.1);
      const bx = 46 + i * 86; this.ticks(bx, 22, 24, 5, 10); this.chips(bx, 8, 3, 0.55); this.slamWord('\u30ab\u30c1\u30c3', bx, 2, 44, { hold: 0.32 }); this.emit('select', { path: b.textContent }); wake(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, 44, 14); comicBox(g, p, 4); comicEdge(g, p); }
}
define('impact-breadcrumb', ImpactBreadcrumb);
})();

/* === pagination === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactPagination extends CanvasStage {
  static css = `:host{width:250px;height:48px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(5,1fr);height:48px}.row button{font-weight:900;font-size:15px}`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="row">' + [1,2,3,4,5].map((n)=>'<button type="button" data-n="'+n+'">'+n+'</button>').join('') + '</div>'; }
  setup() {
    this.pg = 1; this.x = this.spring(0, 440, 20);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); this.pg = Number(b.dataset.n); this.x.to = (this.pg - 1) * (this.W / 5);
      sfx('tick', 0.65, 0.9 + this.pg * 0.08);
      const px = (this.pg - 0.5) * (this.W / 5);
      this.lines(px, 16, 1, 68); this.lines(px, 32, 1, 56); this.ticks(px, 24, 24, 5, 10); this.chips(px, 10, 3, 0.58); this.slamWord('\u30d1\u30c1\u30c3', px, 2, 46, { hold: 0.32 }); this.emit('change', { page: this.pg }); wake(this);
    }));
  }
  paint(g) {
    const W = this.W, sw = W / 5, p = slab(0, 0, W, 48, 14); comicBox(g, p, 4.2);
    const pill = slab(this.x.x + 5, 5, sw - 10, 38, 10); g.fillStyle = ZImpact.accent; g.fill(pill); comicEdge(g, pill, 2.4);
    comicEdge(g, p);
  }
}
define('impact-pagination', ImpactPagination);
})();

/* === card === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactCard extends CanvasStage {
  static css = `:host{width:250px;height:106px}button{position:relative;z-index:2;width:100%;height:106px;padding:14px 16px;display:grid;align-content:center;gap:4px;text-align:left}`;
  bleed = [120, 100, 120, 100];
  html() { return '<button type="button"><strong id="tt" style="font-size:18px">Side A &middot; Slam</strong><span id="sb" style="font-size:13.5px;color:#555;font-weight:700">Click to flip card</span></button>'; }
  setup() {
    this.back = false; this.sq = this.spring(1, 480, 14);
    this.$('button').addEventListener('click', () => {
      wake(this); this.back = !this.back; this.sq.x = 0.25;
      this.$('#tt').textContent = this.back ? 'Side B \u00b7 Encore' : 'Side A \u00b7 Slam';
      this.$('#sb').textContent = this.back ? 'Back side halftone revealed!' : 'Click to flip card';
      sfx('paka', 0.65, this.back ? 1.1 : 0.9);
      this.ticks(this.W / 2, 12, 34, 6); this.star(this.W - 14, 4, 18); this.puff(-6, 86, -46, -14, 26); this.puff(this.W + 6, 86, 46, -14, 26);
      this.slamWord('\u30d1\u30ab\u30c3', this.W / 2, 4, 54, { hold: 0.38 }); this.emit('flip', { back: this.back }); wake(this);
    });
  }
  paint(g) {
    const W = this.W; g.save(); g.translate(W / 2, 53); g.scale(this.sq.x, 1); g.translate(-W / 2, -53);
    const p = slab(0, 0, W, 106, 18); comicBox(g, p, 4.6);
    if (this.back) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.globalAlpha = 0.3; g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, W, 106, (x, y) => 0.45 * (y / 106)); g.restore(); }
    comicEdge(g, p); g.restore();
  }
}
define('impact-card', ImpactCard);
})();

/* === table === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactTable extends CanvasStage {
  static css = `:host{width:286px;min-height:112px}table{position:relative;z-index:2;width:100%;border-collapse:collapse;font-size:13.5px}th{text-align:left;padding:8px 12px;border-bottom:3px solid ${INK};cursor:pointer;font-weight:900}td{padding:6px 12px;border-bottom:1.5px dashed #ccc;font-weight:700}tr:last-child td{border-bottom:0}`;
  bleed = [100, 90, 100, 90];
  html() { return '<table><thead><tr><th id="th">Control &#8597;</th><th>SFX</th></tr></thead><tbody id="tb"></tbody></table>'; }
  setup() {
    const rows = [['Button','DON!'],['Toggle','KACHI'],['Progress','GOGOGO']]; let asc = true;
    const draw = () => { this.$('#tb').innerHTML = rows.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join(''); };
    draw();
    this.$('#th').addEventListener('click', () => { wake(this); asc = !asc; rows.sort((a,b)=>asc?a[0].localeCompare(b[0]):b[0].localeCompare(a[0])); draw(); sfx('tick', 0.65, 1.1); this.ticks(84, 14, 28, 6); this.chips(84, 10, 4, 0.62); this.slamWord('\u30ab\u30c1\u30c3', this.W / 2, 4, 48, { hold: 0.34 }); this.emit('sort', { asc }); wake(this); });
  }
  paint(g) {
    const W = this.W, H = Math.max(108, this.H), p = slab(0, 0, W, H, 16); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fillRect(0, 0, W, 34); halftone(g, 0, 0, W, 34, (x, y) => 0.45 * (y / 34)); g.restore();
    comicEdge(g, p);
  }
}
define('impact-table', ImpactTable);
})();

/* === kanban === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactKanban extends CanvasStage {
  static css = `:host{width:300px;min-height:112px}.wrap{position:relative;z-index:2;padding:10px}.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.col b{display:block;font-size:11px;margin-bottom:4px}.tk{width:100%;padding:4px 6px;border:2.2px solid ${INK};border-radius:7px;background:${ZImpact.accent};font-size:11.5px;font-weight:800;margin-bottom:4px;text-align:left}.ad{margin-top:4px;padding:3px 10px;border:2.2px solid ${INK};border-radius:8px;background:${PAPER};font-size:12px;font-weight:800}`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="wrap"><div class="cols" id="c"></div><button class="ad" id="ad" type="button">+ Task</button></div>'; }
  setup() {
    const tasks = [{t:'Ink',s:0},{t:'FX',s:1},{t:'Ship',s:2}]; const names = ['Todo','Doing','Done'];
    const draw = () => {
      this.$('#c').innerHTML = names.map((nm,ci)=>'<div class="col"><b>'+nm+'</b>'+tasks.map((tk,ti)=>tk.s===ci?'<button class="tk" type="button" data-i="'+ti+'" style="background:'+ZImpact.accent+'">'+tk.t+' &rarr;</button>':'').join('')+'</div>').join('');
      this.root.querySelectorAll('.tk').forEach((b)=>b.onclick=()=>{ wake(this); const i=Number(b.dataset.i); tasks[i].s=(tasks[i].s+1)%3; sfx('poko',0.6,1.1); this.ticks(50 + tasks[i].s * 96, 36, 22, 5, 10); this.puff(50 + tasks[i].s * 96, 28, 36, -12, 18); this.slamWord('\u30dd\u30b3', 50 + tasks[i].s * 96, 4, 44, { hold: 0.32 }); draw(); this.emit('move',{task:tasks[i].t,col:tasks[i].s}); this._size(); wake(this); });
    };
    this.$('#ad').onclick = () => { wake(this); tasks.push({t:'Hit '+(tasks.length+1),s:0}); sfx('don',0.55,1.25); this.chips(48, 80, 5, 0.72); this.puff(-4, 92, -42, -12, 22); this.slamWord('\u30c9\u30f3!', this.W / 2, 4, 52, { hold: 0.38 }); draw(); this.emit('add',{count:tasks.length}); this._size(); wake(this); };
    draw();
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(106, this.H), 16); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-kanban', ImpactKanban);
})();

/* === checklist === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactChecklist extends CanvasStage {
  static css = `:host{width:250px;height:118px}.ls{position:relative;z-index:2;padding:12px 14px;display:grid;gap:6px}.it{display:flex;align-items:center;gap:10px;font-weight:800;font-size:14px;text-align:left}.bx{width:22px;height:22px;border:2.6px solid ${INK};border-radius:6px;display:grid;place-items:center;font-size:14px;background:${PAPER}}.it.on .bx{background:${ZImpact.accent}}.it.on span:last-child{text-decoration:line-through;color:#666}`;
  bleed = [120, 110, 120, 100];
  html() { return '<div class="ls" id="ls"></div>'; }
  setup() {
    const items = [['Draft art',true],['Wire SFX',false],['Ship Live',false]];
    const draw = () => {
      this.$('#ls').innerHTML = items.map(([t,on],i)=>'<button class="it'+(on?' on':'')+'" type="button" data-i="'+i+'"><span class="bx" style="background:'+(on?ZImpact.accent:PAPER)+'">'+(on?'&#10003;':'')+'</span><span>'+t+'</span></button>').join('');
      this.root.querySelectorAll('.it').forEach((b)=>b.onclick=()=>{
        wake(this); const i=Number(b.dataset.i); items[i][1]=!items[i][1]; draw();
        const all = items.every((x)=>x[1]);
        sfx(all?'pinpon':'switch', 0.7, all?1.1:1.05);
        this.ticks(26, 24 + i * 32, 20, 5, 10);
        if (all) { this.burst(this.W / 2, 54, 82); this.star(this.W - 14, 2, 22); this.star(16, 4, 18); this.chips(this.W / 2, 8, 8, 0.8); this.puff(-6, 98, -48, -14, 26); this.puff(this.W + 6, 98, 48, -14, 26); this.slamWord('\u30b8\u30e3\u30fc\u30f3!', this.W / 2, 4, 56, { hold: 0.48 }); }
        else if (items[i][1]) { this.slamWord('\u30ec', 28, 6 + i * 24, 42, { hold: 0.32 }); }
        this.emit('change',{done:items.filter((x)=>x[1]).length}); wake(this);
      });
    }; draw();
  }
  paint(g) { const p = slab(0, 0, this.W, 118, 16); comicBox(g, p, 4.4); comicEdge(g, p);   }
}
define('impact-checklist', ImpactChecklist);
})();

/* === stopwatch === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactStopwatch extends CanvasStage {
  static css = `:host{width:236px;height:98px}.in{position:relative;z-index:2;padding:12px;text-align:center;display:grid;gap:8px}.tm{font:900 28px/1 ${FONT};font-variant-numeric:tabular-nums}.bts{display:flex;justify-content:center;gap:8px}.bts button{padding:5px 14px;border:2.6px solid ${INK};border-radius:10px;background:${PAPER};font-weight:800;font-size:13px}.bts button.p{background:${ZImpact.accent}}`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="in"><div class="tm" id="tm">00:00.0</div><div class="bts"><button class="p" id="go" type="button">Start</button><button id="rs" type="button">Reset</button></div></div>'; }
  setup() {
    this.ms = 0; this.run = false;
    this.$('#go').onclick = () => { wake(this); this.run = !this.run; this.$('#go').textContent = this.run ? 'Pause' : 'Start'; sfx('switch', 0.65, this.run ? 1.1 : 0.9); this.ticks(this.W / 2, 8, 30, 5, 10); this.slamWord(this.run ? '\u30c1\u30af' : '\u30c9\u30f3!', this.W / 2, 4, 46, { hold: 0.34 }); this.emit(this.run?'start':'pause',{ms:Math.round(this.ms)}); wake(this); };
    this.$('#rs').onclick = () => { wake(this); this.run = false; this.ms = 0; this.$('#go').textContent = 'Start'; this.$('#tm').textContent = '00:00.0'; sfx('drop', 0.55, 1.1); this.chips(this.W / 2, 16, 5, 0.68); this.slamWord('\u30b5\u30c3', this.W / 2, 4, 44, { dir: -1, hold: 0.3 }); this.emit('reset'); wake(this); };
  }
  step(dt) {
    if (!this.run) return false;
    const prevS = Math.floor(this.ms / 1000);
    this.ms += dt * 1000;
    const s = Math.floor(this.ms / 1000), m = Math.floor(s / 60), d = Math.floor((this.ms % 1000) / 100);
    if (s !== prevS) { sfx('tick', 0.35, 1.05); this.toss('go', rnd(38, this.W - 38), 6, 26, rnd(-30, 30), -170, rnd(-2, 2), { life: 0.5, pop: true }); }
    this.$('#tm').textContent = String(m).padStart(2,'0') + ':' + String(s%60).padStart(2,'0') + '.' + d;
    return true;
  }
  paint(g) { const p = slab(0, 0, this.W, 98, 18); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-stopwatch', ImpactStopwatch);
})();

/* === dice === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactDice extends CanvasStage {
  static css = `:host{width:96px;height:96px}button{position:absolute;inset:0;z-index:2;font:900 36px/1 ${FONT}}`;
  bleed = [140, 140, 140, 130];
  html() { return '<button type="button" aria-label="Roll die"></button>'; }
  setup() {
    this.v = 6; this.hop = this.spring(0, 420, 12); this.rot = this.spring(0, 320, 11);
    this.$('button').addEventListener('click', () => {
      wake(this); const v = 1 + Math.floor(Math.random() * 6); this.v = v;
      this.hop.v = -340; this.rot.x = rnd(-1.1, 1.1); this.rot.to = 0;
      sfx('don', 0.72, 0.9 + v * 0.06); this.chips(48, 86, 7, 0.78);
      this.puff(-2, 82, -46, -14, 24); this.puff(98, 82, 46, -14, 24);
      this.ticks(48, 48, 42, 7);
      if (v === 6) { this.burst(48, 48, 82); this.star(84, 8, 20); }
      this.slamWord('\u30c9\u30f3!', 48, 4, 52, { hold: 0.4 });
      this.emit('roll', { value: v }); wake(this);
    });
  }
  paint(g) {
    const PIPS = { 1:[[0,0]], 2:[[-18,-18],[18,18]], 3:[[-18,-18],[0,0],[18,18]], 4:[[-18,-18],[18,-18],[-18,18],[18,18]], 5:[[-18,-18],[18,-18],[0,0],[-18,18],[18,18]], 6:[[-18,-18],[18,-18],[-18,0],[18,0],[-18,18],[18,18]] };
    g.save(); g.translate(48, 48 + this.hop.x * 0.08); g.rotate(this.rot.x); g.translate(-48, -48);
    const p = slab(12, 12, 72, 72, 18); comicBox(g, p, 4.6);
    g.save(); g.clip(p); halftone(g, 12, 44, 84, 84, (x, y) => 0.42 * ((y - 44) / 40)); g.restore();
    comicEdge(g, p);
    for (const [px, py] of PIPS[this.v || 6]) {
      g.beginPath(); g.arc(48 + px, 48 + py, this.v === 1 ? 8.5 : 6.2, 0, TAU);
      g.fillStyle = this.v === 6 ? INK : INK; g.fill();
    }
    g.restore();
  }
}
define('impact-dice', ImpactDice);
})();

/* === coin-flip === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactCoinFlip extends CanvasStage {
  static css = `:host{width:96px;height:96px}button{position:absolute;inset:0;z-index:2;border-radius:50%;font-weight:900;font-size:15px}`;
  bleed = [140, 140, 140, 130];
  html() { return '<button type="button"><span id="lb">HEADS</span></button>'; }
  setup() {
    this.sp = this.spring(1, 360, 10); this.hop = this.spring(0, 420, 13);
    this.$('button').addEventListener('click', () => {
      wake(this); const res = Math.random() > 0.5 ? 'HEADS' : 'TAILS';
      this.$('#lb').textContent = res; this.sp.x = 0.08; this.hop.v = -320;
      sfx('rin', 0.72, 1.15); this.star(74, 14, 20); this.star(22, 8, 16);
      this.chips(48, 24, 5, 0.72); this.puff(-2, 80, -44, -14, 22); this.puff(98, 80, 44, -14, 22);
      this.slamWord('\u30d4\u30fc\u30f3', 48, 4, 50, { hold: 0.4 });
      this.emit('flip', { result: res }); wake(this);
    });
  }
  paint(g) {
    g.save(); g.translate(48, 48 + this.hop.x * 0.08); g.scale(this.sp.x, 1); g.translate(-48, -48);
    const p = slab(10, 10, 76, 76, 38); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 10, 10, 86, 86, (x, y) => 0.36 * (y / 86)); g.restore();
    g.save(); g.strokeStyle = INK; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.arc(48, 48, 30, 0, TAU); g.stroke(); g.restore();
    comicEdge(g, p); g.restore(); 
  }
}
define('impact-coin-flip', ImpactCoinFlip);
})();

/* === drum-pad === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactDrumPad extends CanvasStage {
  static css = `:host{width:280px;height:66px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;height:66px}.row button{font-weight:900;font-size:12.5px}`;
  bleed = [150, 150, 150, 120];
  html() { return '<div class="row">' + [['DON','don'],['BOOM','boom'],['CLANG','clang'],['GONG','gong']].map(([l,s],i)=>'<button type="button" data-i="'+i+'" data-s="'+s+'">'+l+'</button>').join('') + '</div>'; }
  setup() {
    this.dp = [0,0,0,0].map(()=>this.spring(0,560,15));
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); const i = Number(b.dataset.i), snd = b.dataset.s;
      this.dp[i].x = 6; this.dp[i].to = 0; sfx(snd, 0.85, 1);
      const cx = i * ((this.W - 24) / 4 + 8) + ((this.W - 24) / 8);
      const words = ['\u30c9\u30f3!', '\u30c9\u30fc\u30f3', '\u30ac\u30ad\u30f3', '\u30b4\u30fc\u30f3'];
      this.ticks(cx, 12, 24, 7); this.chips(cx, 8, 5, 0.76);
      this.puff(cx - 24, 56, -42, -14, 24); this.puff(cx + 24, 56, 42, -14, 24);
      if (snd === 'boom') this.burst(cx, 28, 84);
      this.slamWord(words[i], cx, 4, 52, { hold: 0.4 });
      this.emit('hit', { sound: snd }); wake(this);
    }));
  }
  paint(g) {
    const bw = (this.W - 24) / 4;
    for (let i = 0; i < 4; i++) {
      const y = this.dp[i].x, p = slab(i * (bw + 8), y, bw, 60 - y * 0.4, 12);
      comicBox(g, p, 4 - y * 0.5);
      if (y > 0.4 || i === 0) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.globalAlpha = y > 0.4 ? 0.9 : 0.25; g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, this.W, 64, (x, yy) => 0.4 * (yy / 64)); g.restore(); }
      comicEdge(g, p);
    }
    
  }
}
define('impact-drum-pad', ImpactDrumPad);
})();

/* === kbd-combo === */
(() => {
const { INK, PAPER, CREAM, SOFT, RULE, LINE, TAU, FONT, MONO, clamp, lerp, easeOut, easeIn, rnd, esc, reduced, LV, ZImpact, ensureAudio, sfx, hum, Spring, Rope, ElasticBand, slab, box, comicBox, edge, comicEdge, dots, halftone, lens, spikes, letters, row, put, hush, drawMangaWord, GLYPH, PIECE, DASH_POLYS, wake, CanvasStage, define } = window.ZImpactKit;

class ImpactKbdCombo extends CanvasStage {
  static css = `:host{width:220px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:62px 18px 66px 18px 56px;align-items:center;height:52px;font-weight:900;font-size:14px;text-align:center}.row button{height:38px;width:100%;font-weight:900;display:grid;place-items:center}`;
  bleed = [120, 110, 120, 100];
  html() { return '<div class="row"><button type="button" data-i="0">Ctrl</button><span>+</span><button type="button" data-i="1">Shift</button><span>+</span><button type="button" data-i="2">K</button></div>'; }
  setup() {
    this.kp = [0,1,2].map(()=>this.spring(0,560,15));
    const hit = (i) => { wake(this); this.kp[i].x = 5; this.kp[i].to = 0; sfx('key', 0.65, 0.9 + i * 0.14); const xs = [31, 113, 192]; this.ticks(xs[i], 10, 20, 5, 10); this.chips(xs[i], 8, 3, 0.62); this.toss(['ka','ta','tu'][i], xs[i], 6, 30, rnd(-45, 45), -210, rnd(-2.5, 2.5), { life: 0.46, pop: true }); this.emit('key', { key: ['Ctrl','Shift','K'][i] }); wake(this); };
    this.root.querySelectorAll('button').forEach((b)=>b.onclick=()=>hit(Number(b.dataset.i)));
    this._onK = (e) => { if (e.key === 'Control') hit(0); if (e.key === 'Shift') hit(1); if (e.key.toLowerCase() === 'k') hit(2); };
  }
  _in() { window.addEventListener('keydown', this._onK); }
  _out() { window.removeEventListener('keydown', this._onK); }
  paint(g) {
    const pos = [[0,62],[80,66],[164,56]];
    pos.forEach(([x,w],i) => {
      const y = this.kp[i].x, lip = slab(x, 12, w, 38, 10);
      g.fillStyle = INK; g.fill(lip);
      const p = slab(x, 6 + y, w, 36, 10);
      comicBox(g, p, 0); if (y > 0.3) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); g.restore(); } comicEdge(g, p, 2.8);
    });
  }
}
define('impact-kbd-combo', ImpactKbdCombo);
})();
