// ShikaUI Vol. 04 · Z-IMPACT — Original Core Manga Controls 01-12 by codewithevilxd.
// Heavy chisel G-pen Katakana, 720 Hz Rope denting, Ben-Day halftone, compact splash impact frames & compressed foley.
export const CORE_A = [
  // 01 SLIDER — ドーン!!
  {
    id: 'slider', tag: 'impact-slider', name: 'Impact Slider', cat: 'Core Manga',
    word: 'ドーン!!', says: 'DOOON — the long dash IS the fill',
    sub: 'Plain slider until grabbed: bold ド slams left, brush dash ー stretches as the fill, ン!! blasts at 100%, シーーン writes at 0%.',
    demoHtml: '<impact-slider label="Power" value="42"></impact-slider>',
    code: String.raw`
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
define('impact-slider', ImpactSlider);`,
  },

  // 02 BUTTON — ドン!
  {
    id: 'button', tag: 'impact-button', name: 'Slam Button', cat: 'Core Manga',
    word: 'ドン!', says: 'DON — 3 chisel letters land & dent the top edge',
    sub: 'Press and bold ド・ン・! fall one by one, denting the elastic edge with creases & puffy clouds. Hold to trigger a splash burst.',
    demoHtml: '<impact-button>Confirm</impact-button>',
    code: String.raw`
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
define('impact-button', ImpactButton);`,
  },

  // 03 TOGGLE — カチッ (MASSIVE chunky interlocking カチッ filling 82% of the capsule height!)
  {
    id: 'toggle', tag: 'impact-toggle', name: 'Kachi Toggle', cat: 'Core Manga',
    word: 'カチッ', says: 'Chunky KACHI shoves the smeared knob & fills ON',
    sub: 'Oversized bold カチッ stamps in, physically shoves the smeared white pill knob right, and fills the track.',
    demoHtml: '<impact-toggle label="Notifications"></impact-toggle>',
    code: String.raw`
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
define('impact-toggle', ImpactToggle);`,
  },

  // 04 CHECKBOX — レ (razor-sharp V-hook punching boldly out top-right corner!)
  {
    id: 'checkbox', tag: 'impact-checkbox', name: 'RE Checkmark', cat: 'Core Manga',
    word: 'レ', says: 'RE — sharp chisel tick punches out the top corner',
    sub: 'Razor-sharp Katakana レ slams into the box, punching boldly past the top-right edge with 6 radial wedges.',
    demoHtml: '<impact-checkbox>Remember me</impact-checkbox>',
    code: String.raw`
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
define('impact-checkbox', ImpactCheckbox);`,
  },

  // 05 INPUT — カタカタ, ターン!
  {
    id: 'input', tag: 'impact-input', name: 'Kinetic Field', cat: 'Core Manga',
    word: 'カタカタ → ターン!', says: 'Typing hops off caret; Enter shoots text out',
    sub: 'Brush カ and タ hop off the exact caret faster & higher as you type. Enter slams ターン! launching your line.',
    demoHtml: '<impact-input label="Message" placeholder="Type fast, press Enter"></impact-input>',
    code: String.raw`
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
define('impact-input', ImpactInput);`,
  },

  // 06 PROGRESS — ゴゴゴ (6 progressively growing ゴ spaced evenly across the entire bar width!)
  {
    id: 'progress', tag: 'impact-progress', name: 'Rumble Progress', cat: 'Core Manga',
    word: 'ゴゴゴ', says: 'Six growing ゴ rumble out as fill sweeps to 100%',
    sub: 'Halftone fill drives a continuous Web Audio rumble as 6 larger ゴ burst across the bar; at 100% spiked black ink wipes them flying.',
    demoHtml: '<div style="display:flex;flex-direction:column;gap:14px;align-items:center"><impact-progress label="Downloading" value="0"></impact-progress><button type="button" onclick="const el=this.previousElementSibling;let v=0;el.value=0;clearInterval(el._iv);el._iv=setInterval(()=>{v=Math.min(100,v+Math.round(4+Math.random()*9));el.value=v;if(v>=100)clearInterval(el._iv);},110)" style="background:none;border:0;border-bottom:2.8px solid #FFD900;padding:2px 2px 3px;font:800 13.5px/1.1 sans-serif;color:#0b0b0b;cursor:pointer">Download</button></div>',
    code: String.raw`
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
define('impact-progress', ImpactProgress);`,
  },

  // 07 INBOX — サッ, シーン
  {
    id: 'inbox', tag: 'impact-inbox', name: 'Swipe Inbox', cat: 'Core Manga',
    word: 'サッ → シーン', says: 'Quick swipe & silent シーーン when empty',
    sub: 'Archive each message with a flying サッ whoosh. Empty all three to reveal ultra-thin シーーン silence and an Undo button.',
    demoHtml: '<impact-inbox></impact-inbox>',
    code: String.raw`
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
define('impact-inbox', ImpactInbox);`,
  },

  // 08 TOAST — ポン
  {
    id: 'toast', tag: 'impact-toast', name: 'Cork Toast', cat: 'Core Manga',
    word: 'ポン', says: 'PON cork-pops as the message inflates',
    sub: 'Trigger to burst ポン above an inflating halftone pill with flanking comic puffs.',
    demoHtml: '<div style="display:flex;flex-direction:column;gap:14px;align-items:center"><impact-toast></impact-toast><button type="button" onclick="this.previousElementSibling.show(\'Saved\')" style="background:none;border:0;border-bottom:2.8px solid #FFD900;padding:2px 2px 3px;font:800 13.5px/1.1 sans-serif;color:#0b0b0b;cursor:pointer">Save</button></div>',
    code: String.raw`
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
define('impact-toast', ImpactToast);`,
  },

  // 09 ORB — グルグル & 7 more states
  {
    id: 'orb', tag: 'impact-orb', name: 'Agent Orb', cat: 'Core Manga',
    word: 'グルグル + 7', says: '8 live states orbiting & acting on a drumhead ball',
    sub: 'One ball, eight agent states: idle, listening (ジー), thinking (orbiting グルグル), working (カタカタ), talking (ペラペラ), needs you (トントン), done (ジャーン!) and error (ガーン!).',
    demoHtml: '<div style="display:flex;flex-direction:column;align-items:center;gap:10px"><impact-orb state="thinking"></impact-orb><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:290px">' +
      ['idle','listening','thinking','working','talking','needs','done','error'].map((s) => '<button type="button" onclick="this.parentElement.previousElementSibling.state=\'' + s + '\'" style="padding:3px 7px;border:2px solid #0b0b0b;border-radius:7px;background:#fff;font:900 10px/1 sans-serif;cursor:pointer;text-transform:uppercase">' + s + '</button>').join('') + '</div></div>',
    code: String.raw`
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
define('impact-orb', ImpactOrb);`,
  },

  // 10 RANGE — ビヨーン
  {
    id: 'range', tag: 'impact-range', name: 'Elastic Range', cat: 'Core Manga',
    word: 'ビヨーン', says: 'BIYOOON stretches on the rubber between thumbs',
    sub: 'Pull apart to stretch ビ・ヨ・ー・ン wide & thin; push close for tall & tight; release to twang & fling letters off.',
    demoHtml: '<impact-range label="Price" from="20" to="80" prefix="$"></impact-range>',
    code: String.raw`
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
define('impact-range', ImpactRange);`,
  },

  // 11 APPROVE — ズズズ, ガシャン!
  {
    id: 'approve', tag: 'impact-approve', name: 'Slide to Approve', cat: 'Core Manga',
    word: 'ズズズ → ガシャン!', says: 'Heavy scrape stamps ズ, locks like a gate',
    sub: 'Drag the heavy knob across — dust & ズ stamp every quarter until ガシャン! slams down sweeping spiked black ink.',
    demoHtml: '<impact-approve done="Approved">Slide to approve</impact-approve>',
    code: String.raw`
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
define('impact-approve', ImpactApprove);`,
  },

  // 12 TABS — シュッ
  {
    id: 'tabs', tag: 'impact-tabs', name: 'Dash Tabs', cat: 'Core Manga',
    word: 'シュッ', says: 'SHU — smeared pill dashes, word flies off',
    sub: 'Black pill shoots to the chosen tab leaving halftone & spikes behind, stops dead, while シュッ flies past.',
    demoHtml: '<impact-tabs tabs="Day,Week,Month"></impact-tabs>',
    code: String.raw`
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
define('impact-tabs', ImpactTabs);`,
  },
];
