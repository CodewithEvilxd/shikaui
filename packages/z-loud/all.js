/* All 74 ShikaUI Z-Loud controls (requires core.js loaded first). */
/* === slider === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=do,da1,da2,n1,n2,e1,o1,e2,o2,dash,burst,q,chip snd=don,boom,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-slider \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// A plain volume slider until you grab it. Then its track spells \u30c9\u30fc\u30f3!! : \u30c9 is stamped on the left end,
// the long-vowel dash \u30fc is the filled part and stretches as you drag, and \u30f3!! slams in past the end at full.
knobs({
  crescendo: { value: 0.6, min: 0, max: 1.4, step: 0.02, group: 'Word', label: 'Grows with volume' },
  dash: { value: 28, min: 16, max: 44, step: 1, group: 'Word', label: 'Dash thickness' },
  tremble: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Tremble' },
  bend: { value: 1, min: 0, max: 2.5, step: 0.05, group: 'Motion', label: 'Track bend' },
  burst: { value: 1, min: 0, max: 1.5, step: 0.02, group: 'Motion', label: 'Burst at full' },
});
const DASH = ART.dash,
  DW = ART.dashBox[0],
  CAP_L = 190,
  CAP_R = 300,
  DO = { w: ART.doBox[0], arm: 722, mid: 528 };
const R = 14,
  TH = 19; // thumb radius, track height
class LoudSlider extends Stage {
  static observedAttributes = ['value', 'label', 'min', 'max', 'step', 'disabled'];
  static css = `:host{width:340px}label{position:relative;z-index:1;display:flex;gap:.5em;margin:0 2px 6px;width:max-content;paint-order:stroke;-webkit-text-stroke:7px var(--loud-page,#FEF9F5);will-change:transform}
output{font-weight:500;font-variant-numeric:tabular-nums;color:#6d6862;-webkit-text-stroke:inherit}
.hit{position:relative;z-index:1;height:44px;touch-action:pan-y;cursor:grab}.hit:active{cursor:grabbing}
input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}
.ring{position:absolute;z-index:1;width:44px;height:44px;left:-22px;top:-22px;border-radius:50%;border:3px solid ${INK};opacity:0;pointer-events:none}
input:focus-visible~.ring{opacity:1}`;
  bleed = [240, 360, 480, 250];
  origin() {
    return this.hit.offsetTop + 22;
  }
  html() {
    const a = (k, d) => this.safe(k, d);
    return `<label for="r"><span></span><output for="r"></output></label><div class="hit"><input id="r" type="range" min="${a('min', 0)}" max="${a('max', 100)}" step="${a('step', 1)}" value="${a('value', 0)}"><div class="ring"></div></div>`;
  }
  setup() {
    this.lab = this.$('label');
    this.outp = this.$('output');
    this.input = this.$('input');
    this.hit = this.$('.hit');
    this.ring = this.$('.ring');
    this.$('span').textContent = this.attr('label', 'Volume');
    this.pos = new Spring(this._k(), 900, 46);
    this.vel = 0;
    this.held = false;
    this.keyT = 0;
    this.H = this.spring(this._H(), 260, 20);
    this.squash = this.spring(1, 620, 17);
    this.punch = this.spring(0, 520, 15);
    this.hop = this.spring(0, 420, 21);
    this.thick = this.spring(TH, 420, 15);
    this.smear = this.spring(0, 700, 38);
    this.word = null;
    this.tail = null;
    this.quiet = null;
    this.lastTick = 0;
    this.rope = new Rope(-20, 360, 44);
    this.lastStep = Math.floor(this._k() * 10);
    this._show();
    this._events();
  }
  sized() {
    this.rope.span(-20, this.W + 20);
  }
  attributeChangedCallback(k, _, v) {
    if (!this.input) return;
    if (k === 'label') this.$('span').textContent = v;
    else if (k === 'value') this.value = v;
    else if (k === 'disabled') this.input.disabled = v !== null;
    else this.input[k] = v;
  }
  start0() {
    this.value = this.attr('value', 0);
  }
  get value() {
    return +this.input.value;
  }
  set value(v) {
    this.input.value = v;
    this.pos.to = this._k();
    this._show();
    go(this);
  }
  _k() {
    const { min, max, value } = this.input;
    return (value - min) / (max - min || 1);
  }
  _show() {
    this.outp.textContent = this.input.value;
    this.internals?.setFormValue?.(this.input.value);
  }

  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 input \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  _events() {
    const at = (e) => {
      const r = this.hit.getBoundingClientRect();
      return (e.clientX - r.left - R) / (r.width - R * 2);
    };
    let off = 0,
      id = null,
      from = 0;
    this.hit.addEventListener('pointerdown', (e) => {
      if (e.button || this.input.disabled) return;
      wake();
      id = e.pointerId;
      try {
        this.hit.setPointerCapture(id);
      } catch {}
      const k = at(e),
        grab = Math.abs(k - this.pos.x) * (this.W - R * 2) < R + 6;
      off = grab ? this.pos.x - k : 0;
      from = this.value;
      this.input.focus({ preventScroll: true, focusVisible: false });
      this.dragging = true;
      this._set(k + off);
      this._grab();
    });
    this.hit.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) this._set(at(e) + off);
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      this.dragging = false;
      this.pos.to = this._k();
      this._release();
      if (this.value !== from) this.emit('change');
    };
    this.hit.addEventListener('pointerup', end);
    this.hit.addEventListener('pointercancel', end);
    this.input.addEventListener('input', () => {
      wake();
      this._show();
      this.pos.to = this._k();
      if (!this.held) this._grab(true);
      this.keyT = 0.75;
      go(this);
    });
  }
  _set(k) {
    k = clamp(k);
    const i = this.input,
      was = i.value,
      lo = +i.min,
      hi = +i.max;
    i.value = lo + k * (hi - lo);
    this.pos.to = k;
    this.jump = true;
    if (i.value !== was) {
      this._show();
      this.emit('input');
    }
    go(this);
  }

  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 the word \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  _loud() {
    return 0.12 + 0.88 * this.pos.x ** 1.4;
  }
  _grab() {
    this.held = true;
    this.keyT = 0;
    if (this.word) return;
    this.word = { t: 0, down: false };
    this.H.x = this.H.to = this._H();
    this.quiet && (this.quiet.end = true);
    go(this);
  }
  _H() {
    return 112 * T.word * (1 + T.crescendo * this.pos.x);
  }
  _land() {
    this.word.down = true;
    this.squash.x = calm.matches ? 1 : 0.62;
    this.squash.v = 0;
    this.thick.v += 240;
    this._thump(0, 1250);
    play('don', this._loud(), 0.94);
    this.lastTick = Loud.clock + 0.07;
    this.lastStep = Math.floor(this.pos.x * 10 + 1e-3);
    if (calm.matches) return;
    const f = this._do();
    this.fx.push(
      { k: 'ticks', t: 0, life: 0.34, x: f.x + f.w * 0.3, y: f.y + f.h * 0.5, r: f.h * 0.62 },
      { k: 'tone', t: 0, life: 0.55, x: f.x + f.w * 0.95, y: f.y + f.h * 0.62, r: f.h * 0.62 },
    );
  }
  _release() {
    if (!this.held) return;
    this.held = false;
    if (this.tail) this._dropTail();
    if (this.word) {
      if (this.word.down) {
        this._dropDo();
        play('drop', 0.75 * this._loud());
      }
      this.word = null;
    }
    this.thick.to = TH;
    if (!calm.matches && this.pos.x > 0.03) this.fx.push({ k: 'star', t: -0.42, life: 0.6, x: () => this._tx() + 25, y: -34 });
    if (this._k() < 0.004) this._hush();
    go(this);
  }
  _hush() {
    if (!this.quiet) this.quiet = { t: 0, end: false };
  }
  _max() {
    const fast = clamp(Math.abs(this.vel) / 1600);
    this.tail = { t: 0 };
    this._thump(this.W, 1500);
    play('boom', 1);
    if (T.burst > 0.02) this.burst(this.W - R, 0, ((this.W + 175) / 640) * (0.86 + 0.14 * fast) * T.burst);
    this.chips(this.W - R, 0);
  }
  _thump(x, v) {
    this.rope.kick(x, v * T.bend);
  }
  _bend(x) {
    return this.rope.at(x);
  }
  _tx() {
    return R + this.pos.x * (this.W - R * 2);
  }
  // where \u30c9 stands: its arm runs into the start of the dash; pushed right when the page has no room on the left
  _do() {
    const h = this.H.x * (1 + this.punch.x),
      s = h / 1000,
      x = Math.max(6 - this.bl, 13 - DO.arm * s);
    return { x, y: -DO.mid * s, w: DO.w * s, h, s, arm: x + DO.arm * s };
  }
  _tailBox() {
    const f = this._do(),
      U = ART.nBox[0] - 70 + ART.eBox[0],
      edge = this.W + this.br - 10,
      s = Math.min((this.H.x * 1.12) / 1000, (edge - f.x - f.w - 10) / U),
      w = U * s,
      x = Math.min(this.W + 8, edge - w),
      up = clamp((this.W + 8 - x) / 90);
    return { s, x, y: -ART.nBox[1] * s * lerp(0.74, 1, up) - up * 26 };
  }
  _pieces() {
    const b = this._tailBox(),
      s = b.s,
      ex = b.x + (ART.nBox[0] - 70) * s,
      ey = b.y - 235 * s;
    return [
      ['n1', b.x, b.y, 0],
      ['n2', b.x, b.y, 0],
      ['e1', ex, ey, 0.05],
      ['o1', ex, ey, 0.05],
      ['e2', ex, ey, 0.09],
      ['o2', ex, ey, 0.09],
    ].map(([k, x, y, d]) => ({ k, x, y, s, d }));
  }
  _fall(k, x, y, s, vx, vy, w) {
    if (calm.matches) return;
    const P = PIECE[k];
    this.deb.push({ piece: k, x: x + P.cx * s, y: y + P.cy * s, vx, vy, r: 0, w, s, t: 0, life: 0.78 });
  }
  _dropDo() {
    const f = this._do();
    this._fall('do', f.x, f.y, f.s, -26, -150, -1.5);
    this._fall('da1', f.x, f.y, f.s, 40, -290, 3.4);
    this._fall('da2', f.x, f.y, f.s, 110, -240, 5.2);
  }
  _dropTail() {
    for (const p of this._pieces()) {
      if (this.tail.t < p.d + 0.05) continue;
      const i = 'n1n2e1o1e2o2'.indexOf(p.k) / 2;
      this._fall(p.k, p.x, p.y, p.s, 60 + i * 30, -120 - rnd(0, 150), p.k === 'n2' ? 1.6 : rnd(-3, 4));
    }
    this.tail = null;
  }

  step(dt, real) {
    const x0 = this._tx();
    if (this.dragging && this.word) {
      const p = this.pos;
      if (dt) {
        p.x += (p.to - p.x) * (1 - Math.exp(-dt * 55));
        p.v = 0;
      }
    } else if (dt) this.pos.step(dt);
    this.pos.x = clamp(this.pos.x, -0.02, 1.02);
    if (dt) this.vel = lerp(this.vel, (this._tx() - x0) / dt, 0.5);
    const v = this.pos.x,
      sp = Math.abs(this.vel),
      W = this.W;
    if (this.keyT > 0 && !this.dragging) {
      this.keyT -= real;
      if (this.keyT <= 0) this._release();
    }
    if (this.word) {
      this.word.t += real;
      if (!this.word.down && (this.word.t > 0.075 || calm.matches)) this._land();
      if (this.word.down) {
        this.thick.to = T.dash * (1 + 0.32 * T.crescendo * v) * (1 - 0.3 * clamp(sp / 2400));
        const st = Math.floor(v * 10 + 1e-3);
        if (st !== this.lastStep) {
          if (Loud.clock - this.lastTick > 0.05 && st > 0 && st < 10) {
            this.punch.v += 1.5;
            this._thump(0, 330 + 330 * v);
            play('don', 0.42 * this._loud(), 0.95 + 0.07 * st);
            this.lastTick = Loud.clock;
          }
          this.lastStep = st;
        }
        if (v > 0.992 && !this.tail) this._max();
        else if (v < 0.965 && this.tail) {
          this._dropTail();
          play('drop', 0.6 * this._loud(), 1.12);
        }
        if (v < 0.004 && this.word.t > 0.35 && this.moved) {
          this._dropDo();
          this.word = null;
          this.thick.to = TH;
          this._hush();
        }
      }
      if (v > 0.03) this.moved = true;
    } else {
      this.lastStep = Math.floor(v * 10 + 1e-3);
      if (this.held && v > 0.012) {
        this.word = { t: 0, down: false };
        this.quiet && (this.quiet.end = true);
      }
      if (!this.held) this.moved = false;
    }
    if (this.tail) this.tail.t += dt;
    this.H.to = this._H();
    this.smear.to = calm.matches ? 0 : clamp(this.vel / 52, -34, 34);
    if (sp > 620 && this.held && dt && !calm.matches && (this.lineT = (this.lineT || 0) + dt * clamp(sp / 700, 1, 4)) > 0.03) {
      this.lineT = 0;
      const dir = Math.sign(this.vel);
      for (const side of [-1, 1])
        this.fx.push({
          k: 'line',
          t: 0,
          life: rnd(0.16, 0.28),
          x: this._tx() - dir * rnd(-14, 46),
          y: side * rnd(24, 54),
          len: clamp(sp / 8, 60, 190) * rnd(0.55, 1),
          dir,
          w: rnd(2, 4.2),
        });
    }
    const ring = this.rope.step(dt);
    if (this.quiet) {
      const q = this.quiet;
      q.t += dt;
      if (!q.end && !this.held && q.t > 2.2) q.end = true;
      if (q.end) {
        q.o = (q.o || 0) + dt;
        if (q.o > 0.22) this.quiet = null;
      }
    }
    // the label hops out of the way of \u30c9
    const f = this._do(),
      top = this.word ? Math.min(0, f.y + 28 - 9) : 0;
    this.hop.to = top;
    this.lab.style.transform = Math.abs(this.hop.x) > 0.1 ? `translateY(${this.hop.x.toFixed(2)}px)` : '';
    this.ring.style.transform = `translate(${this._tx()}px,22px)`;
    return this.held || this.word || this.quiet || ring || this.dragging || !this.pos.still;
  }

  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 drawing: second ink first, then white edges, then black \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  _rope(g, a, b) {
    g.beginPath();
    g.moveTo(a, this._bend(a));
    for (let x = a + 5; x < b; x += 5) g.lineTo(x, this._bend(x));
    g.lineTo(b, this._bend(b));
  }
  _pill(g, a, b, w, col) {
    this._rope(g, a, Math.max(b, a + 0.01));
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  }
  _dashPath(x0, x1, th) {
    const L = x1 - x0;
    if (L < 6) return null;
    const s = th / 200;
    let cl = CAP_L * s,
      cr = CAP_R * s;
    const f = Math.min(1, L / (cl + cr));
    cl *= f;
    cr *= f;
    const grow = 0.34 * T.crescendo * this.pos.x;
    return toPath(DASH, (x, y, o) => {
      const px =
        x < CAP_L
          ? (x / CAP_L) * cl
          : x > DW - CAP_R
            ? L - ((DW - x) / CAP_R) * cr
            : cl + ((x - CAP_L) / (DW - CAP_L - CAP_R)) * (L - cl - cr);
      o[0] = x0 + px;
      o[1] = this._bend(x0 + px) + y * s * (1 - grow * 0.4 + grow * (px / L));
    });
  }
  paint(g) {
    const W = this.W,
      t = Loud.clock,
      v = this.pos.x;
    const tx = this._tx(),
      sm = this.smear.x,
      loud = calm.matches ? 0 : T.tremble * (this.held ? v * v : 0) * (this.tail ? 1.7 : 1),
      jit = (p, a = 1) => (Math.sin(t * 61 + p * 5.1) * 0.6 + Math.sin(t * 103 + p * 2.3) * 0.4) * loud * a;
    const burst = this.boom,
      f = this._do(),
      down = this.word && this.word.down;
    // dash: the filled part of the track
    const th = this.thick.x,
      rough = down || Math.abs(th - TH) > 1.2,
      start = down ? Math.max(4, f.arm + 2) : 1,
      dash = rough ? this._dashPath(start, tx + 5 - Math.max(0, sm) * 0.2, th) : null;
    // second ink
    const o = 4.2;
    g.save();
    g.translate(o, o);
    this._pill(g, TH / 2, W - TH / 2, TH, T.flat);
    if (dash) {
      g.fillStyle = T.flat;
      g.fill(dash);
    }
    this._thumb(g, tx, sm, T.flat);
    g.restore();
    if (burst) {
      this._pill(g, TH / 2, W - TH / 2, TH + 11, PAPER);
      if (dash) {
        g.strokeStyle = PAPER;
        g.lineWidth = 10;
        g.stroke(dash);
      }
      this._thumb(g, tx, sm, PAPER, 10);
    }
    // track, fill, dash, thumb
    this._pill(g, TH / 2, W - TH / 2, TH, INK);
    this._pill(g, TH / 2, W - TH / 2, TH - LINE * 2, PAPER);
    if (tx > R + 1) this._pill(g, TH / 2, tx, TH - 1, INK);
    this.marks('line');
    if (dash) {
      g.save();
      g.translate(0, jit(3, 0.5));
      g.fillStyle = INK;
      g.fill(dash);
      g.restore();
    }
    // letters that stand
    const list = [];
    if (this.word) {
      const k = clamp(this.word.t / 0.075),
        sy = down ? this.squash.x : lerp(1.75, 1.35, k),
        sx = down ? 1 + (1 - sy) * 0.55 : 0.72,
        dy = down ? 0 : -170 * (1 - k * k),
        base = f.y + f.h,
        mx = f.x + f.w * 0.36;
      if (this.word.t > 0.012 || down)
        for (const [i, k2] of ['do', 'da1', 'da2'].entries())
          list.push({
            k: k2,
            s: f.s,
            m: (c) => {
              c.translate(mx + jit(i, 1.5), base + dy + this._bend(4) * 0.8 + jit(i + 7, 1.5));
              c.scale(sx, sy);
              c.rotate(i ? jit(i + 11, 0.012) : 0);
              c.translate(f.x - mx, -f.h);
              c.scale(f.s, f.s);
            },
          });
    }
    if (this.tail)
      for (const p of this._pieces()) {
        const k = (this.tail.t - p.d) / 0.09;
        if (k <= 0) continue;
        const P = PIECE[p.k],
          z = k < 1 ? lerp(2.1, 0.9, out(k)) : 1 - 0.1 * Math.exp(-(k - 1) * 1.6) * Math.cos((k - 1) * 2.4),
          cx = p.x + P.cx * p.s,
          cy = p.y + P.cy * p.s,
          far = k < 1 ? 1 - out(k) : 0;
        list.push({
          k: p.k,
          s: p.s * z,
          m: (c) => {
            c.translate(cx + far * 60 + jit(P.cx, 1.7), cy - far * 40 + jit(P.cy, 1.7));
            c.rotate(jit(P.cx + 1, 0.016));
            c.scale(z * p.s, z * p.s);
            c.translate(-P.cx, -P.cy);
          },
        });
      }
    if (list.length) letters(g, list);
    // the thumb rides on top of the word, so you can always see what you are holding
    this._thumb(g, tx, sm, INK);
    this._thumb(g, tx, sm, PAPER, -LINE * 2);
    this.loose();
    this.marks('ticks', 'star');
    if (this.quiet) this._shhh(this.quiet);
  }
  _thumb(g, x, sm, col, grow = 0) {
    const a = x - Math.max(0, sm),
      b = x - Math.min(0, sm),
      w = R * 2 * (1 - Math.abs(sm) / 260) + grow;
    this._pill(g, a, b, w, col);
  }
  _shhh(q) {
    const lx = this.lab.offsetLeft + this.lab.offsetWidth + 12,
      w = Math.min(150, this.W - lx - 48);
    hush(this.g, this.W - w - 32, w, -37, 0.105, out(clamp(q.t / 0.75)), q.end ? 1 - clamp((q.o || 0) / 0.22) : 1);
  }
}
define('loud-slider', LoudSlider);
})();

/* === button === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=do,da1,da2,n1,n2,e1,o1,burst,chip,puff snd=don,boom,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-button \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30c9\u30f3! lands on it one letter at a time and dents it. Then the button springs back and throws the word off.
// Hold it down first and a bigger word comes; hold it all the way and it lands with the impact frame.
knobs({
  dent: { value: 17, min: 0, max: 34, step: 1, group: 'Motion', label: 'How deep it dents' },
  stay: { value: 0.46, min: 0.1, max: 1.6, step: 0.02, group: 'Motion', label: 'How long the word stays' },
  fling: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'How hard it throws it off' },
  charge: { value: 0.42, min: 0, max: 1, step: 0.02, group: 'Word', label: 'Bigger when held' },
});
const BH = 58,
  OFF = 4.6;
class LoudButton extends Stage {
  static css = `:host{width:220px;height:${BH}px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:20px}button:focus-visible{outline:3px solid ${INK};outline-offset:7px}.t{display:block;-webkit-text-stroke-color:#fff;will-change:transform}`;
  bleed = [360, 595, 360, 260];
  html() {
    return '<button type="button"><span class="t"><slot>Confirm</slot></span></button>';
  }
  setup() {
    this.btn = this.$('button');
    this.txt = this.$('.t');
    this.off = this.spring(OFF, 900, 34);
    this.pop = this.spring(1, 430, 13);
    this.sink = this.spring(0, 380, 17);
    this.rope = new Rope(0, 220, 36, 3000, 20, 1500);
    this.dents = [];
    this.leave = 0;
    this.hold = 0;
    const b = this.btn;
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      wake();
      this.off.to = 0.8;
      this.holding = true;
      this.hold = 0;
      go(this);
    });
    for (const k of ['pointerup', 'pointerleave', 'pointercancel'])
      b.addEventListener(k, () => {
        this.off.to = OFF;
        this.holding = false;
        go(this);
      });
    b.addEventListener('click', () => {
      wake();
      this._don(clamp((this.hold - 0.16) / 0.62));
      this.hold = 0;
      go(this);
      if (this.attr('type') === 'submit') this.internals?.form?.requestSubmit();
      else if (this.attr('type') === 'reset') this.internals?.form?.reset();
    });
  }
  sized() {
    this.rope.span(0, this.W);
  }
  _don(c) {
    this._throw(true);
    const h = 116 * T.word * (1 + T.charge * c),
      r = row(['do', 'n', 'e'], h, -0.05),
      big = c > 0.92;
    r.forEach((q, i) =>
      this.stand(q.g, this.W / 2 + q.x - r.w / 2, 9, h, {
        delay: i * 0.062,
        from: [0, -230],
        tilt: [-0.05, 0, 0.05][i],
        bend: (x) => this._top(x),
        is: { i },
        land: (s) => {
          const d = new Spring(0, 620, 21);
          d.to = T.dent * (1 + 0.5 * c) * LV(0.35, 1.15);
          d.v = 300;
          this.dents.push({ x: s.x, d });
          this.rope.kick(s.x, 420, 30);
          this.sink.v += 70;
          play('don', 0.42 + 0.16 * i, [0.92, 1.02, 1.16][i]);
          if (!i)
            this.mark('ticks', {
              x: s.x,
              y: -h * 0.35,
              r: h * 0.62,
              set: [
                [-2.7, 1, 5],
                [-2.42, 1.2, 5],
                [-2.14, 0.8, 4.5],
              ],
            });
          if (i === 2) {
            play('boom', big ? 1 : 0.32 + 0.4 * c, big ? 1 : 1.22);
            this.leave = T.stay;
            this.mark('ticks', {
              x: s.x,
              y: -h * 0.35,
              r: h * 0.58,
              set: [
                [-0.95, 0.8, 4.5],
                [-0.68, 1.2, 5],
                [-0.4, 1, 5],
              ],
            });
            this.puff(-8, BH - 12, -56, -26, 46);
            this.puff(this.W + 8, BH - 12, 56, -26, 46);
            this.puff(-2, BH + 4, -96, 6, 27);
            this.puff(this.W + 2, BH + 4, 96, 6, 27);
            if (big) {
              this.burst(this.W / 2, BH / 2, (this.W + 330) / 1000);
              this.chips(18, 8, 4, 1, 0.85);
              this.chips(this.W - 18, 8, 5, 1, 0.85);
            } else {
              this.chips(14, 10, 2, 0.62 + 0.3 * c, 0.7);
              this.chips(this.W - 14, 10, 3, 0.62 + 0.3 * c, 0.7);
            }
          }
        },
      }),
    );
  }
  _throw(fast) {
    if (!this.st.length) return;
    this.leave = 0;
    for (const d of this.dents) {
      d.d.to = 0;
      d.d.v = -260 * T.fling;
    }
    this.rope.kick(this.W / 2, -900 * T.fling, 70);
    this.pop.v += calm.matches ? 0 : 2.6 * T.fling;
    play('drop', fast ? 0.35 : 0.55, 0.95);
    for (const s of [...this.st])
      this.throw(s, [-170, 24, 190][s.i] * T.fling, (fast ? -420 : -640) * T.fling, [-3.4, 1.2, 4.4][s.i], { life: 0.9 });
  }
  _top(x) {
    let y = this.rope.at(x);
    for (const { x: q, d } of this.dents) y += d.x * Math.exp(-(((x - q) / 36) ** 2));
    return y;
  }
  step(dt) {
    if (this.holding) this.hold += dt;
    const c = clamp((this.hold - 0.16) / 0.62);
    this.tremble = 0;
    this.c = this.holding ? c : 0;
    if (this.leave > 0 && (this.leave -= dt) <= 0) this._throw();
    for (const d of this.dents) d.d.step(dt);
    this.dents = this.dents.filter((d) => d.d.to || !d.d.still);
    return this.rope.step(dt) || this.holding || this.leave > 0 || this.dents.some((d) => !d.d.still);
  }
  paint(g) {
    const W = this.W,
      off = this.off.x,
      j = calm.matches ? 0 : this.c * 1.3,
      t = Loud.clock,
      dx = OFF - off + Math.sin(t * 83) * j,
      dy = OFF - off + Math.cos(t * 71) * j + this.sink.x,
      mean = this._top(W / 2),
      amt = clamp(this.dents.reduce((a, d) => a + d.d.x, 0) / (3 * T.dent || 1)),
      z = this.pop.x;
    this.marks('puff');
    g.save();
    g.translate(W / 2 + dx, BH / 2 + dy);
    g.scale(z * (1 + amt * 0.035), z);
    g.translate(-W / 2, -BH / 2);
    const p = slab(
      0,
      0,
      W,
      BH,
      20,
      (x) => this._top(x),
      (x) => amt * 3.5 * Math.sin(clamp(x / W) * Math.PI) + this.rope.at(x) * 0.3,
    );
    if (this.boom) {
      g.strokeStyle = PAPER;
      g.lineWidth = 13;
      g.stroke(p);
    }
    box(g, p, off * 1);
    if (amt > 0.03 || this.c > 0) {
      g.save();
      g.clip(p);
      const a = Math.max(amt, 0);
      if (this.c > 0)
        dots(g, 0, 0, W, BH, (x, y) => this.c * 1.25 * (1 - Math.hypot((x - W / 2) / (W * 0.46), (y - BH / 2) / (BH * 0.62))));
      if (a > 0.03) dots(g, 0, 0, W, BH + 4, (x, y) => a * 1.1 * (y / BH - 0.2) * (Math.abs(x - W / 2) / (W / 2) - 0.12));
      g.fillStyle = INK;
      for (const { x, d } of this.dents) {
        const k = clamp(d.x / (T.dent || 1), 0, 1.3);
        if (k < 0.2) continue;
        for (const [q, l] of [
          [-1, 30],
          [1, 30],
          [-1, 18],
          [1, 18],
        ]) {
          const x0 = x + q * (l > 20 ? 20 : 12),
            y0 = this._top(x0) + (l > 20 ? 5 : 10);
          lens(g, x0, y0, x0 + q * l * k, y0 + (l > 20 ? 1 : 8) * k - 3, 1.5 * k);
        }
      }
      g.restore();
    }
    edge(g, p);
    g.restore();
    this.txt.style.transform = `translate(${dx.toFixed(2)}px,${(dy + mean * 0.62).toFixed(2)}px) scale(${(z * (1 + amt * 0.08)).toFixed(3)},${(z * (1 - amt * 0.26)).toFixed(3)})`;
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-button', LoudButton);
})();

/* === toggle === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=ka,chi,tuA,tuB,tuC snd=switch,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-toggle \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30ab\u30c1\u30c3 (the click of a switch) stamps down where the knob is and squeezes it out to the other end. It stays in the track: it is the "on" fill.
// Switch it off and the knob comes back through it and knocks the letters out.
knobs({
  slam: { value: 1.9, min: 1, max: 3.5, step: 0.05, group: 'Word', label: 'Size when it hits' },
  shove: { value: 1, min: 0.3, max: 2, step: 0.05, group: 'Motion', label: 'Shove' },
  nudge: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Track nudge' },
});
const TW = 138,
  TK = 46,
  KR = 17,
  LH = 30;
class LoudToggle extends Stage {
  static observedAttributes = ['checked'];
  bleed = [160, 190, 160, 180];
  static css = `:host{display:inline-flex;align-items:center;gap:20px}button{position:relative;z-index:1;width:${TW}px;height:${TK}px;border-radius:99px}button:focus-visible{outline:3px solid ${INK};outline-offset:7px}label{cursor:pointer}`;
  html() {
    return `<label class="t" for="b">${this.safe('label', 'Notifications')}</label><button id="b" type="button" role="switch" aria-checked="false" aria-label="${this.safe('label', 'Notifications')}"></button>`;
  }
  setup() {
    this.btn = this.$('button');
    this.met = true;
    this.on = this.hasAttribute('checked');
    this.k = this.spring(this.on ? 1 : 0, 520, 27);
    this.z = this.spring(1, 380, 21);
    this.nud = this.spring(0, 620, 18);
    this.dip = this.spring(0, 700, 19);
    this.dot = this.spring(this.on ? 1 : 0, 90, 18);
    this.btn.addEventListener('click', () => {
      wake();
      this.toggle(!this.on);
      this.emit('input');
      this.emit('change');
    });
    this.fit();
    if (this.on) this._word(true);
    this._aria();
  }
  start0() {
    this.toggle(this.hasAttribute('checked'));
  }
  get checked() {
    return this.on;
  }
  set checked(v) {
    this.toggle(!!v);
  }
  attributeChangedCallback(k, a, v) {
    if (this.cv) this.toggle(v !== null);
  }
  _aria() {
    this.btn.setAttribute('aria-checked', this.on);
    this.internals?.setFormValue?.(this.on ? this.attr('value', 'on') : null);
  }
  origin() {
    return this.btn.offsetTop;
  }
  fit() {
    this.X = this.btn.offsetLeft;
  }
  sized() {
    this.fit();
  }
  toggle(v) {
    if (v === this.on) return;
    this.on = v;
    this._aria();
    this.met = false;
    if (v) this._word();
    else {
      play('switch', 0.7, 0.84);
      this.k.to = 0;
      this.k.v = -15 * T.shove;
      this.dot.to = 0;
      const l = this.st;
      l.forEach((s, i) => this.throw(s, -70 + i * 55, -330 - rnd(0, 120), -3 + i * 2.6, { life: 0.72, e: 0.75 }));
      this.st = [];
    }
    go(this);
  }
  _word(still) {
    this.st = [];
    const r = row(['ka', 'chi', 'tu'], LH, -0.02),
      x0 = (TW - TK + 14 - r.w) / 2;
    this.gx = x0 - 2;
    r.forEach((q, i) => {
      const s = this.stand(q.g, 0, 0, q.h, {
        from: [-16, -150],
        dur: 0.075,
        kick: 0.72,
        is: { ox: x0 + q.x, i },
        land: (s) => {
          if (s.i) return;
          this.k.to = 1;
          this.k.v = 19 * T.shove;
          this.dot.to = 1;
          play('switch', 0.85, 1);
          this.z.x = calm.matches ? 1 : T.slam;
          this.z.v = 0;
          this.dip.v = calm.matches ? 0 : 260;
          for (const [y, l] of [
            [9, 44],
            [TK / 2 + 2, 62],
            [TK - 9, 40],
          ])
            this.mark('line', { x: this.X + TW - TK + 12, y, len: l, dir: 1, w: 2.6, life: 0.24 });
        },
      });
      if (still) {
        s.t = 0;
        s.down = true;
      }
    });
    this._place();
  }
  _place() {
    const z = this.z.x;
    for (const s of this.st) {
      s.x = this.X + this.gx + (s.ox - this.gx) * z + this.nud.x;
      s.base = TK / 2 + (LH / 2 + 1) * z + this.dip.x;
      s.big.x = s.big.to = z;
      s.big.v = 0;
      s.e = s.down ? clamp((z - 1.04) / 0.5) : 1;
    }
  }
  step() {
    const hit = this.on ? this.k.x > 0.985 : this.k.x < 0.015;
    if (hit && !this.met) {
      this.met = true;
      const d = this.on ? 1 : -1;
      this.nud.v += 190 * d * T.nudge * (calm.matches ? 0 : 1);
      if (!this.on) play('drop', 0.3, 1.15);
      this.mark('ticks', {
        x: this.X + (this.on ? TW - TK / 2 : TK / 2),
        y: TK / 2,
        r: TK / 2 + 7,
        len: 15,
        w: 0.8,
        set: this.on
          ? [
              [-1.05, 0.9, 5],
              [-0.7, 1.2, 5.5],
              [-0.35, 0.9, 5],
            ]
          : [
              [-2.1, 0.9, 5],
              [-2.45, 1.2, 5.5],
              [-2.8, 0.9, 5],
            ],
      });
    }
    this._place();
  }
  paint(g) {
    const x = this.X + this.nud.x,
      kx = x + TK / 2 + clamp(this.k.x, -0.04, 1.04) * (TW - TK),
      sm = clamp(this.k.v * 1.1, -16, 16);
    g.save();
    g.translate(0, this.dip.x);
    const p = slab(x, 0, TW, TK, TK / 2);
    box(g, p, 4.4 - this.dip.x * 0.4);
    if (this.dot.x > 0.03) {
      g.save();
      g.clip(p);
      dots(g, x, 0, x + TW, TK, (a, b) => this.dot.x * 1.1 * (b / TK - 0.42));
      g.restore();
    }
    edge(g, p);
    g.save();
    g.clip(p);
    this.marks('line');
    g.restore();
    g.beginPath();
    g.moveTo(Math.max(x + TK / 2, kx - Math.max(0, sm)), TK / 2);
    g.lineTo(Math.min(x + TW - TK / 2, kx - Math.min(0, sm)) + 0.01, TK / 2);
    g.strokeStyle = INK;
    g.lineWidth = KR * 2 + LINE;
    g.stroke();
    g.strokeStyle = PAPER;
    g.lineWidth = KR * 2 - LINE;
    g.stroke();
    g.restore();
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-toggle', LoudToggle);
})();

/* === checkbox === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=re,chip snd=switch,don,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-checkbox \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// The tick is the letter \u30ec. In Japanese a check mark is called \u30ec\u70b9, "the re mark". It drops in and dents the box.
knobs({
  slam: { value: 3, min: 1, max: 5, step: 0.1, group: 'Word', label: 'Size when it falls' },
  squash: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'Box squash' },
});
const B = 34;
class LoudCheckbox extends Stage {
  static observedAttributes = ['checked'];
  bleed = [130, 190, 130, 180];
  static css = `button{display:flex;align-items:center;padding:4px 0 4px ${B + 16}px;min-height:44px;text-align:left}button:focus-visible{outline:3px solid ${INK};outline-offset:6px;border-radius:10px}`;
  html() {
    return `<button type="button" role="checkbox" aria-checked="false"><span class="t"><slot>Remember me</slot></span></button>`;
  }
  setup() {
    this.btn = this.$('button');
    this.txt = this.$('.t');
    this.on = this.hasAttribute('checked');
    this.sq = this.spring(1, 560, 14);
    this.hop = this.spring(0, 520, 15);
    this.dot = this.spring(this.on ? 1 : 0, 120, 20);
    this.press = this.spring(0, 800, 34);
    this.btn.addEventListener('pointerdown', () => {
      wake();
      this.press.to = 2.4;
      go(this);
    });
    for (const k of ['pointerup', 'pointerleave', 'pointercancel'])
      this.btn.addEventListener(k, () => {
        this.press.to = 0;
        go(this);
      });
    this.btn.addEventListener('click', () => {
      wake();
      this.toggle(!this.on);
      this.emit('input');
      this.emit('change');
    });
    if (this.on) this._re(true);
    this._aria();
  }
  start0() {
    this.toggle(this.hasAttribute('checked'));
  }
  get checked() {
    return this.on;
  }
  set checked(v) {
    this.toggle(!!v);
  }
  attributeChangedCallback(k, a, v) {
    if (this.cv) this.toggle(v !== null);
  }
  _aria() {
    this.btn.setAttribute('aria-checked', this.on);
    this.internals?.setFormValue?.(this.on ? this.attr('value', 'on') : null);
  }
  sized() {
    this.Y = (this.HH - B) / 2;
  }
  toggle(v) {
    if (v === this.on) return;
    this.on = v;
    this._aria();
    if (v) this._re();
    else {
      for (const s of [...this.st]) this.throw(s, 95, -390, 6.5, { life: 0.78 });
      this.dot.to = 0;
      this.sq.v += 5 * T.squash;
      play('drop', 0.42, 1.2);
    }
    go(this);
  }
  _re(still) {
    const h = 38;
    this.sized();
    const s = this.stand('re', B / 2 + 5.5, 0, h, {
      tilt: -0.13,
      from: [70, -190],
      dur: 0.085,
      d: 24,
      size: T.slam * 0.62,
      kick: 0.7,
      bend: () => this.Y + B - 5 + this.hop.x * 0.4,
      land: () => {
        this.sq.x = calm.matches ? 1 : lerp(1, 0.66, T.squash);
        this.sq.v = 0;
        this.dot.to = 1;
        this.hop.v = calm.matches ? 0 : -150;
        play('switch', 0.5, 1.28);
        play('don', 0.4, 1.34);
        this.mark('ticks', {
          x: B / 2,
          y: this.Y + B / 2,
          r: B * 0.86,
          len: 15,
          w: 0.85,
          set: [
            [-2.05, 0.9, 5],
            [-2.4, 1.2, 5.5],
            [-2.75, 0.9, 5],
            [2.5, 0.7, 4],
            [2.15, 0.8, 4],
          ],
        });
        this.chips(B / 2, this.Y, 3, 0.5, 0.45);
      },
      after: (s) => {
        const k = clamp((s.big.x - 1) / 0.5);
        s.e = lerp(0.95, 1, k);
        s.y = k;
      },
    });
    if (still) {
      s.t = 0;
      s.down = true;
      s.y = 0;
    }
  }
  paint(g) {
    const y = this.sq.x,
      w = 1 + (1 - y) * 0.6,
      pr = this.press.x;
    g.save();
    g.translate(B / 2 + pr, this.Y + B + pr);
    g.scale(w, y);
    g.translate(-B / 2, -B);
    const p = slab(0, 0, B, B, 8.5);
    box(g, p, 4.2 - pr);
    if (this.dot.x > 0.03) {
      g.save();
      g.clip(p);
      dots(g, 0, 0, B, B, (a, b) => this.dot.x * 1.05 * ((a + b) / (B * 2) - 0.42));
      g.restore();
    }
    edge(g, p);
    g.restore();
    this.txt.style.transform = Math.abs(this.hop.x) > 0.05 ? `translateY(${this.hop.x.toFixed(2)}px)` : '';
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-checkbox', LoudCheckbox);
})();

/* === input === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=ka,ta,tuA,tuB,tuC,n1,n2,e1,o1,dash,puff snd=key,don,swish,drop,switch
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-input \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30ab\u30bf\u30ab\u30bf is the sound of typing. One letter hops off the caret per key, bigger and higher the faster you go.
// Backspace drops a small \u30c3. Enter is \u30bf\u30fc\u30f3!, the last key hit hard: it lands on the field and your line shoots off.
knobs({
  heat: { value: 1, min: 0, max: 2, step: 0.05, group: 'Word', label: 'Bigger when fast' },
  slam: { value: 100, min: 56, max: 130, step: 2, group: 'Word', label: 'Enter size' },
  hop: { value: 1, min: 0.4, max: 1.8, step: 0.05, group: 'Motion', label: 'How high letters hop' },
  dent: { value: 1, min: 0, max: 2.5, step: 0.05, group: 'Motion', label: 'How much the field gives' },
});
// where each hop goes, so a fast run fans out instead of piling up on the caret
const HOPS = [
  [-36, 1],
  [190, 0.9],
  [-210, 0.84],
  [84, 1.16],
  [300, 0.74],
  [-128, 1.08],
];
const IH = 54,
  PAD = 20,
  ENTER = ['ta', 'bar', 'n', 'e'];
class LoudInput extends Stage {
  static css = `:host{width:320px;height:${IH}px}input{position:absolute;inset:0;z-index:1;width:100%;padding:0 ${PAD}px;font-size:18px;font-weight:600;border-radius:16px;caret-color:${INK};-webkit-user-select:text;user-select:text;outline:none}input::placeholder{color:#7a746c;font-weight:500;opacity:1}`;
  bleed = [150, 385, 300, 300];
  html() {
    const a = (k, d) => this.safe(k, d),
      p = a('placeholder', '');
    return `<input type="text" placeholder="${p}" aria-label="${a('label', '') || p || 'Message'}" enterkeyhint="send" autocomplete="off" spellcheck="false">`;
  }
  setup() {
    const i = (this.inp = this.$('input'));
    this.f = this.spring(0, 620, 30);
    this.sink = this.spring(0, 420, 18);
    this.rope = new Rope(0, 320, 44, 3000, 21, 1500);
    this.hot = 0;
    this.alt = 0;
    this.leave = 0;
    this.shot = null;
    i.addEventListener('focus', () => {
      this.f.to = 1;
      go(this);
    });
    i.addEventListener('blur', () => {
      this.f.to = 0;
      go(this);
    });
    i.addEventListener('pointerdown', wake);
    i.addEventListener('keydown', (e) => {
      wake();
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        this.send();
      }
    });
    i.addEventListener('input', (e) => {
      this.internals?.setFormValue?.(i.value);
      /^delete/.test(e.inputType || '') ? this._back() : this._key();
      go(this);
    });
  }
  sized() {
    this.rope.span(0, this.W);
  }
  start0() {
    this.value = this.attr('value', '');
  }
  get value() {
    return this.inp.value;
  }
  set value(v) {
    this.inp.value = v;
    this.internals?.setFormValue?.(v);
  }
  _font() {
    const c = getComputedStyle(this.inp);
    return `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
  }
  _caret() {
    const i = this.inp;
    this.g.font = this._font();
    return clamp(
      PAD + this.g.measureText(i.value.slice(0, i.selectionStart ?? i.value.length)).width - i.scrollLeft,
      PAD,
      this.W - PAD,
    );
  }
  _key() {
    const k = (this.hot = Math.min(1, this.hot + 0.17)),
      z = k * T.heat,
      x = this._caret(),
      h = (28 + 20 * z) * T.word,
      [hx, hy] = HOPS[this.alt % 6],
      g = this.alt++ & 1 ? 'ta' : 'ka';
    if (this.st.length) this._throw(true);
    this.toss(
      g,
      x + 4,
      14,
      h,
      hx * (0.75 + 0.35 * z) + rnd(-16, 16),
      -(370 + 170 * z) * hy * T.hop,
      clamp(hx / 70, -3, 3) + rnd(-0.6, 0.6),
      { life: 0.6 + 0.14 * k, g: 1450, pop: true },
    );
    this.rope.kick(x, (150 + 260 * z) * T.dent, 24);
    this.mark('ticks', {
      x,
      y: 6,
      r: 9 + h * 0.16,
      len: 8 + 7 * k,
      w: 0.62,
      life: 0.24,
      set: [
        [-2.35, 0.8, 4],
        [-1.9, 1.1, 4.5],
        [-1.24, 1.1, 4.5],
        [-0.8, 0.8, 4],
      ],
    });
    play('key', 0.4 + 0.35 * k, (g === 'ka' ? 1 : 1.13) * (0.94 + 0.2 * k));
  }
  _back() {
    const x = this._caret();
    this.toss('tu', x + 6, 18, 40 * T.word, rnd(-40, 30), -170 * T.hop, rnd(-2, 2), { life: 0.5, g: 1700, pop: true });
    this.rope.kick(x, -120 * T.dent, 22);
    play('key', 0.34, 0.76);
  }
  send() {
    const text = this.inp.value,
      W = this.W;
    this._throw(true);
    if (!text.trim()) {
      this.rope.kick(W / 2, 170 * T.dent, 50);
      play('key', 0.3, 0.7);
      go(this);
      return;
    }
    this.shot = { text, font: this._font(), x: PAD - this.inp.scrollLeft, t: 0, off: false };
    this.emit('submit', { value: text });
    this.internals?.form?.requestSubmit(); // before the field is cleared, so the form still has the line
    this.value = '';
    this.hint = this.inp.placeholder || this.hint;
    this.inp.placeholder = '';
    const u = row(ENTER, 1000, -0.02).w / 1000,
      h = Math.min(T.slam * T.word, (W + 24) / u, (W + Math.min(this.bl, this.br) * 1.6) / u),
      r = row(ENTER, h, -0.02);
    r.forEach((q, i) =>
      this.stand(q.g, W / 2 + q.x - r.w / 2, q.g === 'bar' ? 8 - h * 0.36 : 8, h, {
        delay: i * 0.048,
        from: [0, -210],
        tilt: [-0.04, 0, 0, 0.05][i],
        bend: (x) => this._top(x),
        is: { i },
        land: (s) => {
          this.rope.kick(s.x, 520 * T.dent, 34);
          this.sink.v += 60 * T.dent;
          play('don', 0.24 + 0.1 * i, [0.95, 1.02, 1.1, 1.24][i]);
          if (!i)
            this.mark('ticks', {
              x: s.x,
              y: -h * 0.4,
              r: h * 0.6,
              set: [
                [-2.7, 1, 5],
                [-2.42, 1.2, 5],
                [-2.14, 0.8, 4.5],
              ],
            });
          if (i === 3) {
            this.leave = 0.44;
            if (this.shot) this.shot.off = true;
            play('swish', 0.75, 1.06);
            play('switch', 0.5, 0.86);
            this.mark('ticks', {
              x: s.x,
              y: -h * 0.4,
              r: h * 0.56,
              set: [
                [-0.95, 0.8, 4.5],
                [-0.68, 1.2, 5],
                [-0.4, 1, 5],
              ],
            });
            for (const [y, l] of [
              [13, 120],
              [27, 190],
              [41, 140],
            ])
              this.mark('line', { x: W + 74, y, len: l, dir: 1, w: 3.6, life: 0.3 });
            this.puff(-6, IH - 8, -60, -14, 34);
            this.puff(-2, IH + 4, -96, 8, 22);
          }
        },
      }),
    );
    go(this);
  }
  _throw(fast) {
    if (!this.st.length) return;
    this.leave = 0;
    if (this.shot) this.shot.off = true;
    this.rope.kick(this.W / 2, -520 * T.dent, 80);
    play('drop', fast ? 0.25 : 0.42, 1);
    for (const s of [...this.st])
      this.throw(s, [-190, -60, 70, 200][s.i], -480 - 60 * (s.i & 1), [-3.6, -1.4, 1.6, 4.6][s.i], { life: 0.85 });
  }
  _top(x) {
    return this.rope.at(x) + this.sink.x;
  }
  step(dt) {
    this.hot = Math.max(0, this.hot - dt * 0.42);
    if (this.leave > 0 && (this.leave -= dt) <= 0) this._throw();
    const q = this.shot;
    if (q && ((q.off && (q.t += dt) > 0.24) || (calm.matches && !this.st.some((s) => !s.down)))) {
      this.shot = null;
      this.inp.placeholder = this.hint || '';
    }
    return this.rope.step(dt) || this.leave > 0 || !!this.shot || this.hot > 0;
  }
  paint(g) {
    const W = this.W,
      f = this.f.x,
      p = slab(
        0,
        0,
        W,
        IH,
        16,
        (x) => this._top(x),
        (x) => this.rope.at(x) * 0.3 + this.sink.x,
      );
    this.marks('puff');
    box(g, p, lerp(4.4, 6.4, f), lerp(LINE, 4.2, f));
    g.save();
    g.clip(p);
    dots(g, W * 0.5, 0, W, IH + 4, (x, y) => 0.95 * (x / W + (y / IH) * 0.42 - 1.06) * 3);
    g.restore();
    const q = this.shot;
    if (q) {
      const k = clamp(q.t / 0.24),
        e = k * k;
      g.save();
      if (!q.off || k < 0.12) g.clip(p);
      g.translate(q.x + e * (W + 220), IH / 2 + 1 + this.sink.x);
      g.transform(1 + 1.5 * k, 0, -0.42 * k, 1 - 0.2 * k, 0, 0);
      g.font = q.font;
      g.textBaseline = 'middle';
      g.fillStyle = INK;
      g.fillText(q.text, 0, 0);
      g.restore();
    }
    edge(g, p, lerp(LINE, 4.2, f));
    this.inp.style.transform = Math.abs(this.sink.x) > 0.05 ? `translateY(${this.sink.x.toFixed(2)}px)` : '';
    this.marks('line');
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-input', LoudInput);
})();

/* === progress === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=go,go1,go2,puff,chip snd=don,boom,drop,rumble
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-progress \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30b4\u30b4\u30b4 is the rumble of something big on its way. Each \u30b4 breaks out of the bar as the fill reaches it, and each is bigger.
// At 100 the rumble stops: solid ink runs through the bar and knocks them all off.
knobs({
  grow: { value: 1, min: 0.5, max: 1.25, step: 0.01, group: 'Word', label: 'How big it gets' },
  tremble: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Tremble' },
  quake: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Bar shake' },
  rumble: { value: 1, min: 0, max: 1.5, step: 0.05, group: 'Sound', label: 'Rumble' },
});
const PH = 38,
  GO = [27, 32, 39, 49, 65, 91];
class LoudProgress extends Stage {
  static observedAttributes = ['value', 'label'];
  static css = `:host{width:340px}.bar{height:${PH}px}.cap{display:flex;justify-content:space-between;margin:14px 5px 0;font-size:16px}output{font-weight:500;font-variant-numeric:tabular-nums;color:#6d6862}`;
  bleed = [120, 170, 150, 190];
  html() {
    return `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div><div class="cap" aria-hidden="true"><span class="t"></span><output class="t">0%</output></div>`;
  }
  setup() {
    this.bar = this.$('.bar');
    this.val = clamp(+this.attr('value', 0), 0, 100);
    this.pos = this.spring(this.val / 100, 130, 23);
    this.rope = new Rope(0, 340, 44, 2600, 15, 1900);
    this.up = [];
    this.act = 0;
    this.wipe = this.val >= 100 ? 1 : 0;
    this.clear = 0;
    this.beat = 0;
    this._show();
    this.hide = () => {
      if (document.hidden) hum('rumble', 0);
    };
  }
  _in() {
    document.addEventListener('visibilitychange', this.hide);
  }
  _out() {
    hum('rumble', 0);
    document.removeEventListener('visibilitychange', this.hide);
  }
  attributeChangedCallback(k, _, v) {
    if (!this.bar) return;
    k === 'value' ? (this.value = +v) : this._show();
  }
  get value() {
    return this.val;
  }
  set value(v) {
    v = clamp(+v || 0, 0, 100);
    if (v === this.val) return;
    const was = this.val;
    this.val = v;
    this.pos.to = v / 100;
    this.act = 1;
    if (v < was) {
      this.lead = false;
      if (this.wipe) this.clear = 0.001;
      if (!v) {
        this.pos.x = calm.matches ? 0 : this.pos.x;
      }
    }
    this._show();
    go(this);
  }
  _show() {
    const l = this.attr('label', 'Downloading'),
      n = Math.round(this.val);
    this.$('span').textContent = l;
    this.$('output').textContent = n + '%';
    this.bar.setAttribute('aria-valuenow', n);
    this.bar.setAttribute('aria-label', l);
  }
  sized() {
    this.rope.span(0, this.W);
    const z = Math.min(1, (this.W - 24) / 300) * T.word,
      s = GO.map((h, i) => h * z * (1 + ((T.grow - 1) * i) / 5)),
      w = s.map((h) => (h * GLYPH.go.w) / 1000),
      gap = (this.W - 26 - w.reduce((a, b) => a + b, 0)) / 5;
    let x = 12;
    this.lay = s.map((h, i) => {
      const q = { h, x: x + w[i] / 2, at: (x + w[i] * (i === 5 ? 0.42 : 0.6)) / this.W };
      x += w[i] + gap;
      return q;
    });
    for (const s of this.st) {
      const q = this.lay[s.i];
      s.x = q.x;
      s.s = q.h / 1000;
    }
  }
  _pop(i) {
    const q = this.lay[i],
      k = i / 5;
    this.up[i] = true;
    this.stand('go', q.x, PH - 6, q.h, {
      dur: 0.001,
      from: [0, 0],
      size: 0.25,
      kick: 1.25,
      d: 17,
      bend: (x) => this.rope.at(x),
      is: { i },
      land: () => {
        this.rope.kick(q.x, -(260 + 460 * k) * T.quake, 18 + 22 * k);
        play('don', 0.2 + 0.4 * k, 0.62 + 0.03 * (5 - i));
        if (i > 2)
          this.mark('ticks', {
            x: q.x,
            y: PH - 6 - q.h * 0.55,
            r: q.h * 0.62,
            w: 0.7 + 0.3 * k,
            set: [
              [-1.15, 0.8, 4.5],
              [-0.82, 1.1, 5],
              [-0.46, 1.1, 5],
              [-0.12, 0.8, 4.5],
            ],
          });
      },
    });
  }
  step(dt, real) {
    const v = this.pos.x,
      W = this.W,
      done = this.val >= 100;
    this.act = done && this.wipe ? 0 : Math.max(0, this.act - real * 0.8);
    if (this.clear) {
      this.clear += dt / 0.2;
      if (this.clear >= 1) this.clear = this.wipe = 0;
    }
    if (!this.wipe)
      this.lay.forEach((q, i) => {
        if (v >= q.at && this.pos.to >= q.at && !this.up[i]) this._pop(i);
        else if (this.pos.to < q.at && this.up[i]) {
          this.up[i] = false;
          const s = this.st.find((s) => s.i === i);
          if (s) this.throw(s, rnd(-60, 60), -260, rnd(-3, 3), { life: 0.7 });
        }
      });
    if (done && !this.wipe && v > 0.985) {
      this.wipe = 0.001;
      play('boom', 0.6, 1.25);
      play('drop', 0.5, 1);
      this.emit('done');
    }
    if (this.wipe && this.wipe < 1 && !this.clear) {
      this.wipe = calm.matches ? 1 : Math.min(1, this.wipe + dt / 0.26);
      for (const s of [...this.st])
        if (this.wipe * W > s.x - 8) {
          this.up[s.i] = false;
          this.rope.kick(s.x, 420 * T.quake, 26);
          this.throw(s, 150 + 40 * s.i, -430 - 34 * s.i, 2.4 + rnd(0, 3), { life: 0.9 });
        }
      if (this.wipe >= 1) {
        this.up = [];
        this.puff(W + 4, PH - 6, 74, -12, 34);
        this.puff(W, PH + 4, 100, 10, 22);
        this.mark('star', { x: W - 6, y: -16, t: -0.4, life: 0.62, s: 18 });
      }
    }
    const loud = this.act * v ** 1.4;
    this.tremble = calm.matches ? 0 : T.tremble * loud * 1.5;
    hum('rumble', this.wipe ? 0 : 0.75 * T.rumble * this.act * v ** 1.2, 0.8 + 0.4 * v);
    if (this.act > 0 && !this.wipe && dt) {
      this.beat -= dt;
      if (this.beat <= 0 && this.st.length) {
        this.beat = 0.055;
        const s = this.st[Math.floor(rnd(0, this.st.length - 0.01))];
        this.rope.kick(s.x + rnd(-20, 20), rnd(-1, 1) * 190 * loud * T.quake, 20);
      }
    }
    return this.rope.step(dt) || this.act > 0 || !!this.clear || (this.wipe > 0 && this.wipe < 1) || this.fx.length > 0;
  }
  paint(g) {
    const W = this.W,
      y = (x) => this.rope.at(x),
      p = slab(0, 0, W, PH, PH / 2, y, (x) => y(x) * 0.55),
      x1 = clamp(this.pos.x) * W;
    this.marks('puff');
    box(g, p);
    g.save();
    g.clip(p);
    if (x1 > 1 && this.wipe < 1)
      dots(g, 0, -6, x1 + 2, PH + 8, (x, b) => clamp((x1 - x) / 30) * (0.5 + (0.62 * b) / PH), 5.2, 2.7);
    if (this.wipe) {
      const a = this.clear * W,
        b = this.wipe * W;
      g.fillStyle = INK;
      g.fillRect(a, -30, Math.max(0, b - a), PH + 60);
      if (this.wipe < 1) spikes(g, b, 0, PH, 40);
    }
    g.restore();
    edge(g, p);
    this.standing();
    this.loose();
    this.marks('ticks', 'star');
  }
}
define('loud-progress', LoudProgress);
})();

/* === inbox === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=sa,tuA,tuB,tuC,q,puff snd=swish,pop,key
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-inbox \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// Archive a message and it is gone before you see it go: \u30b5\u30c3. When the last one leaves there is one more sound effect,
// \u30b7\u30fc\u30f3, which is how comics write silence. It is thin, slow and makes no noise.
knobs({
  whip: { value: 1, min: 0.4, max: 1.8, step: 0.05, group: 'Motion', label: 'How fast rows leave' },
  swipe: { value: 54, min: 30, max: 80, step: 1, group: 'Word', label: 'Swipe word size' },
  slow: { value: 1.7, min: 0.4, max: 4, step: 0.1, group: 'Motion', label: 'Seconds to write the silence' },
  quiet: { value: 0.04, min: 0.02, max: 0.08, step: 0.002, group: 'Word', label: 'Silence size' },
});
const HEAD = 52,
  ROW = 58,
  ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3.5 4.5h17v4h-17zM5 8.5V19.5h14V8.5M12 11.5v5M9.6 14.3 12 16.7l2.4-2.4"/></svg>`;
class LoudInbox extends Stage {
  static css = `:host{width:340px;height:${HEAD + ROW * 3 + 6}px}section{position:absolute;inset:0;z-index:1}header{display:flex;align-items:center;justify-content:space-between;height:${HEAD}px;padding:0 8px 0 20px}h2{margin:0;font:inherit;font-size:18px}h2 span{margin-left:8px;font-weight:500;color:#6d6862;font-variant-numeric:tabular-nums}
ul{list-style:none;margin:0;padding:0;position:absolute;left:0;right:0;top:${HEAD}px}li{position:absolute;left:0;right:0;top:0;height:${ROW}px;display:flex;align-items:center;padding-left:20px;touch-action:pan-y;cursor:grab;will-change:transform}li::before{content:"";position:absolute;left:20px;right:20px;top:0;height:2px;background:#e6dfd7}
.w{flex:1;min-width:0;display:grid;gap:3px;font-size:15px}.w span{font-weight:500;font-size:14px;color:#6d6862;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}time{font-weight:500;font-size:13px;color:#6d6862;margin-left:10px}
.ar,.undo{min-width:48px;height:44px;display:grid;place-items:center;border-radius:12px}.ar{margin:0 6px 0 4px}.undo{padding:0 12px;font-size:15px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}.undo[hidden]{display:none}button:focus-visible{outline:3px solid ${INK};outline-offset:-3px}@media(hover:hover){.ar:hover{background:${INK};color:#fff}}
.none{position:absolute;left:0;right:0;margin:0;top:${HEAD + ROW * 1.5 + 22}px;text-align:center;font-weight:500;font-size:14px;color:#6d6862}`;
  bleed = [90, 120, 230, 120];
  html() {
    return `<section><header><h2>${this.safe('label', 'Inbox')}<span></span></h2><button class="undo" type="button" hidden>Undo</button></header><ul></ul><p class="none" role="status"></p></section>`;
  }
  setup() {
    this.sec = this.$('section');
    this.ul = this.$('ul');
    this.undo = this.$('.undo');
    this.none = this.$('.none');
    this.nud = this.spring(0, 560, 17);
    this.tone = this.spring(0, 30, 11);
    this.rope = new Rope(0, 340, 40, 2600, 20, 1700);
    this.rows = [];
    this.gone = [];
    this.wait = -1;
    this.hush = null;
    this.undo.addEventListener('click', () => {
      wake();
      this.restore();
    });
    this.kids((all) => {
      if (!this.rows.length)
        this.items = all.map((c) => ({ from: c.dataset.from || '', time: c.dataset.time, text: c.textContent.trim() }));
    });
  }
  sized() {
    this.rope.span(0, this.W);
  }
  get items() {
    return this.rows.map((r) => r.it);
  }
  set items(l) {
    this.ul.textContent = '';
    this.gone = [];
    this.rows = l.slice(0, 3).map((it, i) => this._row(it, i));
    this._count();
    go(this);
  }
  _row(it, i) {
    const li = document.createElement('li');
    li.innerHTML = `<div class="w"><b></b><span></span></div><time></time><button class="ar" type="button">${ICON}</button>`;
    const [b, s, t, a] = ['b', 'span', 'time', 'button'].map((q) => li.querySelector(q));
    b.textContent = it.from;
    s.textContent = it.text;
    t.textContent = it.time || '';
    a.setAttribute('aria-label', `Archive message from ${it.from}`);
    const r = { it, li, i, x: new Spring(0, 420, 27), y: new Spring(i * ROW, 420, 25), t: -1, drag: null };
    this.ul.append(li);
    a.addEventListener('click', () => {
      wake();
      this.archive(r);
    });
    li.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('button') || r.t >= 0) return;
      wake();
      r.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, v: 0, lx: e.clientX, lt: e.timeStamp };
    });
    li.addEventListener('pointermove', (e) => {
      const d = r.drag;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      if (!d.on) {
        if (Math.abs(dx) < 6) return;
        d.on = true;
        try {
          li.setPointerCapture(d.id);
        } catch {}
      }
      d.v = lerp(d.v, (e.clientX - d.lx) / Math.max(1, e.timeStamp - d.lt), 0.5);
      d.lx = e.clientX;
      d.lt = e.timeStamp;
      r.x.x = r.x.to = dx > 0 ? dx : dx * 0.18;
      r.x.v = 0;
      go(this);
    });
    const end = (e) => {
      const d = r.drag;
      if (!d || e.pointerId !== d.id) return;
      r.drag = null;
      if (d.on && e.type === 'pointerup' && (r.x.x > 92 || (d.v > 0.5 && r.x.x > 18))) this.archive(r);
      else r.x.to = 0;
      go(this);
    };
    for (const k of ['pointerup', 'pointercancel']) li.addEventListener(k, end);
    return r;
  }
  _count() {
    const n = this.rows.length;
    this.$('h2 span').textContent = n || '';
    this.undo.hidden = !this.gone.length;
    this.rows.forEach((r, i) => {
      r.y.to = i * ROW;
    });
  }
  archive(r) {
    if (r.t >= 0) return;
    const at = this.rows.indexOf(r),
      had = this.root.activeElement;
    r.t = 0;
    r.x0 = r.x.x;
    this.rows.splice(at, 1);
    this.gone.push({ r, at });
    this.hold = 0.3;
    const y = HEAD + r.y.x + ROW / 2,
      W = this.W;
    play('swish', 0.85, 1 + 0.06 * this.gone.length);
    this.nud.v += calm.matches ? 0 : 130;
    for (const [d, l, w] of [
      [-17, 170, 3.2],
      [-5, 250, 4],
      [8, 210, 3.4],
      [19, 140, 2.8],
    ])
      this.mark('line', { x: W + 96, y: y + d, len: l, dir: 1, w, life: 0.3 });
    const h = T.swipe * T.word;
    this.mark('word', {
      g: ['sa', 'tu'],
      h,
      x: W * 0.56,
      y: y + h * 0.45,
      vx: W * 0.26,
      rot: -0.03,
      gap: 0,
      t: -0.1,
      life: 0.38,
    });
    this.puff(W + 6, y + 12, 80, -10, 30);
    this.undo.hidden = false;
    this.$('h2 span').textContent = this.rows.length || '';
    if (had?.classList?.contains('ar'))
      (this.rows[Math.min(at, this.rows.length - 1)]?.li.querySelector('button') || this.undo).focus({
        focusVisible: had.matches(':focus-visible'),
      });
    if (!this.rows.length) this.wait = calm.matches ? 0.01 : 0.72;
    this.emit('archive', r.it);
    go(this);
  }
  restore() {
    const q = this.gone.pop();
    if (!q) return;
    const { r, at } = q;
    r.t = -1;
    r.li.style.display = '';
    r.x.x = calm.matches ? 0 : this.W + 230;
    r.x.v = 0;
    r.x.to = 0;
    this.rows.splice(at, 0, r);
    this._count();
    r.y.x = r.y.to;
    r.y.v = 0;
    this.wait = -1;
    if (this.hush) this.hush.end = true;
    this.none.textContent = '';
    this.tone.to = 0;
    play('pop', 0.45, 1.05);
    this.rope.kick(this.W - 30, 200, 40);
    if (!this.gone.length) {
      const b = r.li.querySelector('button');
      b.focus({ focusVisible: false });
    }
    go(this);
  }
  step(dt) {
    let busy = false;
    if (this.hold > 0 && (this.hold -= dt) <= 0) {
      this._count();
      this.rope.kick(this.W / 2, 160, 70);
    }
    if (this.hold > 0) busy = true;
    if (this.wait > 0) {
      busy = true;
      if ((this.wait -= dt) <= 0) {
        this.hush = { t: 0, z: 1 };
        this.tone.to = 1;
      }
    }
    const h = this.hush;
    if (h) {
      h.t += dt;
      if (h.end) {
        h.z -= dt / 0.14;
        if (h.z <= 0) this.hush = null;
      } else if (h.t > T.slow && !this.none.textContent) this.none.textContent = 'No messages';
      busy ||= h.end || h.t < T.slow + 0.1;
    }
    for (const { r } of this.gone)
      if (r.t >= 0 && r.li.style.display !== 'none') {
        r.t += dt * T.whip;
        busy = true;
        const k = clamp(r.t / 0.145),
          x = r.x0 + (this.W + 210) * k * k;
        if (k >= 1 || calm.matches) r.li.style.display = 'none';
        else
          r.li.style.transform = `translate(${x.toFixed(1)}px,${r.y.x.toFixed(1)}px) skewX(${(-26 * k).toFixed(1)}deg) scaleX(${(1 + 0.5 * k).toFixed(3)})`;
      }
    for (const r of this.rows) {
      if (!r.drag?.on) r.x.step(dt);
      r.y.step(dt);
      const on = Math.abs(r.x.x) > 0.05 ? r.x.x : 0;
      r.li.style.transform = `translate(${on.toFixed(1)}px,${r.y.x.toFixed(1)}px) skewX(${clamp(-on * 0.05, -9, 0).toFixed(1)}deg)`;
      busy ||= !r.x.still || !r.y.still;
    }
    return this.rope.step(dt) || busy;
  }
  paint(g) {
    const W = this.W,
      H = this.HH,
      n = this.nud.x,
      a = this.tone.x;
    g.save();
    g.translate(n, 0);
    const p = slab(
      0,
      0,
      W,
      H,
      20,
      (x) => this.rope.at(x) * 0.5,
      (x) => -this.rope.at(x) * 0.5,
    );
    box(g, p, 5);
    g.save();
    g.clip(p);
    if (a > 0.02)
      dots(
        g,
        0,
        H * 0.3,
        W,
        H,
        (x, y) => a * 1.15 * (Math.hypot((x - W / 2) / (W * 0.56), (y - H * 0.42) / (H * 0.6)) - 0.86) * 2.1,
      );
    g.restore();
    edge(g, p);
    g.restore();
    this.sec.style.transform = Math.abs(n) > 0.05 ? `translateX(${n.toFixed(2)}px)` : '';
    const h = this.hush;
    if (h) {
      const w = W * 0.36,
        S = T.quiet,
        k = calm.matches ? 1 : clamp(h.t / T.slow);
      hush(g, W / 2 - w / 2, w, HEAD + ROW * 1.5 - 12, S, k, clamp(h.z));
    }
    this.marks('puff', 'line', 'word');
    this.loose();
  }
}
define('loud-inbox', LoudInbox);
})();

/* === toast === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=po,poL,poR,poO,n1,n2,puff snd=pop,drop,key
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-toast \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30dd\u30f3 is a light pop. The word bursts up out of the message, the message inflates under it, then the word flies off and the message stays to be read.
knobs({
  size: { value: 92, min: 50, max: 140, step: 2, group: 'Word', label: 'Pop size' },
  linger: { value: 0.62, min: 0.2, max: 2, step: 0.02, group: 'Motion', label: 'How long the word stays' },
  read: { value: 2.6, min: 1, max: 6, step: 0.1, group: 'Motion', label: 'Seconds to read' },
  bounce: { value: 14, min: 7, max: 30, step: 1, group: 'Motion', label: 'Damping' },
});
const TH2 = 52;
class LoudToast extends Stage {
  static css = `:host{height:${TH2}px;min-width:196px;text-align:center}.t{display:block;padding:0 30px;line-height:${TH2}px;white-space:nowrap;-webkit-text-stroke:0;transform:scale(0);will-change:transform}`;
  bleed = [150, 250, 150, 150];
  html() {
    return '<span class="t" role="status"></span>';
  }
  setup() {
    this.txt = this.$('.t');
    this.z = this.spring(0, 460, 14);
    this.rope = new Rope(0, 196, 32, 3000, 19, 1500);
    this.live = 0;
    this.leave = 0;
  }
  sized() {
    this.rope.span(0, this.W);
  }
  show(text = 'Saved') {
    wake();
    const again = this.live > 0;
    if (this.st.length) this._throw(true);
    this.txt.textContent = '';
    this.txt.textContent = text;
    this._size();
    this.live = T.read + T.linger;
    this.shut = false;
    this.z.d = T.bounce;
    this.z.to = 1;
    if (calm.matches) this.z.x = 1;
    else if (again) this.z.v += 4;
    else {
      this.z.x = 0.15;
      this.z.v = 9;
    }
    const h = T.size * T.word,
      r = row(['po', 'n'], h, 0),
      W = this.W;
    play('pop', 0.9, again ? 1.12 : 1);
    this.mark('arcs', { x: W / 2, y: -h * 0.42, rx: r.w / 2 + 28, ry: h * 0.66, life: 0.5 });
    r.forEach((q, i) =>
      this.stand(q.g, W / 2 + q.x - r.w / 2, 6, h, {
        delay: 0.034 + i * 0.045,
        dur: 0.001,
        from: [0, 0],
        size: 0.2,
        kick: 1.45,
        d: 15,
        tilt: [-0.07, 0.07][i],
        bend: (x) => this._top(x),
        is: { i },
        land: (s) => {
          this.rope.kick(s.x, -520, 30);
          if (i) {
            this.leave = T.linger;
            play('key', 0.3, 1.3);
            this.mark('ticks', {
              x: W / 2,
              y: -h * 0.4,
              r: r.w * 0.62 + 22,
              set: [
                [-2.75, 0.8, 4.5],
                [-2.52, 1.1, 5],
                [-2.3, 0.8, 4.5],
                [-0.84, 0.8, 4.5],
                [-0.62, 1.1, 5],
                [-0.39, 0.8, 4.5],
              ],
            });
            this.puff(-4, 14, -66, -30, 40);
            this.puff(W + 4, 14, 66, -30, 40);
            this.puff(2, 34, -92, -4, 24);
            this.puff(W - 2, 34, 92, -4, 24);
          }
        },
      }),
    );
    go(this);
  }
  hide() {
    if (!this.live && this.shut) return;
    this.live = 0;
    this.shut = true;
    if (this.st.length) this._throw(true);
    this.z.d = 34;
    this.z.to = 0;
    if (calm.matches) this.z.x = 0;
    play('pop', 0.28, 0.72);
    this.puff(this.W * 0.2, 22, -50, -16, 26);
    this.puff(this.W * 0.8, 22, 50, -16, 26);
    go(this);
  }
  _throw(fast) {
    this.leave = 0;
    this.rope.kick(this.W / 2, 420, 60);
    play('drop', fast ? 0.2 : 0.36, 1.2);
    for (const s of [...this.st]) this.throw(s, [-130, 140][s.i], -620, [-3.8, 4.2][s.i], { life: 0.82 });
  }
  _top(x) {
    return this.rope.at(x) + (1 - clamp(this.z.x, 0, 1.2)) * TH2 * 0.5;
  }
  step(dt) {
    if (this.leave > 0 && (this.leave -= dt) <= 0) this._throw();
    if (this.live > 0 && (this.live -= dt) <= 0) this.hide();
    if (this.shut && this.z.x < 0.02) {
      this.txt.textContent = '';
      this.shut = 'done';
    }
    return this.rope.step(dt) || this.live > 0 || this.leave > 0;
  }
  paint(g) {
    const W = this.W,
      z = Math.max(0, this.z.x),
      sx = lerp(0.4, 1, clamp(z, 0, 1.4)) * clamp(z * 3);
    this.marks('puff', 'arcs');
    if (z > 0.03) {
      g.save();
      g.translate(W / 2, TH2 / 2);
      g.scale(sx, z);
      g.translate(-W / 2, -TH2 / 2);
      const p = slab(
        0,
        0,
        W,
        TH2,
        18,
        (x) => this.rope.at(x),
        (x) => -this.rope.at(x) * 0.2,
      );
      box(g, p, 4.6);
      g.save();
      g.clip(p);
      dots(g, 0, 0, W, TH2 + 4, (x, y) => 1.1 * (y / TH2 - 0.1) * (Math.abs(x - W / 2) / (W / 2) - 0.5) * 1.5);
      g.restore();
      edge(g, p);
      g.restore();
    }
    this.txt.style.transform = z > 0.03 ? `scale(${sx.toFixed(3)},${z.toFixed(3)})` : 'scale(0)';
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-toast', LoudToast);
})();

/* === orb === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=shA,shB,shC,go1,go2,dash,ku,ruL,ruR,ka,ta,he,poO,raA,raB,do,n1,n2,ya,e1,o1,re,burst,puff,chip snd=don,swish,key,pop,knock,jan,gong,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-orb \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// One plain ball with no face. Whatever the agent is doing is a word doing something to the ball, and the ball is a drumhead, so every hit runs round it.
//   listening  \u30b8\u30fc      the long dash runs in from the left and ripples with the voice
//   thinking   \u30b0\u30eb\u30b0\u30eb  the word circles it, big in front, small behind
//   working    \u30ab\u30bf\u30ab\u30bf  the letters rattle on top of it
//   talking    \u30da\u30e9\u30da\u30e9  the word streams out of the right side
//   needs      \u30c8\u30f3\u30c8\u30f3  it knocks on the side until somebody answers
//   done       \u30b8\u30e3\u30fc\u30f3! the reveal; the tick stays
//   error      \u30ac\u30fc\u30f3    the word drops on it, dents it and cracks it
// orb.state = 'thinking'; orb.level = 0..1 is the loudness of the voice (null = make one up)
knobs({
  spin: { value: 2.3, min: 0.6, max: 5, step: 0.1, group: 'Motion', label: 'Thinking speed' },
  give: { value: 1, min: 0, max: 2.2, step: 0.05, group: 'Motion', label: 'How soft the ball is' },
  breath: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Breathing' },
  ripple: { value: 1, min: 0.2, max: 2, step: 0.05, group: 'Motion', label: 'Voice ripple' },
});
const R = 72,
  OW = 160,
  N = 96,
  STATES = {
    idle: 'Idle',
    listening: 'Listening',
    thinking: 'Thinking',
    working: 'Working',
    talking: 'Talking',
    needs: 'Needs you',
    done: 'Done',
    error: 'Something broke',
  };
// a drumhead bent into a ring: kicks travel both ways round it
class Skin {
  constructor() {
    this.y = new Float32Array(N);
    this.u = new Float32Array(N);
    this.e = 0;
  }
  kick(a, v, w = 0.32) {
    if (calm.matches) return;
    for (let i = 0; i < N; i++) {
      let d = ((i / N) * TAU - a) % TAU;
      if (d > Math.PI) d -= TAU;
      if (d < -Math.PI) d += TAU;
      this.u[i] += v * T.give * Math.exp(-((d / w) ** 2));
    }
  }
  step(dt) {
    const { y, u } = this,
      q = Math.ceil(dt * 720),
      h = q ? dt / q : 0,
      c = ((9 * N) / TAU) ** 2;
    for (let s = 0; s < q; s++) {
      for (let i = 0; i < N; i++) u[i] += (c * (y[(i + N - 1) % N] + y[(i + 1) % N] - 2 * y[i]) - 1500 * y[i] - 11 * u[i]) * h;
      for (let i = 0; i < N; i++) y[i] += u[i] * h;
    }
    let e = 0;
    for (let i = 0; i < N; i++) e = Math.max(e, Math.abs(y[i]), Math.abs(u[i]) / 50);
    this.e = e;
    return e > 0.05;
  }
  at(a) {
    const f = ((((a / TAU) % 1) + 1) % 1) * N,
      i = f | 0,
      k = f - i;
    return lerp(this.y[i % N], this.y[(i + 1) % N], k);
  }
}
const DASHF = fine(ART.dash, 26),
  DW = ART.dashBox[0];
const CRACK = [
  [-4, 0],
  [12, 15],
  [-5, 31],
  [15, 47],
  [2, 63],
  [13, 80],
  [7, 94],
];

class LoudOrb extends Stage {
  static observedAttributes = ['state', 'level'];
  static css = `:host{width:${OW}px;text-align:center}button{display:block;width:${OW}px;height:${OW}px;border-radius:50%;position:relative;z-index:1}button:focus-visible{outline:3px solid ${INK};outline-offset:6px}.t{display:block;margin-top:26px;font-size:16px}`;
  bleed = [400, 440, 420, 320];
  html() {
    return '<button type="button"></button><span class="t" role="status"></span>';
  }
  setup() {
    this.btn = this.$('button');
    this.cap = this.$('.t');
    this.skin = new Skin();
    this.px = this.spring(0, 210, 17);
    this.py = this.spring(0, 340, 15);
    this.sq = this.spring(1, 420, 15);
    this.lean = this.spring(0, 300, 13);
    this.dent = this.spring(0, 520, 17);
    this.crack = this.spring(0, 260, 24);
    this.gloom = this.spring(0, 90, 16);
    this.orbit = this.spring(0, 150, 13);
    this.t = 0;
    this.ph = 0;
    this.lev = 0;
    this.k = 0;
    this.lt = 0;
    this.dash = 0;
    this.eat = 1;
    this.fan = [];
    this.seen = true;
    this.s = 'idle';
    this._cap();
    this.io = new IntersectionObserver((e) => {
      this.seen = e.at(-1).isIntersecting;
      if (this.seen) go(this);
    });
    const s = this.getAttribute('state');
    if (s) this.state = s;
  }
  _in() {
    this.io.observe(this);
  }
  _out() {
    this.io.disconnect();
  }
  attributeChangedCallback(k, _, v) {
    if (!this.skin) return;
    k === 'state' ? (this.state = v || 'idle') : (this.level = v === null ? null : +v);
  }
  get state() {
    return this.s;
  }
  set state(v) {
    if (!STATES[v] || v === this.s) return;
    this._leave(this.s);
    this.s = v;
    this.t = 0;
    this.last = Loud.clock;
    this._cap();
    this['_' + v]?.();
    this.emit('statechange', v);
    go(this);
  }
  _cap() {
    const l = this.getAttribute(this.s + '-label') || STATES[this.s];
    this.cap.textContent = l;
    this.btn.setAttribute('aria-label', (this.getAttribute('name') || 'Agent') + ': ' + l);
  }
  // words that go on and on get quieter, then stop making noise
  get quiet() {
    return clamp(1.5 - this.t / 4);
  }

  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 the ball \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  get cx() {
    return OW / 2 + this.px.x;
  }
  get cy() {
    return OW / 2 + this.py.x;
  }
  _r(a) {
    let d = Math.abs(((((a + TAU / 4) % TAU) + TAU + Math.PI) % TAU) - Math.PI);
    return R * (1 + (this.puffed || 0)) + this.skin.at(a) - this.dent.x * (Math.exp(-((d / 0.5) ** 2)) - 0.12);
  }
  rim(a, off = 0) {
    const r = this._r(a) + off,
      sy = this.sq.x,
      sx = 1 + (1 - sy) * 0.75,
      y = Math.sin(a) * r * sy;
    return [this.cx + Math.cos(a) * r * sx - y * this.lean.x, this.cy + y + R * (1 - sy)];
  }
  // height of the top of the ball above x
  _top(x) {
    const c = clamp((x - this.cx) / R, -0.96, 0.96);
    return this.rim(-Math.acos(c))[1];
  }

  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 each state arriving \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  _listening() {
    this.lt = 0.3;
    this.px.to = 28;
    this.dash = 0;
    this.eat = 0;
    const h = 94 * T.word;
    this.stand('ji', this._jx(), OW / 2 + h * 0.5, h, {
      from: [-300, 0],
      dur: 0.1,
      kick: 0.72,
      tilt: -0.03,
      is: { ji: true },
      land: (s) => {
        play('don', 0.5, 1.15);
        this.mark('ticks', {
          x: s.x - 6,
          y: OW / 2,
          r: h * 0.6,
          set: [
            [-2.2, 1, 5],
            [-1.9, 1.2, 5],
            [2.2, 0.8, 4.5],
            [1.9, 1, 4.5],
          ],
        });
      },
    });
  }
  _jx() {
    const w = (GLYPH.ji.w * 0.094 * T.word) / 2;
    return Math.max(w + 6 - this.bl, OW / 2 - R - w - 10 + 0.5 * this.px.to);
  }
  _thinking() {
    this.px.to = 0;
    this.orbit.x = calm.matches ? 1 : 0.15;
    this.orbit.v = 0;
    this.orbit.to = 1;
    this.sp = calm.matches ? 0 : 11;
    this.ph = 1.2;
    this.turn = 0;
    play('swish', 0.45, 0.8);
  }
  _working() {
    this.px.to = 0;
    this.sq.to = 0.9;
    this.beat = -0.1;
    this.nx = 0;
    this.hops = [0, 1, 2, 3].map((i) => ({
      g: i & 1 ? 'ta' : 'ka',
      a: [-2.36, -1.86, -1.28, -0.76][i],
      t: 9,
      z: new Spring(0, 520, 17),
      r: 0,
      w: 0,
    }));
  }
  _talking() {
    this.lt = 0;
    this.px.to = -34;
    this.k = 0;
    this.n = 0;
    this.fan = [];
    this.env = 0;
  }
  _needs() {
    this.px.to = 16;
    this.cyc = calm.matches ? 9 : 0;
    this.done2 = 0;
    this.pop = new Spring(calm.matches ? 1 : 0, 420, 17);
    this.pop.to = 1;
  }
  _done() {
    this.px.to = 0;
    const gs = ['ji', ['ya', 0.68], 'bar', 'n', 'e'],
      room = Math.min(OW + this.bl + this.br - 20, 440);
    let h = 100 * T.word,
      r = row(gs, h, -0.05);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.05);
    }
    const mid = OW / 2 + 6;
    r.forEach((q, i) => {
      const x = mid + q.x - r.w / 2;
      this.stand(q.g, x, OW / 2 - R + 24 - (x - OW / 2) * 0.07 - q.lift, q.h, {
        delay: 0.05 + i * 0.055,
        from: [0, -260],
        size: 1.28,
        tilt: -0.07,
        is: { i },
        land: (s) => {
          const o = i / 4;
          play('don', 0.3 + 0.1 * i, 0.95 + 0.07 * i);
          this.skin.kick(-TAU / 4 + ((s.x - this.cx) / R) * 0.5, -330, 0.35);
          if (!i) {
            play('jan', 0.95);
            this.burst(this.cx, this.cy, 0.58);
            this.sq.v = -3.2;
            this.chips(this.cx - R, this.cy, 4, 0.9, 0.8);
            this.chips(this.cx + R, this.cy, 5, 0.9, 0.8);
          }
          if (i === 4)
            this.mark('ticks', {
              x: s.x,
              y: s.base - h * 0.4,
              r: h * 0.45,
              set: [
                [-1.2, 0.8, 4.5],
                [-0.8, 1.1, 5],
                [-0.35, 0.9, 5],
              ],
            });
        },
      });
    });
    this.stand('re', OW / 2 + 3, OW / 2 + 40, 88, {
      delay: 0.3,
      from: [0, -120],
      size: 1.5,
      kick: 0.7,
      d: 16,
      is: { tick: true, y: 0, e: 0 },
      land: () => {
        play('key', 0.5, 0.8);
        this.skin.kick(-TAU / 4, 200, 1.2);
      },
    });
    this.off = 1.45;
  }
  _error() {
    this.px.to = 0;
    const h = 104 * T.word,
      r = row(['ga', 'bar', 'n'], h, -0.08),
      z = Math.min(1, (OW + this.bl + this.br - 16) / r.w);
    this.lines = Array.from({ length: 19 }, (_, i) => ({
      x: lerp(-148, 148, (i + rnd(0.15, 0.85)) / 19),
      l: rnd(0.45, 1),
      w: rnd(1.5, 2.7),
      d: rnd(0, 0.35),
    }));
    r.forEach((q, i) =>
      this.stand(q.g, OW / 2 + (q.x - r.w / 2) * z, 0, q.h * z, {
        delay: i * 0.075,
        from: [0, -330],
        dur: 0.1,
        kick: 0.6,
        tilt: [-0.05, 0.02, 0.06][i],
        is: { i, on: true, lift: q.lift * z * 0.55, y: 1 },
        land: (s) => {
          play('don', 0.55 + 0.15 * i, 0.82 - 0.08 * i);
          this.skin.kick(-TAU / 4 + (i - 1) * 0.5, -420, 0.36);
          this.sq.v -= 1.5;
          this.py.v += 60;
          if (!i) play('gong', 0.9);
          if (i === 1) {
            this.dent.to = 21;
            this.dent.v = 260;
          }
          if (i === 2) {
            this.shake = calm.matches ? 0 : 0.8;
            this.crack.to = 1;
            this.gloom.to = 1;
            this.chips(this.cx, this.cy - R + 14, 5, 0.6, 0.6);
            this.puff(this.cx - R - 4, this.cy - 40, -60, -20, 34);
            this.puff(this.cx + R + 4, this.cy - 40, 60, -20, 34);
          }
        },
      }),
    );
  }

  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 and leaving: the ball always throws the word off \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  _leave(s) {
    this.off = 0;
    const f = (q, vx, vy, w) => this.throw(q, vx, vy, w, { life: 0.85 });
    if (s === 'listening') {
      this.eat = 0.001;
      for (const q of [...this.st]) f(q, -190, -330, -3);
      play('drop', 0.3, 1.1);
    }
    if (s === 'thinking') {
      for (const q of this._ringed())
        if (q.d > 0.1 || Math.abs(q.x - this.cx) > R)
          this.toss(q.g, q.x, q.y + q.h / 2, q.h, -Math.sin(q.th) * 330, Math.cos(q.th) * 110 - 260, rnd(-4, 4), { life: 0.6 });
      this.orbit.x = this.orbit.to = this.orbit.v = 0;
      play('swish', 0.35, 1.2);
      this.skin.kick(0, 160, 2);
    }
    if (s === 'working') {
      this.sq.to = 1;
      this.sq.v += 5;
      this.hops.forEach((q, i) => {
        const [x, y] = this._hop(q);
        this.toss(q.g, x, y, 46 * T.word, [-230, -80, 90, 240][i], -430, [-4, -2, 2, 4][i], { life: 0.8 });
      });
      this.hops = null;
      play('drop', 0.4, 1.15);
    }
    if (s === 'talking') {
      for (const q of this._spoken()) this.toss(q.g, q.x, q.y + q.h / 2, q.h, 420, -160, rnd(-5, 5), { life: 0.42 });
      this.fan = [];
    }
    if (s === 'needs') {
      for (const w of this._knocks())
        for (const q of w.l) this.toss(q.g, q.x, q.y + 24, q.h, -150 + rnd(-40, 40), -330, rnd(-4, 2), { life: 0.75 });
      this.pop = null;
    }
    if (s === 'done') {
      for (const q of [...this.st]) q.tick ? f(q, 60, -380, 3) : f(q, (q.x - OW / 2) * 1.6, -420, (q.x - OW / 2) / 50);
      this.skin.kick(0, 200, 2);
      play('drop', 0.35, 1.1);
    }
    if (s === 'error') {
      this.dent.to = this.crack.to = this.gloom.to = 0;
      this.dent.v = -420;
      this.sq.v += 5;
      this.py.v -= 170;
      for (const q of [...this.st]) f(q, [-190, 20, 200][q.i], -560, [-3, 1, 4][q.i]);
      play('drop', 0.6, 0.9);
    }
  }

  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 words on their own paths \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  _hop(q) {
    const [x, y] = this.rim(q.a, -3),
      h = 27 * (q.t < 0.25 ? 4 * (q.t / 0.25) * (1 - q.t / 0.25) : 0);
    return [x + Math.cos(q.a) * h * 0.4, y - h];
  }
  _ringed() {
    const e = this.orbit.x,
      l = [];
    for (let i = 0; i < 10; i++) {
      const th = this.ph - (i * TAU) / 10,
        s = Math.sin(th),
        c = Math.cos(th),
        d = (s + 1) / 2,
        x = c * 134 * e,
        y = s * 43 * e,
        tl = -0.2;
      l.push({
        g: i & 1 ? 'ru' : 'gu',
        th,
        d: s,
        h: lerp(25, 64, d ** 1.15) * T.word * clamp(e, 0, 1.1),
        x: this.cx + x * Math.cos(tl) - y * Math.sin(tl),
        y: this.cy + 4 + x * Math.sin(tl) + y * Math.cos(tl),
        r: tl * 0.7 - c * 0.1,
      });
    }
    return l;
  }
  _spoken() {
    const l = [];
    for (const q of this.fan) {
      const k = (this.k - q.n) * 0.2;
      if (k < 0 || k > 1) continue;
      const z = Math.exp(1.42 * k),
        f = this._room(),
        h = 27 * f * z * q.v * T.word * (1 - inn(clamp((k - 0.8) / 0.2))) * out(clamp(k * 9)),
        d = 75 * f * (z - 1);
      if (h > 3)
        l.push({
          g: q.n & 1 ? 'ra' : 'pe',
          x: this.cx + R * 0.5 + d * 1.02,
          y: this.cy + 8 - d * 0.2 + Math.sin(q.n * 2.4) * 3.4 * z,
          h,
          r: -0.14 + Math.sin(q.n * 1.7) * 0.07,
          k,
        });
    }
    return l;
  }
  _room() {
    return clamp((OW / 2 + this.br + 34 - R * 0.5 - 42) / 235, 0.5, 1);
  }
  // two words at the left: each pulls back, then hits
  _knocks() {
    const h = 49 * T.word;
    return [
      [-2.72, 0.2],
      [-3.52, 0.4],
    ].map(([a, at], j) => {
      const t = this.cyc - at,
        d = calm.matches
          ? 4
          : t < -0.17
            ? 7
            : t < -0.045
              ? lerp(7, 31, out((t + 0.17) / 0.125))
              : t < 0
                ? lerp(31, -2, (t + 0.045) / 0.045)
                : 7 - 9 * Math.exp(-t * 11) * Math.cos(t * 24),
        [x, y] = this.rim(a, d),
        r = row(['to', 'n'], h, -0.06),
        z = this.pop.x,
        cx = x - r.w / 2 - 1;
      return {
        a,
        at,
        x,
        y,
        l: r.map((q) => ({
          g: q.g,
          x: cx + (q.x - r.w / 2) * z,
          y: y + (j ? 7 : -7) + ((h - GLYPH[q.g].h * q.s) / 2) * z,
          h: h * z,
          r: j ? -0.1 : 0.06,
        })),
      };
    });
  }
  _voice(dt) {
    const t = (this.lt += dt),
      v = this.level ?? null;
    const w =
      v !== null
        ? clamp(v)
        : this.s === 'talking'
          ? Math.sin(t * 0.95 + 0.9) < -0.72
            ? 0
            : 0.55 + 0.45 * Math.sin(t * 5.3) * Math.sin(t * 2.1)
          : 0.3 + 0.7 * Math.abs(Math.sin(t * 2.7) * Math.sin(t * 1.3 + 0.7)) ** 0.7;
    this.lev += (w - this.lev) * (1 - Math.exp(-dt * 14));
  }

  step(dt) {
    const still = calm.matches,
      s = this.s;
    this.t += dt;
    this.puffed = still ? 0 : 0.011 * T.breath * Math.sin(Loud.clock * 1.9) * (s === 'error' ? 0 : 1);
    if (dt) this._voice(dt);
    let busy = this.skin.step(dt);
    if (s === 'listening' || this.eat < 1) {
      const j = this.st.find((q) => q.ji);
      if (j) j.x = this._jx();
      if (s === 'listening' && (!j || j.down)) {
        if (!this.dash && j) {
          this.hit = false;
        }
        this.dash = still ? 1 : Math.min(1, this.dash + dt / 0.13);
        if (this.dash > 0.25 && !this.hit) {
          this.hit = true;
          this.skin.kick(Math.PI, -520, 0.24);
          this.px.v += 90;
        }
        if (this.dash === 1) this.skin.kick(0, 95 * this.lev * Math.sin(this.lt * 19) * dt * 60 * 0.35, 0.5);
      }
      if (this.eat > 0 && this.eat < 1) {
        this.eat = Math.min(1, this.eat + dt / 0.14);
        if (this.eat === 1) {
          this.dash = 0;
          this.skin.kick(0, 260, 0.7);
        }
      }
      busy = true;
    }
    if (s === 'thinking') {
      this.sp = still ? 0 : lerp(this.sp, T.spin * (1 + 0.22 * Math.sin(this.t * 2.6)), 1 - Math.exp(-dt * 4.5));
      this.ph += this.sp * dt;
      const n = Math.floor(this.ph / Math.PI);
      if (n !== this.turn) {
        this.turn = n;
        if (this.t > 0.4) play('swish', 0.13 * this.quiet, 0.7 + 0.1 * (n & 1));
      }
      if (dt && !still) {
        this.lean.to = 0.05 * Math.cos(this.ph);
        this.skin.kick(this.ph, 9 * dt * 60, 0.9);
      }
      busy = !still;
    } else this.lean.to = 0;
    if (s === 'working') {
      this.beat += dt;
      const at = [0, 0.105, 0.21, 0.315];
      while (!still && this.nx < 4 && this.beat >= at[this.nx]) {
        this.hops[this.nx].t = 0;
        this.nx++;
      }
      if (this.nx === 4 && this.beat > 0.56) {
        this.nx = 0;
        this.beat = 0;
      }
      this.hops.forEach((q, i) => {
        const was = q.t;
        q.t += dt;
        q.z.to = 1;
        q.z.step(dt);
        if (was < 0.25 && q.t >= 0.25) {
          this.skin.kick(q.a, -250, 0.2);
          this.sq.v -= 0.5;
          q.w = rnd(-5, 5);
          play('key', 0.42 * this.quiet, i & 1 ? 0.82 : 1.05);
        }
        q.r += q.w * dt;
        q.w += (-q.r * 500 - q.w * 16) * dt;
        if (still) q.z.x = 1;
      });
      busy = !still;
    }
    if (s === 'talking') {
      const p = this.k;
      if (still) {
        if (!this.fan.length) {
          this.k = 4;
          this.fan = [0, 1, 2, 3].map((n) => ({ n, v: 1 }));
        }
      } else {
        this.k += dt / 0.15;
        if (Math.floor(this.k) !== Math.floor(p) || !this.fan.length) {
          const n = Math.floor(this.k);
          if (this.lev > 0.14) {
            this.fan.push({ n, v: 0.62 + 0.45 * this.lev });
            this.env = 1;
            this.skin.kick(0, 330 * this.lev, 0.5);
            this.sq.v += 0.8 * this.lev;
            play('pop', 0.3 * this.lev * this.quiet, 1.25 + 0.5 * this.lev + (n & 1 ? 0.18 : 0) + rnd(-0.08, 0.08));
          }
          this.fan = this.fan.filter((q) => this.k - q.n < 5);
        }
      }
      this.env *= Math.exp(-dt * 7);
      busy = !still;
    }
    if (s === 'needs') {
      this.pop.step(dt);
      if (!still) {
        const c = this.cyc;
        this.cyc += dt;
        for (const w of this._knocks())
          if (c < w.at && this.cyc >= w.at) {
            const [x, y] = this.rim(w.a);
            this.skin.kick(w.a, -640, 0.26);
            this.px.v += 170;
            this.lean.v += w.a > -3 ? 1.3 : -0.9;
            play('knock', 0.95 * this.quiet, w.a > -3 ? 1 : 0.9);
            this.mark('ticks', {
              x: x - 8,
              y,
              r: 16,
              len: 20,
              w: 0.8,
              set:
                w.a > -3
                  ? [
                      [-1.9, 0.9, 4.5],
                      [-1.45, 1.1, 5],
                      [-1.0, 0.9, 4.5],
                    ]
                  : [
                      [1.9, 0.9, 4.5],
                      [1.45, 1.1, 5],
                      [1.0, 0.9, 4.5],
                    ],
            });
          }
        if (this.cyc > 1.95) this.cyc = 0;
      }
      busy = !still || !this.pop.still;
    }
    if (this.off > 0 && (this.off -= dt) <= 0) {
      for (const q of [...this.st]) if (!q.tick) this.throw(q, (q.x - OW / 2) * 1.7, -520, (q.x - OW / 2) / 42, { life: 0.9 });
      play('drop', 0.35, 1.1);
    }
    // the word that fell on it sits in the dent
    if (s === 'error') for (const q of this.st) if (q.on) q.base = this.rim(-TAU / 4)[1] + 9 - q.lift + [-3, 0, -3][q.i];
    for (const q of this.st)
      if (q.tick) {
        q.x = this.cx + 3;
        q.base = this.cy + 40;
      }
    return this.seen && (busy || this.off > 0 || (!still && s !== 'error') || !this.crack.still);
  }

  // \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 drawing \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  _ball() {
    const p = new Path2D();
    for (let i = 0; i < 120; i++) {
      const [x, y] = this.rim((i / 120) * TAU);
      i ? p.lineTo(x, y) : p.moveTo(x, y);
    }
    p.closePath();
    return p;
  }
  _sweep(g, a0, a1, k, w) {
    const tl = -0.2,
      P = (a, f) => {
        const x = Math.cos(a) * 134 * k * f,
          y = Math.sin(a) * 43 * k * f;
        return [this.cx + x * Math.cos(tl) - y * Math.sin(tl), this.cy + 4 + x * Math.sin(tl) + y * Math.cos(tl)];
      };
    g.beginPath();
    for (let i = 0; i <= 16; i++) g.lineTo(...P(lerp(a0, a1, i / 16), 1));
    for (let i = 16; i >= 0; i--) {
      const [x, y] = P(lerp(a0, a1, i / 16), 1),
        t = w * Math.sin((i / 16) * Math.PI) ** 0.8;
      g.lineTo(x, y + t);
    }
    g.fill();
  }
  _wave(g) {
    const x0 = this._jx() + GLYPH.ji.w * 0.094 * T.word * 0.5 - 4,
      rim = this.cx - R,
      x1 = this.cx + R - 13,
      L = x1 - x0,
      a = lerp(x0, x1, this.eat ? out(this.eat) : 0),
      b = lerp(x0, x1, out(this.dash));
    if (b - a < 8) return;
    const t = this.lt,
      amp = 36 * T.ripple * this.lev * clamp((this.dash - 0.6) / 0.4);
    const wv = (x) => {
        const u = clamp((x - rim + 6) / (x1 - rim));
        return (
          amp * Math.sin(u * Math.PI) ** 0.75 * (0.62 * Math.sin(x * 0.115 - t * 15) + 0.38 * Math.sin(x * 0.063 - t * 9 + 1))
        );
      },
      th = (x) => lerp(0.118, 0.026, clamp((x - x0) / L) ** 0.8),
      cl = 190,
      cr = 300,
      sl = 0.118,
      sr = 0.05,
      w = b - a;
    const p = toPath(DASHF, (x, y, o) => {
      const px =
        x < cl ? x * sl : x > DW - cr ? w - (DW - x) * sr : cl * sl + ((x - cl) / (DW - cl - cr)) * (w - cl * sl - cr * sr);
      o[0] = a + px;
      o[1] = this.cy + 4 + wv(a + px) + y * th(a + px);
    });
    g.lineJoin = 'round';
    g.strokeStyle = PAPER;
    g.lineWidth = 8;
    g.stroke(p);
    g.fillStyle = INK;
    g.fill(p);
  }
  paint(g) {
    const s = this.s,
      cx = this.cx,
      cy = this.cy;
    this.marks('puff');
    const ring = s === 'thinking' ? this._ringed().sort((a, b) => a.d - b.d) : null,
      e = this.orbit.x;
    if (ring) {
      const l = [];
      for (const q of ring) if (q.d < 0) put(l, q.g, q.x, q.y, q.h, { r: q.r });
      g.fillStyle = INK;
      this._sweep(g, this.ph + 3.5, this.ph + 4.4, 1.24 * e, 3);
      letters(g, l, 4);
    }
    const p = this._ball();
    if (this.boom) {
      g.strokeStyle = PAPER;
      g.lineWidth = 14;
      g.stroke(p);
    }
    box(g, p, 5.4, 4);
    g.save();
    g.clip(p);
    const dk = this.gloom.x;
    dots(g, cx - R - 14, cy - R * 0.5, cx + R + 14, cy + R + 14, (x, y) => {
      const v = ((x - cx) * 0.42 + (y - cy) * 0.88) / R;
      return clamp((v - 0.22 + dk * 0.2) / 0.72) * 1.08;
    });
    if (dk > 0.01) {
      g.fillStyle = INK;
      for (const q of this.lines)
        if (Math.abs(q.x) < R * 0.86) {
          const k = clamp(dk * 1.35 - q.d),
            y0 = this._top(cx + q.x) + 1;
          if (k > 0) lens(g, cx + q.x, y0 - 6, cx + q.x, y0 + (18 + 40 * q.l) * k, q.w);
        }
    }
    if (this.crack.x > 0.02) this._crack(g, clamp(this.crack.x));
    g.restore();
    edge(g, p, 4);
    if (dk > 0.01) {
      g.fillStyle = INK;
      for (const q of this.lines)
        if (Math.abs(q.x) >= R * 0.86) {
          const k = clamp(dk * 1.35 - q.d);
          if (k > 0) lens(g, cx + q.x, cy - R + 6, cx + q.x, cy - R + 6 + (34 + 58 * q.l) * k, q.w);
        }
    }
    if (this.dash > 0) this._wave(g);
    const tick = this.st.filter((q) => q.tick);
    this.standing(tick);
    if (ring) {
      const l = [];
      for (const q of ring) if (q.d >= 0) put(l, q.g, q.x, q.y, q.h, { r: q.r });
      letters(g, l);
      g.fillStyle = INK;
      this._sweep(g, this.ph + 0.5, this.ph + 1.2, 1.27 * e, 3.4);
    }
    if (s === 'working') {
      const l = [];
      this.hops.forEach((q) => {
        const [x, y] = this._hop(q),
          h = 46 * T.word * q.z.x;
        if (h > 2)
          put(l, q.g, x + Math.cos(q.a) * h * 0.5, y + Math.sin(q.a) * h * 0.5, h, { r: (q.a + TAU / 4) * 0.55 + q.r * 0.05 });
      });
      letters(g, l);
    }
    if (s === 'talking') {
      const l = [];
      for (const q of this._spoken()) put(l, q.g, q.x, q.y, q.h, { r: q.r });
      letters(g, l);
      const v = this.env;
      if (v > 0.05) {
        g.fillStyle = INK;
        for (const [a, r0, r1] of [
          [-0.62, 88, 150],
          [-0.5, 100, 190],
          [0.2, 100, 185],
          [0.34, 88, 145],
        ])
          lens(
            g,
            cx + Math.cos(a) * r1,
            cy + Math.sin(a) * r1,
            cx + Math.cos(a) * lerp(r1, r0, v),
            cy + Math.sin(a) * lerp(r1, r0, v),
            2.6 * v,
          );
      }
    }
    if (s === 'needs') {
      const l = [];
      for (const w of this._knocks()) for (const q of w.l) if (q.h > 2) put(l, q.g, q.x, q.y, q.h, { r: q.r });
      letters(g, l);
    }
    this.standing(this.st.filter((q) => !q.tick));
    this.loose();
    this.marks('ticks');
  }
  _crack(g, k) {
    const [x0, y0] = this.rim(-TAU / 4),
      n = CRACK.length - 1,
      q = k * n,
      pt = [];
    for (let i = 0; i <= n && i <= Math.ceil(q); i++) {
      let [x, y] = CRACK[i];
      if (i > q) {
        const [a, b] = CRACK[i - 1],
          f = q - (i - 1);
        x = lerp(a, x, f);
        y = lerp(b, y, f);
      }
      pt.push([x0 + 20 + x, y0 - 4 + y]);
    }
    g.strokeStyle = PAPER;
    g.lineWidth = 8;
    g.lineJoin = 'miter';
    g.beginPath();
    pt.forEach((p) => g.lineTo(...p));
    g.stroke();
    g.fillStyle = INK;
    g.beginPath();
    pt.forEach(([x, y], i) => g.lineTo(x - 2.6 * (1 - i / n), y));
    pt.reverse().forEach(([x, y], i) => g.lineTo(x + 2.6 * ((i + n + 1 - pt.length) / n), y + 1));
    g.closePath();
    g.fill();
    g.lineWidth = 1.6;
    g.strokeStyle = INK;
    g.stroke();
  }
}
define('loud-orb', LoudOrb);
})();

/* === range === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=hi,go1,go2,yo,n1,n2,dash,chip snd=boing,key,drop,switch
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-range \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30d3\u30e8\u30fc\u30f3 is the sound of something elastic. Take hold of either end and the word appears between the two thumbs, printed on the rubber:
// pull them apart and it goes wide and thin, push them together and it goes tall and tight. Let go and it twangs, and the letters are flicked off.
knobs({
  tall: { value: 74, min: 40, max: 100, step: 1, group: 'Word', label: 'Letter height' },
  twang: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'Twang' },
  ring: { value: 5.5, min: 2, max: 14, step: 0.5, group: 'Motion', label: 'How fast it settles' },
  tremble: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Strain at full stretch' },
});
const RR = 14,
  RTH = 19,
  DW = ART.dashBox[0],
  WORD = ['bi', ['yo', 0.74], 'n'];
class LoudRange extends Stage {
  static css = `:host{width:340px}.lab{position:relative;z-index:1;display:flex;gap:.5em;margin:0 2px 6px;width:max-content;will-change:transform}output{font-weight:500;font-variant-numeric:tabular-nums;color:#6d6862}
.hit{position:relative;z-index:1;height:44px;touch-action:pan-y;cursor:grab}.hit:active{cursor:grabbing}input{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}.ring{position:absolute;z-index:1;width:44px;height:44px;left:-22px;top:-22px;border-radius:50%;border:3px solid ${INK};opacity:0;pointer-events:none}#a:focus-visible~.ra,#b:focus-visible~.rb{opacity:1}`;
  bleed = [120, 210, 120, 210];
  origin() {
    return this.hit.offsetTop + 22;
  }
  html() {
    const at = (k, d) => this.safe(k, d),
      i = (id, n, v) =>
        `<input id="${id}" type="range" min="${at('min', 0)}" max="${at('max', 100)}" step="${at('step', 1)}" value="${v}" aria-label="${at('label', 'Price')}, ${n}">`;
    return `<div class="lab t" aria-hidden="true"><span>${at('label', 'Price')}</span><output class="t"></output></div><div class="hit">${i('a', 'from', at('from', 20))}${i('b', 'to', at('to', 80))}<i class="ring ra"></i><i class="ring rb"></i></div>`;
  }
  setup() {
    this.hit = this.$('.hit');
    this.lab = this.$('.lab');
    this.outp = this.$('output');
    this.in = [this.$('#a'), this.$('#b')];
    this.rings = [this.$('.ra'), this.$('.rb')];
    this.pos = this.in.map((e) => this.spring(this._k(e), 620, 34));
    this.m1 = this.spring(0, 1050, T.ring);
    this.m2 = this.spring(0, 3400, 9);
    this.show = this.spring(0, 560, 24);
    this.thick = this.spring(RTH, 500, 26);
    this.hop = this.spring(0, 420, 27);
    this.vel = 0;
    this.grabbed = -1;
    this.on = false;
    this.gone = 0;
    this.keyT = 0;
    this._text();
    this._events();
  }
  _k(e) {
    return (e.value - e.min) / (e.max - e.min || 1);
  }
  start0() {
    this.value = [this.attr('from', 20), this.attr('to', 80)];
  }
  get value() {
    return this.in.map((e) => +e.value);
  }
  set value([a, b]) {
    this.in[0].value = a;
    this.in[1].value = b;
    this._sync();
  }
  _sync() {
    this.in.forEach((e, i) => {
      this.pos[i].to = this._k(e);
    });
    this._text();
    go(this);
  }
  _text() {
    const p = this.attr('prefix', ''),
      [a, b] = this.value;
    this.outp.textContent = `${p}${a} to ${p}${b}`;
    this.in.forEach((e) => e.setAttribute('aria-valuetext', p + e.value));
    this.internals?.setFormValue?.(`${a},${b}`);
  }
  _x(i) {
    return RR + clamp(this.pos[i].x, -0.03, 1.03) * (this.W - RR * 2);
  }
  _events() {
    let id = null,
      off = 0,
      from = '';
    const at = (e) => {
      const r = this.hit.getBoundingClientRect();
      return (e.clientX - r.left - RR) / (r.width - RR * 2);
    };
    this.hit.addEventListener('pointerdown', (e) => {
      if (e.button || id !== null) return;
      wake();
      id = e.pointerId;
      try {
        this.hit.setPointerCapture(id);
      } catch {}
      const k = at(e),
        d = this.pos.map((p) => Math.abs(p.to - k));
      let i = d[0] < d[1] ? 0 : 1;
      if (Math.abs(d[0] - d[1]) < 1e-6) i = k < this.pos[0].to ? 0 : 1;
      const near = d[i] * (this.W - RR * 2) < RR + 8;
      off = near ? this.pos[i].to - k : 0;
      from = this.value.join();
      this.grabbed = i;
      this.in[i].focus({ preventScroll: true, focusVisible: false });
      this._set(k + off);
      this._grab();
    });
    this.hit.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) this._set(at(e) + off);
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      this.grabbed = -1;
      this._sync();
      this._release();
      if (this.value.join() !== from) this.emit('change');
    };
    this.hit.addEventListener('pointerup', end);
    this.hit.addEventListener('pointercancel', end);
    this.in.forEach((el, i) =>
      el.addEventListener('input', () => {
        wake();
        this._limit(i);
        this._sync();
        this._grab();
        this.keyT = 0.7;
      }),
    );
  }
  _limit(i) {
    const [a, b] = this.in;
    if (+a.value > +b.value) (i ? b : a).value = (i ? a : b).value;
  }
  _set(k) {
    const i = this.grabbed,
      e = this.in[i],
      was = e.value,
      lo = +e.min,
      hi = +e.max;
    e.value = lo + clamp(k) * (hi - lo);
    this._limit(i);
    const o = this.pos[1 - i].to;
    this.pos[i].to = i ? Math.max(o, clamp(k)) : Math.min(o, clamp(k));
    if (e.value !== was) {
      this._text();
      this.emit('input');
    }
    go(this);
  }

  get span() {
    return this._x(1) - this._x(0) - RR * 2 - 4;
  }
  _grab() {
    this.keyT = 0;
    this.gone = 0;
    if (this.on) return;
    this.on = true;
    this.show.to = 1;
    if (calm.matches) this.show.x = 1;
    else this.show.v = 14;
    this.m1.v -= calm.matches ? 0 : 240 * T.twang;
    this.step10 = this._notch();
    play('switch', 0.35, 1.2);
    go(this);
  }
  _notch() {
    return Math.floor((this.pos[1].x - this.pos[0].x) * 12);
  }
  _release() {
    if (!this.on) return;
    const s = this.span / this.W;
    this.m1.d = T.ring;
    if (!calm.matches) {
      this.m1.v += (500 + 1150 * s) * T.twang;
      this.m2.v += 900 * s * T.twang;
    }
    play('boing', 0.35 + 0.6 * s, lerp(1.4, 0.92, s));
    this.gone = calm.matches ? 0.01 : 0.52;
    this.on = false;
    go(this);
  }
  // where every letter is now: a rubber word, so width follows the pull and height goes the other way
  _word() {
    const s = this.span,
      x0 = this._x(0) + RR + 2,
      h = T.tall * T.word,
      r = row(WORD, h, 0.02),
      sx = Math.min((s / 262) ** 0.62, (s * lerp(0.82, 0.62, clamp((s - 70) / 150))) / r.w),
      sy = clamp((262 / Math.max(40, s)) ** 0.42, 0.9, 1.75),
      z = this.show.x * clamp((s - 14) / 34),
      bi = r[0].w * sx,
      yo = r[1].w * sx,
      n = r[2].w * sx,
      g = 0.03 * h * sx;
    if (s < 16 || z < 0.03) return { dash: null, l: [], z, sx, sy };
    const xs = [x0 + bi / 2, x0 + bi + g + yo / 2, x0 + s - n / 2],
      d0 = x0 + bi + yo + g * 2,
      d1 = x0 + s - n - g;
    return {
      sx,
      sy,
      z,
      dash: [lerp(x0 - 6, d0, clamp(z)), lerp(x0 + s + 6, d1, clamp(z))],
      l: r.map((q, i) => ({
        g: q.g,
        x: xs[i],
        y: this._y(xs[i]) + (i === 1 ? (h - q.h) * 0.42 * sy : 0),
        h: q.h,
        sx: sx * z,
        sy: sy * z,
        r: Math.atan(this._slope(xs[i])) * 0.8,
      })),
    };
  }
  _u(x) {
    return clamp((x - this._x(0)) / Math.max(1, this._x(1) - this._x(0)));
  }
  _y(x) {
    const u = this._u(x),
      t = Loud.clock;
    return (
      this.m1.x * Math.sin(u * Math.PI) +
      this.m2.x * Math.sin(u * TAU) +
      (this.tr || 0) * Math.sin(t * 96) * Math.sin(u * Math.PI * 3)
    );
  }
  _slope(x) {
    return (this._y(x + 3) - this._y(x - 3)) / 6;
  }
  step(dt, real) {
    this.m1.d = T.ring;
    const s = clamp(this.span / (this.W - 60)),
      live = this.show.x > 0.02 || this.on;
    if (this.keyT > 0 && this.grabbed < 0 && (this.keyT -= real) <= 0) this._release();
    if (this.on) {
      const n = this._notch();
      if (n !== this.step10) {
        this.step10 = n;
        play('key', 0.3, 0.75 + n * 0.07);
        if (!calm.matches) this.m1.v += (n & 1 ? 1 : -1) * 150 * T.twang;
      }
    }
    this.tr = calm.matches ? 0 : T.tremble * (this.on ? 1.9 * clamp((s - 0.72) / 0.28) ** 2 : 0);
    this.thick.to = live ? lerp(46, 21, clamp(s) ** 0.7) : RTH;
    // the flick: letters leave on an upward swing
    if (this.gone > 0) {
      this.gone -= dt;
      if (this.gone <= 0 || (this.gone < 0.2 && this.m1.v < -420)) {
        this.gone = 0;
        const w = this._word();
        w.l.forEach((q, i) =>
          this.toss(q.g, q.x, q.y + (q.h * w.sy) / 2, q.h * w.sy, [-150, -30, 170][i], -560 - 60 * i, [-3.4, 1.6, 4.2][i], {
            life: 0.85,
          }),
        );
        this.show.to = this.show.x = this.show.v = 0;
        play('drop', 0.4, 1.15);
      }
    }
    const w = this.on || this.show.x > 0.1 ? this._word() : null;
    this.hop.to = w && w.l.length ? Math.min(0, 28 - (T.tall * T.word * w.sy * 0.62 + 6)) : 0;
    this.lab.style.transform = Math.abs(this.hop.x) > 0.1 ? `translateY(${this.hop.x.toFixed(2)}px)` : '';
    this.rings.forEach((r, i) => {
      r.style.transform = `translate(${this._x(i)}px,22px)`;
    });
    return this.on || this.gone > 0 || this.keyT > 0;
  }
  _pill(g, a, b, w, col, y = () => 0) {
    g.beginPath();
    g.moveTo(a, y(a));
    for (let x = a + 5; x < b; x += 5) g.lineTo(x, y(x));
    g.lineTo(Math.max(b, a + 0.01), y(b));
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  }
  _band(a, b, th) {
    const L = b - a;
    if (L < 5) return null;
    const s = th / 200,
      f = Math.min(1, L / (490 * s)),
      cl = 190 * s * f,
      cr = 300 * s * f;
    return toPath(DASHF, (x, y, o) => {
      const px =
        x < 190 ? (x / 190) * cl : x > DW - 300 ? L - ((DW - x) / 300) * cr : cl + ((x - 190) / (DW - 490)) * (L - cl - cr);
      o[0] = a + px;
      o[1] = this._y(a + px) + y * s;
    });
  }
  paint(g) {
    const W = this.W,
      xa = this._x(0),
      xb = this._x(1),
      y = (x) => this._y(x),
      w = this._word(),
      wob = Math.abs(this.m1.x) + Math.abs(this.m2.x) > 0.6,
      plain = !w.l.length && !wob;
    this._pill(g, RTH / 2 + 4.2, W - RTH / 2 + 4.2, RTH, T.flat, () => 4.2);
    for (const x of [xa, xb]) this._pill(g, x + 4.2, x + 4.2, RR * 2, T.flat, () => 4.2);
    this._pill(g, RTH / 2, W - RTH / 2, RTH, INK);
    this._pill(g, RTH / 2, W - RTH / 2, RTH - LINE * 2, PAPER);
    if (plain) this._pill(g, xa, xb, RTH - 1, INK);
    else {
      const d = w.dash || [xa, xb],
        p = this._band(d[0], d[1], this.thick.x);
      if (p) {
        g.lineJoin = 'round';
        g.save();
        g.translate(4, 4);
        g.strokeStyle = g.fillStyle = T.flat;
        g.lineWidth = 3;
        g.stroke(p);
        g.fill(p);
        g.restore();
        g.strokeStyle = PAPER;
        g.lineWidth = 6;
        g.stroke(p);
        g.fillStyle = INK;
        g.fill(p);
      }
      const l = [];
      for (const q of w.l) put(l, q.g, q.x, q.y, q.h, { r: q.r, sx: q.sx, sy: q.sy });
      letters(g, l);
    }
    for (const x of [xa, xb]) {
      this._pill(g, x, x, RR * 2, INK);
      this._pill(g, x, x, RR * 2 - LINE * 2, PAPER);
    }
    this.loose();
  }
}
const DASHF = fine(ART.dash, 60);
define('loud-range', LoudRange);
})();

/* === approve === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=su,go1,go2,ka,shA,shB,shC,ya,n1,n2,e1,o1,re,burst,puff,chip snd=drag,don,clang,boom,drop,key
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-approve \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// Something heavy has to be pushed all the way across. \u30ba \u30ba \u30ba is the scrape: one is stamped behind the knob at every quarter, each bigger.
// At the end it locks: \u30ac\u30b7\u30e3\u30f3! comes down like a gate and black ink runs back down the track. Let go early and the knob rolls home and knocks the letters out.
knobs({
  weight: { value: 1, min: 0.2, max: 2.5, step: 0.05, group: 'Motion', label: 'How heavy the knob is' },
  shudder: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Shudder' },
  gate: { value: 104, min: 60, max: 140, step: 2, group: 'Word', label: 'Lock word size' },
  stay: { value: 1, min: 0.3, max: 2.5, step: 0.05, group: 'Motion', label: 'How long the lock word stays' },
});
const AH = 64,
  KR = 25,
  PAD = 7,
  ZU = [46, 52, 59];
class LoudApprove extends Stage {
  static css = `:host{width:330px;height:${AH}px}.hit{position:absolute;inset:0;z-index:2;touch-action:pan-y;cursor:grab}.hit:active{cursor:grabbing}input{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}.ring{position:absolute;inset:0;border-radius:${AH / 2}px;outline:3px solid ${INK};outline-offset:7px;opacity:0;pointer-events:none}input:focus-visible~.ring{opacity:1}
.t{position:absolute;z-index:1;inset:0;line-height:${AH}px;text-align:center;padding-left:34px;-webkit-text-stroke:0;pointer-events:none}.y{color:#fff;padding:0 34px 0 0;opacity:0}`;
  bleed = [270, 510, 270, 220];
  html() {
    return `<span class="t n"><slot>Slide to approve</slot></span><span class="t y" role="status"></span><div class="hit"><input type="range" min="0" max="100" value="0" step="5"><i class="ring"></i></div>`;
  }
  setup() {
    this.hit = this.$('.hit');
    this.input = this.$('input');
    this.no = this.$('.n');
    this.yes = this.$('.y');
    this.input.setAttribute('aria-label', this.textContent.trim() || 'Slide to approve');
    this.k = this.spring(0, 380, 36);
    this.sh = this.spring(0, 700, 17);
    this.dip = this.spring(0, 700, 16);
    this.push = this.spring(0, 420, 15);
    this.arrow = this.spring(1, 500, 24);
    this.want = 0;
    this.drag = false;
    this.ok = false;
    this.ink = 0;
    this.out = 0;
    this.vel = 0;
    this.keyT = 0;
    this.leave = 0;
    this.dust = 0;
    this.un = 0;
    this._events();
  }
  get checked() {
    return this.ok;
  }
  _span() {
    return this.W - PAD * 2 - KR * 2;
  }
  _x() {
    return PAD + KR + clamp(this.k.x, 0, 1.015) * this._span();
  }
  _events() {
    let id = null,
      off = 0;
    const at = (e) => {
      const r = this.hit.getBoundingClientRect();
      return (e.clientX - r.left - PAD - KR) / this._span();
    };
    this.hit.addEventListener('pointerdown', (e) => {
      if (e.button || this.ok || id !== null) return;
      wake();
      const k = at(e);
      if (Math.abs(k - this.k.x) * this._span() > KR + 14) {
        this.push.v += 60;
        go(this);
        return;
      }
      id = e.pointerId;
      try {
        this.hit.setPointerCapture(id);
      } catch {}
      off = this.k.x - k;
      this.drag = true;
      this.keyT = 0;
      this.input.focus({ preventScroll: true, focusVisible: false });
      go(this);
    });
    this.hit.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) {
        this.want = clamp(at(e) + off);
        go(this);
      }
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      this._free();
    };
    this.hit.addEventListener('pointerup', end);
    this.hit.addEventListener('pointercancel', end);
    this.input.addEventListener('input', () => {
      if (this.ok) {
        this.input.value = 100;
        return;
      }
      wake();
      this.want = this.input.value / 100;
      this.drag = true;
      this.keyT = 1.1;
      go(this);
    });
  }
  _free() {
    this.drag = false;
    this.keyT = 0;
    if (!this.ok) {
      this.want = 0;
      this.home = true;
    }
    go(this);
  }
  start0() {
    this.reset();
  }
  reset() {
    if (!this.ok) return;
    this.ok = false;
    this.internals?.setFormValue?.(null);
    this.un = 0.001;
    this.want = 0;
    this.home = true;
    this.input.value = 0;
    this.yes.textContent = '';
    for (const s of [...this.st]) this.throw(s, rnd(-160, 160), -420, rnd(-4, 4), { life: 0.8 });
    play('drop', 0.4, 1);
    go(this);
  }
  _zu(i) {
    const h = ZU[i] * T.word,
      xs = [0.17, 0.42, 0.68].map((q) => PAD + KR + q * this._span() - 4);
    this.stand('zu', xs[i], AH / 2 + h * 0.47, h, {
      from: [70, 0],
      dur: 0.05,
      kick: 0.7,
      size: 1.25,
      is: { i, y: 0.8 },
      land: () => {
        play('don', 0.24 + 0.12 * i, 0.72 + 0.06 * i);
        this.sh.v += 130 * T.shudder * (calm.matches ? 0 : 1);
      },
    });
  }
  _lock() {
    this.ok = true;
    this.internals?.setFormValue?.(this.attr('value', 'on'));
    this.drag = false;
    this.want = 1;
    this.home = false;
    this.input.value = 100;
    this.yes.textContent = this.attr('done', 'Approved');
    this.ink = calm.matches ? 1 : 0.001;
    this.leave = T.stay + 0.35;
    hum('drag', 0);
    play('clang', 1);
    play('boom', 0.55, 1.2);
    this.push.v += 420;
    for (const s of [...this.st]) this.throw(s, -300 + 60 * s.i, -60 - 30 * s.i, -4 + s.i, { life: 0.6 });
    const gs = ['ga', 'shi', ['ya', 0.68], 'n', 'e'],
      room = this.W + this.bl + this.br - 24;
    let h = T.gate * T.word,
      r = row(gs, h, -0.06);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.06);
    }
    this.burst(this._x(), AH / 2, (this.W + 190) / 1000);
    this.chips(this.W - 10, AH / 2, 7, 1, 0.9);
    r.forEach((q, i) =>
      this.stand(q.g, this.W / 2 + q.x - r.w / 2, 13, q.h, {
        delay: 0.03 + i * 0.05,
        from: [0, -280],
        size: 1.3,
        tilt: [-0.05, 0, 0.02, 0.03, 0.07][i],
        is: { gate: true, i },
        land: () => {
          play('don', 0.4 + 0.08 * i, 0.85 + 0.05 * i);
          this.dip.v += 150;
          if (i === 4) {
            this.puff(-6, AH - 8, -70, -16, 38);
            this.puff(this.W + 6, AH - 8, 70, -16, 38);
          }
        },
      }),
    );
    this.emit('input');
    this.emit('change');
    this.emit('approve');
  }
  step(dt, real) {
    const still = calm.matches,
      x0 = this.k.x;
    if (dt) {
      this.k.k = this.home ? 210 : 1500 / T.weight;
      this.k.d = this.home ? 19 : 2 * Math.sqrt(this.k.k);
      this.k.to = this.want;
    }
    if (this.home && this.k.x < 0) {
      this.k.x = 0;
      if (this.k.v < -0.6) {
        this.push.v -= 200;
        play('don', 0.3, 1.2);
      }
      this.k.v = Math.max(0, -this.k.v * 0.24);
      if (this.k.v < 0.15) {
        this.home = false;
        this.k.v = 0;
      }
    }
    if (dt) this.vel = lerp(this.vel, (this.k.x - x0) / dt, 0.5);
    const sp = Math.abs(this.vel) * this._span(),
      x = this._x();
    if (this.keyT > 0 && (this.keyT -= real) <= 0) {
      this.input.value = 0;
      this._free();
    }
    if (!this.ok) {
      for (let i = 0; i < 3; i++) {
        const has = this.st.some((s) => s.i === i),
          at = [0.3, 0.55, 0.81][i];
        if (!has && !this.home && this.k.x > at) this._zu(i);
        if (has && this.k.x < at - 0.06) {
          const s = this.st.find((q) => q.i === i);
          this.throw(s, this.home ? -170 : 60, -400, this.home ? -4 : 3, { life: 0.8 });
          play('drop', 0.3, 1.1 + 0.1 * i);
        }
      }
      if (this.drag && this.want > 0.985 && this.k.x > 0.965) this._lock();
    }
    const grind = this.drag && !this.ok ? clamp(sp / 240) : 0;
    this.grind = lerp(this.grind || 0, grind, 1 - Math.exp(-real * 16));
    hum('drag', this.grind * 0.75 * (0.55 + 0.45 * this.k.x), 0.8 + 0.3 * this.k.x);
    this.tremble = still ? 0 : this.grind * 1.1 * T.shudder;
    if (grind > 0.2 && dt && !still && (this.dust += dt * grind) > 0.075) {
      this.dust = 0;
      const d = Math.sign(this.vel);
      this.puff(x - d * KR * 0.7, AH - 7, -d * rnd(60, 120), rnd(-26, -6), rnd(15, 28));
      if (rnd() < 0.5) this.chips(x - d * KR * 0.5, AH - 8, 1, 0.45, 0.45);
    }
    if (this.ink && this.ink < 1) this.ink = Math.min(1, this.ink + dt / 0.17);
    if (this.un) {
      this.un += dt / 0.2;
      if (this.un >= 1) this.un = this.ink = 0;
    }
    if (this.leave > 0 && (this.leave -= dt) <= 0) {
      for (const s of [...this.st])
        if (s.gate) this.throw(s, [-190, -90, 10, 110, 210][s.i], -600, [-4, -2, 1, 3, 5][s.i], { life: 0.9 });
      play('drop', 0.45, 1);
    }
    this.no.style.clipPath = `inset(0 0 0 ${clamp(x + KR + 2, 0, this.W)}px)`;
    this.no.style.opacity = this.ink ? 0 : 1;
    this.yes.style.opacity = this.ink >= 1 && !this.un ? 1 : 0;
    const m = `translate(${this.push.x.toFixed(2)}px,${this.dip.x.toFixed(2)}px)`;
    this.no.style.transform = this.yes.style.transform = m;
    return this.drag || this.home || this.leave > 0 || (this.ink > 0 && this.ink < 1) || this.un > 0 || this.grind > 0.01;
  }
  _out() {
    hum('drag', 0);
  }
  paint(g) {
    const W = this.W,
      t = Loud.clock,
      j = this.tremble,
      x = this._x(),
      jx = Math.sin(t * 71) * j,
      jy = Math.cos(t * 93) * j * 1.3;
    g.save();
    g.translate(this.push.x + jx * 0.5, this.dip.x + this.sh.x * 0.25 + jy * 0.4);
    const p = slab(0, 0, W, AH, AH / 2);
    if (this.boom) {
      g.strokeStyle = PAPER;
      g.lineWidth = 13;
      g.stroke(p);
    }
    box(g, p, 4.6);
    g.save();
    g.clip(p);
    if (x > PAD + KR + 3) {
      dots(g, 0, 0, x, AH + 4, (a, b) => clamp((x - a) / 46) * clamp((b / AH - 0.3) * 1.5) * clamp(this.k.x * 6));
      g.fillStyle = INK;
      const L = x - PAD - KR;
      for (const [y, f, w] of [
        [13, 0.5, 2.2],
        [22, 0.86, 2.6],
        [40, 0.95, 3],
        [50, 0.62, 2.4],
        [56, 0.34, 1.8],
      ])
        lens(g, x - 8, y, x - 8 - L * f * clamp(this.grind * 0.5 + 0.62), y + Math.sin(y) * 1.5, w);
    }
    if (this.ink) {
      const a = this.un ? W * (1 - clamp(this.un)) : W,
        b = W - this.ink * W;
      g.fillStyle = INK;
      g.fillRect(b, -4, Math.max(0, a - b), AH + 8);
      if (this.ink < 1) {
        g.save();
        g.translate(b * 2, 0);
        g.scale(-1, 1);
        spikes(g, b, 0, AH, 54);
        g.restore();
      }
    }
    g.restore();
    edge(g, p);
    const zu = this.st.filter((s) => !s.gate);
    g.restore();
    this.standing(zu);
    g.save();
    g.translate(this.push.x + jx, this.dip.x + jy);
    const kx = x,
      ky = AH / 2;
    g.beginPath();
    g.arc(kx + 3, ky + 3, KR, 0, TAU);
    g.fillStyle = T.flat;
    if (!this.ink) g.fill();
    g.beginPath();
    g.arc(kx, ky, KR, 0, TAU);
    g.fillStyle = PAPER;
    g.fill();
    g.lineWidth = LINE;
    g.strokeStyle = INK;
    g.stroke();
    // the arrow turns into the painted tick when it locks
    if (this.ink) {
      const l = [];
      put(l, 're', kx + 1, ky, 33 * (this.ink < 1 ? lerp(1.7, 1, this.ink) : 1), { e: 0 });
      letters(g, l);
    } else {
      const n = 1 + 0.12 * Math.min(1, this.grind);
      g.lineWidth = 4.4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(kx - 9 * n, ky);
      g.lineTo(kx + 9 * n, ky);
      g.moveTo(kx + 1, ky - 8);
      g.lineTo(kx + 9 * n, ky);
      g.lineTo(kx + 1, ky + 8);
      g.stroke();
    }
    g.restore();
    this.marks('puff');
    this.standing(this.st.filter((s) => s.gate));
    this.loose();
    this.marks('ticks');
  }
}
define('loud-approve', LoudApprove);
})();

/* === tabs === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=shA,shB,shC,yu,tuA,tuB,tuC snd=swish,switch,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-tabs \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30b7\u30e5\u30c3 is a quick dash. The black pill shoots to the tab you picked and drags the word along behind it, smeared by the speed.
// The pill stops dead. The word does not: it slides up over it, hangs on for a moment and flies off in the same direction.
knobs({
  dash: { value: 1, min: 0.4, max: 2.5, step: 0.05, group: 'Motion', label: 'How fast it dashes' },
  smear: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'Smear' },
  tall: { value: 66, min: 36, max: 96, step: 1, group: 'Word', label: 'Letter height' },
  stay: { value: 0.46, min: 0.1, max: 1.4, step: 0.02, group: 'Word', label: 'How long the word hangs on' },
});
const TH = 54,
  IN = 5,
  SHU = ['shi', ['yu', 0.7], ['tu', 0.78]];
class LoudTabs extends Stage {
  static observedAttributes = ['value'];
  bleed = [150, 170, 150, 190];
  static css = `:host{width:348px;height:${TH}px}.row{position:absolute;inset:0;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;padding:0 ${IN}px;z-index:1;border-radius:99px;will-change:transform}.row>*{line-height:${TH}px;text-align:center;white-space:nowrap}.w{color:#fff;pointer-events:none}.row:has(:focus-visible){outline:3px solid ${INK};outline-offset:7px}`;
  html() {
    const n = this.attr('tabs', 'Day,Week,Month')
      .split(',')
      .map((s) => s.trim());
    this.n = n.length;
    return `<div class="row b" role="tablist" aria-label="${this.safe('label', 'View')}">${n.map((s, i) => `<button type="button" role="tab" data-i="${i}">${esc(s)}</button>`).join('')}</div><div class="row w" aria-hidden="true">${n.map((s) => `<span>${esc(s)}</span>`).join('')}</div>`;
  }
  setup() {
    this.rows = [this.$('.b'), this.$('.w')];
    this.tabs = [...this.root.querySelectorAll('button')];
    this.i = clamp(+this.attr('value', 0) || 0, 0, this.n - 1);
    this.a = this.spring(this.i, 900, 50);
    this.b2 = this.spring(this.i + 1, 900, 50);
    this.nud = this.spring(0, 560, 17);
    this.w = null;
    this.met = true;
    this._aria();
    this.rows[0].addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) this._pick(+b.dataset.i);
    });
    this.rows[0].addEventListener('keydown', (e) => {
      const k = { ArrowRight: this.i + 1, ArrowLeft: this.i - 1, Home: 0, End: this.n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      this._pick((k + this.n) % this.n);
      this.tabs[this.i].focus();
    });
  }
  start0() {
    this.value = this.attr('value', 0);
  }
  get value() {
    return this.i;
  }
  set value(v) {
    this.select(+v);
  }
  attributeChangedCallback(k, a, v) {
    if (this.cv) this.select(+v || 0);
  }
  _aria() {
    this.tabs.forEach((b, i) => {
      b.setAttribute('aria-selected', i === this.i);
      b.tabIndex = i === this.i ? 0 : -1;
    });
    this.internals?.setFormValue?.(String(this.i));
  }
  _pick(i) {
    wake();
    if (i === this.i) {
      this.nud.v += 40;
      go(this);
      return;
    }
    this.select(i);
    this.emit('input');
    this.emit('change');
  }
  sized() {
    this.tw = (this.W - IN * 2) / this.n;
  }
  _px(u) {
    return IN + u * this.tw;
  }
  select(i) {
    i = clamp(i, 0, this.n - 1);
    if (i === this.i) return;
    const dir = Math.sign(i - this.i),
      far = Math.abs(i - this.i);
    this.i = i;
    this._aria();
    this._off();
    this.way = dir;
    this.met = false;
    const lead = dir > 0 ? this.b2 : this.a,
      trail = dir > 0 ? this.a : this.b2,
      q = T.dash;
    this.lead = lead;
    this.a.to = i;
    this.b2.to = i + 1;
    lead.k = 1150 * q * q;
    lead.d = 52 * q;
    trail.k = lerp(1150, 330, clamp(T.smear)) * q * q;
    trail.d = lerp(52, 33, clamp(T.smear)) * q;
    const h = T.tall * T.word,
      r = row(SHU, h, -0.02),
      c = (this._px(this.a.x) + this._px(this.b2.x)) / 2 - dir * this.tw * 0.45;
    this.w = {
      t: 0,
      dir,
      r,
      h,
      x: r.map((l, j) => {
        const back = dir > 0 ? 2 - j : j,
          s = new Spring(c + (l.x - r.w / 2) * 0.55, (460 - back * 105) * q * q, (33 - back * 3.4) * q);
        return s;
      }),
    };
    play('swish', 0.75, lerp(1.25, 0.95, clamp((far - 1) / 2)));
    go(this);
  }
  _off() {
    const w = this.w;
    if (!w) return;
    this.w = null;
    w.r.forEach((l, j) =>
      this.toss(
        l.g,
        w.x[j].x,
        this._base(l, j),
        l.h,
        w.dir * (640 + 90 * (w.dir > 0 ? j : 2 - j)),
        -250 - 70 * j,
        w.dir * (2.5 + j),
        { life: 0.62, g: 1700 },
      ),
    );
  }
  _base(l, j) {
    return 13 - ([0, 1, 7][j] * l.h) / 60;
  }
  step(dt) {
    const at = Math.abs(this.lead ? this.lead.to - this.lead.x : 0);
    if (!this.met && at < 0.025) {
      this.met = true;
      const end = this.i === 0 || this.i === this.n - 1;
      this.nud.v += this.way * (end ? 210 : 90) * (calm.matches ? 0 : 1);
      play('switch', 0.42, 1.1);
      const x = this._px(this.way > 0 ? this.i + 1 : this.i);
      this.mark('ticks', {
        x: x - this.way * 24,
        y: TH / 2,
        r: 38,
        len: 15,
        w: 0.8,
        set: (this.way > 0 ? [-1.25, -0.95, -0.65] : [-1.89, -2.19, -2.49]).map((a, i) => [a, [0.9, 1.25, 0.9][i], 5]),
      });
    }
    const w = this.w;
    if (w) {
      w.t += dt;
      const c = (this._px(this.a.x) + this._px(this.b2.x)) / 2 - w.dir * Math.min(24, this.tw * 0.22);
      w.r.forEach((l, j) => {
        const s = w.x[j];
        s.to = c + l.x - w.r.w / 2;
        if (calm.matches) {
          s.x = s.to;
          s.v = 0;
        } else s.step(dt);
      });
      if (w.t > 0.17 / T.dash + T.stay) {
        if (!calm.matches) play('drop', 0.22, 1.35);
        this._off();
      }
    }
    const xa = this._px(this.a.x),
      xb = this._px(this.b2.x),
      m = Math.abs(this.nud.x) > 0.05 ? `translateX(${this.nud.x.toFixed(2)}px)` : '';
    for (const q of this.rows) q.style.transform = m;
    this.rows[1].style.clipPath = `inset(${IN}px ${(this.W - xb).toFixed(2)}px ${IN}px ${xa.toFixed(2)}px round 99px)`;
    return !!w;
  }
  paint(g) {
    const W = this.W,
      xa = this._px(this.a.x),
      xb = this._px(this.b2.x),
      dir = this.way || 1,
      v = (dir > 0 ? this.a.v : this.b2.v) * this.tw,
      sp = clamp(Math.abs(v) / 900) * T.smear * (calm.matches ? 0 : 1);
    g.save();
    g.translate(this.nud.x, 0);
    const p = slab(0, 0, W, TH, TH / 2);
    box(g, p, 4.4);
    g.save();
    g.clip(p);
    if (sp > 0.05) {
      const tail = dir > 0 ? xa + 18 : xb - 18;
      g.save();
      g.translate(tail, 0);
      g.scale(-dir, 1);
      spikes(g, 0, IN + 3, TH - IN - 3, 74 * sp, 5);
      g.restore();
      dots(
        g,
        dir > 0 ? tail - 90 : tail,
        0,
        dir > 0 ? tail : tail + 90,
        TH,
        (a, b) => sp * 1.1 * (1 - Math.abs(a - tail) / 90) * clamp((b / TH) * 1.4 - 0.3),
      );
    }
    // the pill thins a little while it is stretched out
    const thin = clamp((xb - xa - this.tw) / this.tw) * 5;
    g.fillStyle = INK;
    g.fill(slab(xa, IN + thin / 2, Math.max(20, xb - xa), TH - IN * 2 - thin, 99));
    g.restore();
    edge(g, p);
    g.restore();
    const w = this.w;
    if (w) {
      const l = [],
        pop = calm.matches ? 1 : w.t < 0.05 ? lerp(0.55, 1.14, w.t / 0.05) : 1 + 0.14 * Math.exp(-(w.t - 0.05) * 22);
      let mv = 0;
      w.r.forEach((q, j) => {
        const s = w.x[j],
          u = s.v * T.smear,
          sx = 1 + clamp(Math.abs(u) / 1150) * 0.85,
          sy = 1 / Math.sqrt(sx);
        mv += s.v / 3;
        put(l, q.g, s.x + this.nud.x * 0.6, this._base(q, j) - (q.h * sy * pop) / 2, q.h, {
          sx: sx * pop,
          sy: sy * pop,
          z: pop,
          k: clamp(-u / 2200, -0.55, 0.55),
        });
      });
      const f = clamp(Math.abs(mv) / 420);
      if (f > 0.04 && !calm.matches) {
        g.fillStyle = INK;
        const rear = w.dir > 0 ? w.x[0].x - w.r[0].w * 0.62 : w.x[2].x + w.r[2].w * 0.62;
        for (const [y, len, t] of [
          [-47, 46, 2],
          [-36, 88, 2.8],
          [-24, 66, 2.4],
          [-13, 112, 3],
          [-3, 58, 2],
        ])
          lens(g, rear + w.dir * 8, y, rear - w.dir * len * f, y, t);
      }
      letters(g, l);
    }
    this.loose();
    this.marks('ticks');
  }
}
define('loud-tabs', LoudTabs);
})();

/* === stepper === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=po,poL,poR,poO,go,he,puff snd=poko,drop,don
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-stepper \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// One control, two opposite sounds. \u30dd\u30b3 is something popping up, \u30da\u30b3 is something denting in.
// Plus: the bar bulges and the next number pops out of the top with \u30dd\u30b3. Minus: the bar dents, the number sinks and \u30da\u30b3 is squeezed out underneath.
knobs({
  bulge: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'Bulge' },
  spring: { value: 1, min: 0.5, max: 2, step: 0.05, group: 'Motion', label: 'Springiness' },
  tall: { value: 58, min: 34, max: 84, step: 1, group: 'Word', label: 'Letter height' },
  stay: { value: 0.42, min: 0.1, max: 1.4, step: 0.02, group: 'Word', label: 'How long the word hangs on' },
});
const SH = 56,
  CR = 17;
class LoudStepper extends Stage {
  static observedAttributes = ['value'];
  bleed = [130, 190, 130, 270];
  static css = `:host{width:216px;height:${SH}px}button{position:absolute;z-index:2;top:4px;width:48px;height:48px;border-radius:50%}.m{left:5px}.p{right:5px}.n{position:absolute;z-index:1;left:60px;right:60px;top:0;height:${SH}px;display:grid;place-items:center}.n span{font-size:29px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums;will-change:transform}.ring{position:absolute;inset:0;border-radius:99px;outline:3px solid ${INK};outline-offset:7px;opacity:0;pointer-events:none}:host(:focus-within) .n:focus-visible~.ring{opacity:1}`;
  html() {
    const l = this.safe('label', 'Guests');
    return `<button class="m" type="button" tabindex="-1" aria-label="Fewer"></button><div class="n" role="spinbutton" tabindex="0" aria-label="${l}"><span></span></div><button class="p" type="button" tabindex="-1" aria-label="More"></button><i class="ring"></i>`;
  }
  setup() {
    this.lo = +this.attr('min', 0);
    this.hi = +this.attr('max', 9);
    this.v = clamp(+this.attr('value', 2), this.lo, this.hi);
    this.num = this.$('.n');
    this.txt = this.$('span');
    this.bs = [this.$('.m'), this.$('.p')];
    this.pr = [this.spring(0, 900, 40), this.spring(0, 900, 40)];
    this.bump = this.spring(0, 520, 13);
    this.pop = this.spring(1, 330, 13);
    this.sq = this.spring(1, 480, 15);
    this.nud = this.spring(0, 900, 20);
    this.hold = 0;
    this.word = 0;
    this._text();
    this.bs.forEach((b, i) => {
      const d = i ? 1 : -1;
      let id = null;
      b.addEventListener('pointerdown', (e) => {
        if (e.button || id !== null) return;
        wake();
        id = e.pointerId;
        try {
          b.setPointerCapture(id);
        } catch {}
        this.pr[i].to = 1;
        this._by(d);
        this.hold = 0.42;
        this.held = d;
        go(this);
      });
      const end = (e) => {
        if (e.pointerId !== id) return;
        id = null;
        this.pr[i].to = 0;
        this.hold = 0;
        go(this);
      };
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
      b.addEventListener('click', (e) => {
        if (e.detail === 0) {
          wake();
          this._by(d);
        }
      });
    });
    this.num.addEventListener('keydown', (e) => {
      const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, Home: this.lo - this.v, End: this.hi - this.v }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      wake();
      this._by(k);
    });
  }
  start0() {
    this.value = +this.attr('value', 2);
  }
  get value() {
    return this.v;
  }
  set value(x) {
    this._by(x - this.v, true);
  }
  attributeChangedCallback(k, a, x) {
    if (this.cv) this._by((+x || 0) - this.v, true);
  }
  _text() {
    this.txt.textContent = this.v;
    const n = this.num;
    n.setAttribute('aria-valuenow', this.v);
    n.setAttribute('aria-valuemin', this.lo);
    n.setAttribute('aria-valuemax', this.hi);
    this.bs[0].setAttribute('aria-disabled', this.v <= this.lo);
    this.bs[1].setAttribute('aria-disabled', this.v >= this.hi);
    this.internals?.setFormValue?.(String(this.v));
  }
  _by(d, quiet) {
    const to = clamp(this.v + d, this.lo, this.hi),
      still = calm.matches;
    if (to === this.v) {
      if (d) {
        this.hold = 0;
        if (!still) this.nud.v += Math.sign(d) * 260;
        play('don', 0.3, 0.9);
        go(this);
      }
      return;
    }
    d = to - this.v;
    this.v = to;
    this._text();
    const up = d > 0;
    this._off();
    const k = T.spring,
      h = T.tall * T.word,
      W = this.W;
    this.bump.k = 520 * k * k;
    this.pop.k = 330 * k * k;
    this.sq.k = 480 * k * k;
    if (!still) {
      this.bump.v = 0;
      this.bump.x = up ? 5 : -5;
      this.bump.v += (up ? 480 : -480) * T.bulge;
      if (up) {
        this.pop.x = 0.45;
        this.pop.v = 48;
        this.sq.x = 1;
        this.sq.v = 0;
      } else {
        this.pop.x = 1;
        this.pop.v = 0;
        this.sq.x = 0.6;
        this.sq.v = -4;
      }
    }
    const r = row(up ? ['po', 'ko'] : ['pe', 'ko'], h, 0),
      cx = up ? W / 2 + 60 : W / 2 - 58;
    r.forEach((q, i) =>
      this.stand(q.g, cx + q.x - r.w / 2, up ? -9 - i * 13 : SH + h + 4 + i * 12 - q.lift, q.h, {
        delay: i * 0.055,
        dur: 0.07,
        from: [up ? 8 : -8, up ? 58 : -58],
        size: 1.34,
        kick: 0.7,
        tilt: up ? 0.06 + i * 0.1 : 0.05 + i * 0.09,
        is: { up, i },
      }),
    );
    this.gone = T.stay + 0.12;
    play('poko', up ? 0.8 : 0.65, up ? 1 + 0.045 * (this.v - this.lo) : 0.7);
    if (up) {
      for (const s of [-1, 1]) this.puff(W / 2 + s * 30, 3, s * 70, -22, 25);
      this.mark('ticks', {
        x: W / 2,
        y: 14,
        r: 28,
        len: 14,
        w: 0.75,
        set: [
          [-2.62, 0.8, 5],
          [-2.25, 1.2, 5.5],
          [-1.88, 1, 5],
        ],
      });
    } else
      this.mark('ticks', {
        x: W / 2,
        y: SH - 12,
        r: 28,
        len: 13,
        w: 0.75,
        set: [
          [1.1, 1, 5],
          [0.75, 1.2, 5.5],
          [0.4, 0.8, 5],
        ],
      });
    if (!quiet) {
      this.emit('input');
      this.emit('change');
    }
    go(this);
  }
  _off() {
    for (const s of [...this.st])
      this.throw(s, s.up ? 110 + 90 * s.i : -110 + 60 * s.i, s.up ? -360 - 60 * s.i : -40, s.up ? 3 + s.i : -2.4 + s.i, {
        life: 0.62,
      });
    this.st = [];
  }
  step(dt, real) {
    if (this.hold > 0 && (this.hold -= real) <= 0) {
      this._by(this.held);
      if (this.hold <= 0 && this.v > this.lo && this.v < this.hi) this.hold = 0.13;
    }
    if (this.gone > 0 && (this.gone -= dt) <= 0) {
      if (this.st.length && !calm.matches) play('drop', 0.2, 1.4);
      this._off();
    }
    const b = this.bump.x,
      sy = this.pop.x * this.sq.x,
      sx = this.pop.x * (1 + (1 - this.sq.x) * 0.75);
    this.txt.style.transform = `translate(${this.nud.x.toFixed(2)}px,${(-b * 0.85).toFixed(2)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
    return this.hold > 0 || this.gone > 0;
  }
  paint(g) {
    const W = this.W,
      b = this.bump.x,
      hump = (x) => Math.exp(-(((x - W / 2) / 30) ** 2)),
      top = (x) => -(b > 0 ? b : b * 0.55) * hump(x),
      bot = (x) => -(b < 0 ? b : b * 0.3) * hump(x);
    g.save();
    g.translate(this.nud.x, 0);
    const p = slab(0, 0, W, SH, SH / 2, top, bot);
    box(g, p, 4.4);
    const a = clamp(Math.abs(b) / 16);
    if (a > 0.04) {
      g.save();
      g.clip(p);
      const yy = b > 0 ? 4 : SH - 4;
      dots(
        g,
        W / 2 - 46,
        -20,
        W / 2 + 46,
        SH + 20,
        (x, y) => a * (1 - Math.hypot((x - W / 2) / 44, (y - (b > 0 ? SH : 0)) / 44)),
      );
      g.restore();
    }
    edge(g, p);
    this.pr.forEach((s, i) => {
      const cx = i ? W - 29 : 29,
        cy = SH / 2,
        r = CR * (1 - 0.1 * s.x),
        dead = i ? this.v >= this.hi : this.v <= this.lo;
      g.globalAlpha = dead ? 0.32 : 1;
      g.beginPath();
      g.arc(cx, cy, r, 0, TAU);
      g.fillStyle = s.x > 0.5 ? INK : PAPER;
      g.fill();
      g.lineWidth = 2.8;
      g.strokeStyle = INK;
      g.stroke();
      g.strokeStyle = s.x > 0.5 ? PAPER : INK;
      g.lineWidth = 3.8;
      g.beginPath();
      g.moveTo(cx - 7, cy);
      g.lineTo(cx + 7, cy);
      if (i) {
        g.moveTo(cx, cy - 7);
        g.lineTo(cx, cy + 7);
      }
      g.stroke();
      g.globalAlpha = 1;
    });
    g.restore();
    this.marks('puff', 'ticks');
    this.standing();
    this.loose();
  }
}
define('loud-stepper', LoudStepper);
})();

/* === rating === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=ki,raA,raB,tuA,tuB,tuC snd=kira,pop,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-rating \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30ad\u30e9\u30c3 is a glint. The stars stamp in one after another and the last one flashes: the word lights up over it and a gleam runs across the ink.
// All five and it is \u30ad\u30e9\u30ad\u30e9, one letter after another along the whole bar. Take stars away and the black ones simply fall out.
knobs({
  pace: { value: 0.07, min: 0.02, max: 0.2, step: 0.005, group: 'Motion', label: 'Gap between stars' },
  bounce: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'Star bounce' },
  tall: { value: 62, min: 36, max: 90, step: 1, group: 'Word', label: 'Letter height' },
  stay: { value: 0.55, min: 0.1, max: 1.6, step: 0.02, group: 'Word', label: 'How long the word hangs on' },
});
const RH = 62,
  SW = 47,
  SP = 17,
  SR = 17;
{
  const n = [],
    j = [0, 14, -10, 8, -16, 12, 6, -12, 10, -8];
  for (let i = 0; i < 10; i++) {
    const a = -TAU / 4 + (i * TAU) / 10,
      r = (i & 1 ? 228 : 500) + j[i];
    n.push(500 + Math.cos(a) * r, 500 + Math.sin(a) * r);
  }
  const c = [['MLLLLLLLLL', n]];
  PIECE.star = { p: toPath(c, same), ...bounds(c) };
}
class LoudRating extends Stage {
  static observedAttributes = ['value'];
  bleed = [130, 170, 130, 190];
  static css = `:host{width:${SW * 5 + SP * 2}px;height:${RH}px}.r{position:absolute;inset:0;padding:0 ${SP}px;display:flex;z-index:1}input{flex:1;height:100%;opacity:0;cursor:pointer;appearance:none;touch-action:manipulation}.ring{position:absolute;inset:0;border-radius:99px;outline:3px solid ${INK};outline-offset:7px;opacity:0;pointer-events:none}.r:has(:focus-visible)~.ring{opacity:1}`;
  html() {
    return `<div class="r" role="radiogroup" aria-label="${this.safe('label', 'Rating')}">${[1, 2, 3, 4, 5].map((i) => `<input type="radio" name="s" value="${i}" aria-label="${i} star${i > 1 ? 's' : ''}">`).join('')}</div><i class="ring"></i>`;
  }
  setup() {
    this.in = [...this.root.querySelectorAll('input')];
    this.v = clamp(+this.attr('value', 0) || 0, 0, 5);
    this.S = this.in.map((_, i) => ({ on: i < this.v, z: this.spring(1, 430, 15), r: this.spring(0, 300, 14) }));
    this.q = [];
    this.dip = this.spring(0, 700, 18);
    this.gone = 0;
    this.gl = 9;
    this.tw = 0;
    this._aria();
    this.in.forEach((e, i) => {
      e.addEventListener('click', () => {
        wake();
        if (this.v === i + 1 && !this.q.length) {
          this.S[i].z.v += 7;
          go(this);
        }
      });
      e.addEventListener('change', (ev) => {
        ev.stopPropagation();
        wake();
        this.rate(i + 1);
        this.emit('input');
        this.emit('change');
      });
    });
  }
  start0() {
    this.value = this.attr('value', 0);
  }
  get value() {
    return this.v;
  }
  set value(v) {
    this.rate(+v);
  }
  attributeChangedCallback(k, a, v) {
    if (this.cv) this.rate(+v || 0);
  }
  _aria() {
    this.in.forEach((e, i) => {
      e.checked = i + 1 === this.v;
    });
    this.internals?.setFormValue?.(String(this.v));
  }
  _sx(i) {
    return SP + SW * (i + 0.5);
  }
  rate(n) {
    n = clamp(Math.round(n), 0, 5);
    if (n === this.v) return;
    const old = this.v;
    this.v = n;
    this._aria();
    this._off();
    for (const q of this.q) this.S[q.i].on = true;
    this.q = [];
    if (n > old) for (let i = old; i < n; i++) this.q.push({ i, t: (i - old) * T.pace, last: i === n - 1, k: i });
    else {
      for (let i = n; i < old; i++) {
        const s = this.S[i];
        if (!s.on) continue;
        s.on = false;
        s.z.v -= 5;
        if (!calm.matches)
          this.deb.push({
            piece: 'star',
            x: this._sx(i),
            y: RH / 2,
            vx: rnd(-60, 60),
            vy: -190 - rnd(0, 90),
            r: 0,
            w: rnd(-5, 5),
            s: (SR * 2.1) / 1000,
            t: 0,
            life: 0.75,
            e: 1,
          });
      }
      play('drop', 0.45, 1.1);
      if (n) this.S[n - 1].z.v += 4;
    }
    go(this);
  }
  _land(q) {
    const s = this.S[q.i],
      x = this._sx(q.i);
    s.on = true;
    if (!calm.matches) {
      s.z.x = q.last ? 1.9 : 1.55;
      s.z.v = 0;
      s.z.d = lerp(26, 13, clamp(T.bounce / 2));
      s.r.x = -0.5;
      s.r.v = 0;
      this.dip.v += q.last ? 210 : 90;
    }
    play('pop', q.last ? 0.45 : 0.32, 0.85 + q.k * 0.1);
    if (!q.last) return;
    const all = this.v === 5;
    play('kira', all ? 0.9 : 0.65, all ? 1 : 1.12);
    this.gl = -0.06;
    this.tw = all ? 0.001 : 0;
    this.mark('ticks', {
      x,
      y: RH / 2,
      r: 25,
      len: 17,
      w: 0.85,
      life: 0.4,
      set: [-2.75, -2.36, -1.95, -1.19, -0.78, -0.39, 0.42, 0.95, 1.4, 1.74, 2.2, 2.72].map((a, i) => [
        a,
        [0.8, 1.2, 0.95][i % 3],
        4.6,
      ]),
    });
    const h = T.tall * T.word,
      gs = all ? ['ki', 'ra', 'ki', 'ra'] : ['ki', 'ra', ['tu', 0.8]],
      r = row(gs, h, all ? 0.24 : -0.02),
      half = r.w / 2,
      cx = all ? this.W / 2 : clamp(x + 8, half - this.bl + 12, this.W + this.br - half - 14);
    r.forEach((l, i) =>
      this.stand(l.g, cx + l.x - half, 5 - (all ? [2, 9, 9, 2][i] : 0), l.h, {
        delay: i * (all ? 0.09 : 0.03),
        dur: 0.05,
        from: [0, 16],
        size: 1.55,
        d: 23,
        kick: 1.25,
        tilt: all ? [-0.09, -0.03, 0.03, 0.09][i] : 0.03 * i,
        is: { i },
      }),
    );
    this.gone = T.stay + (all ? 0.85 : 0);
    const tip = cx + half;
    if (!all) {
      this.mark('star', { x: tip + 14, y: -h + 2, s: 17, life: 0.62 });
      this.mark('star', { x: tip + 30, y: -h * 0.42, s: 9, t: -0.12, life: 0.5 });
    }
  }
  _off() {
    for (const s of [...this.st])
      this.throw(s, (s.x - this.W / 2) * 2.2 + rnd(-30, 30), -330 - rnd(0, 120), rnd(-3, 3), { life: 0.62 });
    this.st = [];
    this.gone = 0;
    this.tw = 0;
  }
  step(dt) {
    for (const q of [...this.q]) {
      q.t -= dt;
      if (q.t <= 0) {
        this.q.splice(this.q.indexOf(q), 1);
        this._land(q);
      }
    }
    if (this.gone > 0 && (this.gone -= dt) <= 0) {
      if (!calm.matches) play('drop', 0.2, 1.4);
      this._off();
    }
    this.gl += dt;
    // all five: letters and stars take turns to flare
    if (this.tw) {
      const was = Math.floor(this.tw / 0.13);
      this.tw += dt;
      const n = Math.floor(this.tw / 0.13);
      if (n !== was && !calm.matches) {
        const s = this.st[n % 4];
        if (s?.down && n > 4) {
          s.big.v += 5;
        }
        this.S[(n * 2) % 5].z.v += 5;
        const a = rnd();
        this.mark('star', {
          x: lerp(-24, this.W + 24, (n * 0.382) % 1),
          y: n & 1 ? lerp(-92, -58, a) : lerp(-20, RH + 24, a),
          s: rnd(8, 18),
          life: 0.5,
        });
      }
      if (this.tw > 0.52 && this.gl > 0.5) this.gl = 0;
    }
    return this.q.length > 0 || this.gone > 0 || this.gl < 0.5;
  }
  paint(g) {
    const W = this.W,
      y = this.dip.x;
    g.save();
    g.translate(0, y);
    const p = slab(0, 0, W, RH, RH / 2);
    box(g, p, 4.4 - y * 0.4);
    edge(g, p);
    g.restore();
    this.marks('ticks');
    const order = this.S.map((s, i) => [s, i]).sort((a, b) => a[0].z.x - b[0].z.x);
    for (const [s, i] of order) {
      const z = ((SR * 2) / 1000) * Math.max(0.2, s.z.x);
      g.save();
      g.translate(this._sx(i), RH / 2 + 1.5 + y);
      g.rotate(s.r.x);
      g.scale(z, z);
      g.translate(-500, -500);
      g.lineJoin = 'round';
      if (s.z.x > 1.12 && s.on) {
        g.strokeStyle = PAPER;
        g.lineWidth = 13 / z;
        g.stroke(PIECE.star.p);
      }
      g.strokeStyle = INK;
      g.fillStyle = s.on ? INK : PAPER;
      g.lineWidth = 3 / z;
      g.fill(PIECE.star.p);
      g.stroke(PIECE.star.p);
      g.restore();
    }
    this.standing();
    if (this.gl > 0 && this.gl < 0.34 && this.st.length && !calm.matches) this._gleam(g, this.gl / 0.34);
    this.loose();
    this.marks('star');
  }
  // a white streak that only shows on the ink of the letters
  _gleam(g, k) {
    const c = this.b,
      all = new Path2D();
    let x0 = 1e9,
      x1 = -1e9;
    for (const s of this.st) {
      if (!s.down) continue;
      const w = (GLYPH[s.g].w * s.s) / 2;
      x0 = Math.min(x0, s.x - w);
      x1 = Math.max(x1, s.x + w);
      for (const l of this.strokes(s)) {
        c.setTransform(1, 0, 0, 1, 0, 0);
        l.m(c);
        all.addPath(PIECE[l.k].p, c.getTransform());
      }
    }
    if (x1 < x0) return;
    const h = T.tall * T.word * 1.3,
      x = lerp(x0 - 40, x1 + 70, k);
    g.save();
    g.clip(all);
    g.fillStyle = PAPER;
    for (const [o, w] of [
      [0, 15],
      [-22, 5],
    ]) {
      g.beginPath();
      g.moveTo(x + o, 12);
      g.lineTo(x + o + w, 12);
      g.lineTo(x + o + w + h * 0.5, 12 - h);
      g.lineTo(x + o + h * 0.5, 12 - h);
      g.fill();
    }
    g.restore();
  }
}
define('loud-rating', LoudRating);
})();

/* === like === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=do,da1,da2,ki,tuA,tuB,tuC,shA,shB,shC,yu,n1,n2 snd=heart,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-like \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30c9\u30ad\u30c3 is one heartbeat: lub, dub. \u30c9 lands on the first thump and \u30ad on the second, and the bar bulges round the heart both times.
// Take it back and it is \u30b7\u30e5\u30f3, the sound of losing heart: the word wilts and sinks behind the bar.
knobs({
  thump: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'Thump' },
  gap: { value: 0.17, min: 0.08, max: 0.4, step: 0.01, group: 'Motion', label: 'Time between the two beats' },
  tall: { value: 64, min: 36, max: 92, step: 1, group: 'Word', label: 'Letter height' },
  stay: { value: 0.5, min: 0.1, max: 1.6, step: 0.02, group: 'Word', label: 'How long the word hangs on' },
});
const HH0 = 56,
  HX = 45,
  HS = 28;
const HEART = toPath(
  [
    [
      'MCCCCCC',
      [
        500, 960, 380, 850, 20, 610, 14, 318, 10, 150, 128, 42, 268, 44, 372, 46, 452, 108, 500, 208, 548, 104, 640, 38, 742, 42,
        884, 48, 994, 160, 986, 326, 974, 612, 622, 852, 500, 960,
      ],
    ],
  ],
  same,
);
class LoudLike extends Stage {
  static observedAttributes = ['pressed'];
  bleed = [140, 180, 150, 170];
  static css = `button{position:relative;z-index:1;display:flex;align-items:center;height:${HH0}px;padding:0 28px 0 92px;border-radius:99px;font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;line-height:28px}button:focus-visible{outline:3px solid ${INK};outline-offset:7px}.c{display:flex;height:28px;overflow:clip;overflow-clip-margin:0}.roll{display:grid;will-change:transform}.roll i{font-style:normal;height:28px}.x{display:flex;will-change:transform}`;
  html() {
    return `<button type="button" aria-pressed="false"><span class="x" aria-hidden="true"><span class="c"><span class="pre"></span><span class="roll"><i></i><i></i></span></span></span></button>`;
  }
  setup() {
    this.btn = this.$('button');
    this.xs = this.$('.x');
    this.pre = this.$('.pre');
    this.roll = this.$('.roll');
    this.n = +this.attr('count', 0) || 0;
    this.on = this.hasAttribute('pressed');
    this.z = this.spring(1, 460, 15);
    this.sq = this.spring(1, 420, 13);
    this.swell = this.spring(0, 480, 14);
    this.rl = this.spring(0, 420, 27);
    this.hop = this.spring(0, 520, 16);
    this.dot = this.spring(this.on ? 1 : 0, 110, 19);
    this.beat = 0;
    this.gone = 0;
    this.sag = null;
    this._num(this.n, this.n);
    this._aria();
    this.btn.addEventListener('click', () => {
      wake();
      this.toggle(!this.on);
      this.emit('input');
      this.emit('change');
    });
  }
  start0() {
    this.toggle(this.hasAttribute('pressed'));
  }
  get pressed() {
    return this.on;
  }
  set pressed(v) {
    this.toggle(!!v);
  }
  get count() {
    return this.n;
  }
  attributeChangedCallback(k, a, v) {
    if (this.cv) this.toggle(v !== null);
  }
  _aria() {
    this.btn.setAttribute('aria-pressed', this.on);
    this.btn.setAttribute('aria-label', `${this.attr('label', 'Like')}, ${this.n}`);
    this.internals?.setFormValue?.(this.on ? this.attr('value', 'on') : null);
  }
  _fmt(n) {
    return n.toLocaleString('en-US');
  }
  // only the digits that change roll
  _num(from, to) {
    const a = this._fmt(from),
      b = this._fmt(to);
    let i = 0;
    while (i < a.length - 1 && a.length === b.length && a[i] === b[i]) i++;
    this.pre.textContent = b.slice(0, i);
    const [x, y] = this.roll.children,
      up = to >= from;
    x.textContent = up ? a.slice(i) : b.slice(i);
    y.textContent = up ? b.slice(i) : a.slice(i);
    this.rl.x = up ? 0 : 1;
    this.rl.v = 0;
    this.rl.to = up ? 1 : 0;
    if (from === to || calm.matches) this.rl.x = this.rl.to;
  }
  toggle(v) {
    if (v === this.on) return;
    this.on = v;
    const old = this.n;
    this.n += v ? 1 : -1;
    this._aria();
    this._off();
    this.sag = null;
    this.beat = 0;
    if (v) {
      this.late = old;
      this.beat = 0.0001;
      this._thump(1);
    } else {
      this._num(old, this.n);
      this.dot.to = 0;
      this.z.to = 1;
      if (!calm.matches) {
        this.sq.x = 0.55;
        this.sq.v = 0;
        this.swell.v -= 190 * T.thump;
      }
      play('drop', 0.5, 0.72);
      const h = T.tall * 0.78 * T.word;
      this.sag = { t: 0, h, r: row(['shi', ['yu', 0.7], 'n'], h, -0.02) };
    }
    go(this);
  }
  _thump(n) {
    const two = n === 2,
      still = calm.matches;
    play('heart', two ? 1 : 0.8, two ? 1.12 : 0.96);
    if (!still) {
      this.z.x = two ? 1.2 : 0.62;
      this.z.v = (two ? 27 : 23) * T.thump;
      this.swell.v += (two ? 430 : 300) * T.thump;
      this.hop.v -= two ? 120 : 60;
    }
    this.mark('arcs', { x: HX, y: HH0 / 2, rx: two ? 34 : 28, ry: two ? 36 : 30, life: 0.36 });
    this.dot.to = 1;
    const h = T.tall * T.word,
      r = row(['do', 'ki', ['tu', 0.8]], h, -0.03),
      x0 = this.W / 2 + 8 - r.w / 2,
      base = -7,
      add = (i, delay) =>
        this.stand(r[i].g, x0 + r[i].x, base - i * 3, r[i].h, {
          delay,
          dur: 0.055,
          from: [-20, 48],
          size: [1.45, 1.6, 1.3][i],
          d: 15,
          kick: 0.72,
          tilt: [-0.07, 0, 0.08][i],
          is: { i },
        });
    if (!two) add(0, 0);
    else {
      add(1, 0);
      add(2, 0.09);
      this._num(this.late, this.n);
      this.gone = T.stay + 0.14;
      this.mark('ticks', {
        x: this.W - 26,
        y: 8,
        r: 20,
        len: 15,
        w: 0.8,
        set: [
          [-1.35, 0.85, 5],
          [-0.95, 1.2, 5.5],
          [-0.55, 0.9, 5],
        ],
      });
    }
  }
  _off() {
    for (const s of [...this.st]) this.throw(s, [-130, 20, 170][s.i], -390 - 40 * s.i, [-3, 1.4, 4][s.i], { life: 0.66 });
    this.st = [];
    this.gone = 0;
  }
  step(dt) {
    if (this.beat > 0 && (this.beat += dt) >= T.gap) {
      this.beat = 0;
      this._thump(2);
    }
    if (this.gone > 0 && (this.gone -= dt) <= 0) {
      if (!calm.matches) play('drop', 0.2, 1.4);
      this._off();
    }
    if (this.sag && (this.sag.t += dt) > 1.15) this.sag = null;
    this.roll.style.transform = `translateY(${(-28 * this.rl.x).toFixed(2)}px)`;
    this.xs.style.transform = Math.abs(this.hop.x) > 0.05 ? `translateY(${this.hop.x.toFixed(2)}px)` : '';
    return this.beat > 0 || this.gone > 0 || !!this.sag;
  }
  paint(g) {
    const W = this.W,
      s = this.swell.x,
      hump = (x) => Math.exp(-(((x - HX) / 33) ** 2)) * s;
    if (this.sag) this._wilt(g);
    const p = slab(0, 0, W, HH0, HH0 / 2, (x) => -hump(x), hump);
    box(g, p, 4.4);
    if (this.dot.x > 0.03) {
      g.save();
      g.clip(p);
      dots(g, 0, 0, W, HH0 + 20, (a, b) => this.dot.x * 1.1 * (b / HH0 - 0.46) * clamp((a - 84) / 36));
      g.restore();
    }
    edge(g, p);
    this.marks('arcs');
    const z = (HS / 1000) * Math.max(0.2, this.z.x),
      sy = this.sq.x,
      sx = 1 + (1 - sy) * 0.55;
    g.save();
    g.translate(HX, HH0 / 2 + 1 + (HS / 2) * (1 - sy));
    g.scale(z * sx, z * sy);
    g.translate(-500, -500);
    g.lineJoin = 'round';
    if (this.on && this.z.x > 1.08) {
      g.strokeStyle = PAPER;
      g.lineWidth = 12 / z;
      g.stroke(HEART);
    }
    g.lineWidth = 3.1 / z;
    g.strokeStyle = INK;
    g.fillStyle = this.on ? INK : PAPER;
    g.fill(HEART);
    g.stroke(HEART);
    g.restore();
    this.standing();
    this.loose();
    this.marks('ticks');
  }
  // the letters come up from behind the bar, lose heart one after another and slide back down
  _wilt(g) {
    const { t, h, r } = this.sag,
      x0 = this.W / 2 + 6 - r.w / 2,
      l = [];
    r.forEach((q, j) => {
      const up = calm.matches ? 1 : out(clamp((t - j * 0.03) / 0.1)),
        k = clamp((t - 0.34 - j * 0.1) / 0.46),
        d = inn(k);
      if (k >= 1) return;
      const still = calm.matches ? 0 : 1;
      put(l, q.g, x0 + q.x + d * 8 * still, -5 - q.h / 2 + (1 - up) * h + (out(k) * 7 + d * (h + 16)) * still, q.h, {
        r: (0.06 + out(k) * 0.5 * (0.6 + j * 0.25)) * still,
        sy: lerp(1, 0.72, out(k) * still),
        sx: lerp(1, 1.08, k * still),
      });
    });
    if (l.length) letters(g, l);
  }
}
define('loud-like', LoudLike);
})();

/* === dropdown === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=haL,haR,poO,ka,tuA,tuB,tuC,ta,n1,n2,re,puff snd=paka,don,switch,key,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-dropdown \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// \u30d1\u30ab\u30c3 is a lid coming open. The button is the lid: it is hinged at the left, flips up, and the list drops out from under it.
// It stays ajar while the list is open. Pick something and it falls shut with \u30d1\u30bf\u30f3 and a puff of dust.
knobs({
  tilt: { value: 5.5, min: 0, max: 14, step: 0.5, group: 'Motion', label: 'How far the lid stays open' },
  flip: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'Flip' },
  tall: { value: 62, min: 36, max: 90, step: 1, group: 'Word', label: 'Letter height' },
  stay: { value: 0.5, min: 0.1, max: 1.6, step: 0.02, group: 'Word', label: 'How long the word hangs on' },
});
const LH2 = 52,
  RW = 46,
  RAD = 14,
  HGX = 9;
class LoudDropdown extends Stage {
  static observedAttributes = ['value'];
  static css = `:host{width:236px;height:${LH2}px}button{position:relative;z-index:2;width:100%;height:100%;padding:0 44px 0 20px;text-align:left;transform-origin:${HGX}px ${LH2}px;border-radius:${RAD}px;white-space:nowrap;overflow:hidden}button:focus-visible{outline:3px solid ${INK};outline-offset:7px}button small{font:inherit;font-weight:500;color:#6d6862;margin-right:.5em}
ul{position:absolute;z-index:1;left:0;right:0;top:${LH2}px;margin:0;padding:4px 0 0;list-style:none;outline:none;visibility:hidden}li{height:${RW}px;line-height:${RW}px;padding:0 20px;cursor:pointer;font-weight:600}li.a{color:#fff}`;
  html() {
    this.opts = this.attr('options', 'Newest,Oldest,Price,Name')
      .split(',')
      .map((s) => s.trim());
    const l = this.safe('label', 'Sort by');
    this.bleed = [110, 205, 120, this.opts.length * RW + 70];
    return `<button type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="l"><small>${l}</small><span class="v"></span></button><ul id="l" role="listbox" tabindex="-1" aria-label="${l}">${this.opts.map((o, i) => `<li id="o${i}" role="option">${esc(o)}</li>`).join('')}</ul>`;
  }
  setup() {
    this.btn = this.$('button');
    this.ul = this.$('ul');
    this.li = [...this.root.querySelectorAll('li')];
    this.val = this.$('.v');
    this.i = Math.max(0, this.opts.indexOf(this.attr('value', this.opts[0])));
    this.act = this.i;
    this.open = false;
    this.lid = this.spring(0, 420, 15);
    this.drop = this.spring(0, 620, 30);
    this.dip = this.spring(0, 700, 18);
    this.tick = this.spring(1, 420, 15);
    this.gone = 0;
    this.slam = 0;
    this.pick = 0;
    this._aria();
    this.btn.addEventListener('click', () => {
      wake();
      this.open ? this.hide() : this.show();
    });
    this.btn.addEventListener('keydown', (e) => {
      if (!this.open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        wake();
        this.show();
      }
    });
    this.li.forEach((l, i) => {
      l.addEventListener('pointermove', () => this._act(i));
      l.addEventListener('click', () => {
        wake();
        this._choose(i);
      });
    });
    this.ul.addEventListener('keydown', (e) => {
      const n = this.opts.length,
        k = e.key,
        to = { ArrowDown: Math.min(n - 1, this.act + 1), ArrowUp: Math.max(0, this.act - 1), Home: 0, End: n - 1 }[k];
      if (to !== undefined) {
        e.preventDefault();
        this._act(to);
      } else if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        this._choose(this.act);
      } else if (k === 'Escape') {
        e.preventDefault();
        this.hide();
      } else if (k === 'Tab') this.hide(false);
      else if (k.length === 1) {
        const j = this.opts.findIndex((o, q) => q > this.act && o.toLowerCase().startsWith(k.toLowerCase())),
          f = j < 0 ? this.opts.findIndex((o) => o.toLowerCase().startsWith(k.toLowerCase())) : j;
        if (f >= 0) this._act(f);
      }
    });
    this.away = (e) => {
      if (this.open && !e.composedPath().includes(this)) this.hide(false);
    };
  }
  _in() {
    document.addEventListener('pointerdown', this.away, true);
  }
  _out() {
    document.removeEventListener('pointerdown', this.away, true);
  }
  start0() {
    this.value = this.attr('value', this.opts[0]);
  }
  get value() {
    return this.opts[this.i];
  }
  set value(v) {
    const i = this.opts.indexOf(v);
    if (i >= 0) {
      this.i = i;
      this._aria();
      go(this);
    }
  }
  attributeChangedCallback(k, a, v) {
    if (this.cv) this.value = v;
  }
  _aria() {
    this.val.textContent = this.opts[this.i];
    this.btn.setAttribute('aria-expanded', this.open);
    this.li.forEach((l, i) => {
      l.setAttribute('aria-selected', i === this.i);
      l.classList.toggle('a', this.open && i === this.act);
    });
    this.open ? this.ul.setAttribute('aria-activedescendant', 'o' + this.act) : this.ul.removeAttribute('aria-activedescendant');
    this.internals?.setFormValue?.(this.opts[this.i]);
  }
  _act(i) {
    if (!this.open || this.pick > 0 || i === this.act) return;
    this.act = i;
    play('key', 0.28, 0.9 + i * 0.06);
    this._aria();
    go(this);
  }
  // the top edge of the lid, wherever it has swung to
  _top(x) {
    const a = this.lid.x;
    return LH2 - LH2 * Math.cos(a) - (x - HGX) * Math.tan(a) + (LH2 - LH2 / Math.cos(a)) * 0.5;
  }
  show() {
    if (this.open) return;
    this.open = true;
    this.act = this.i;
    this._aria();
    this.style.zIndex = 10;
    this.ul.style.visibility = 'visible';
    this.ul.focus({ preventScroll: true });
    this._off();
    this.slam = 0;
    const a = (T.tilt * Math.PI) / 180,
      still = calm.matches;
    this.lid.k = 420;
    this.lid.d = 15;
    this.lid.to = a;
    if (still) this.lid.x = a;
    else this.lid.v = 6.4 * T.flip;
    this.drop.to = 1;
    this.drop.k = 620;
    this.drop.d = 27;
    if (still) this.drop.x = 1;
    else this.drop.v = 2.4;
    play('paka', 0.85, 1);
    const h = T.tall * T.word,
      r = row(['pa', 'ka', ['tu', 0.78]], h, -0.02),
      x0 = this.W / 2 - 12 - r.w / 2;
    r.forEach((q, i) =>
      this.stand(q.g, x0 + q.x, -5, q.h, {
        delay: 0.02 + i * 0.045,
        dur: 0.06,
        from: [-14, 52],
        size: 1.42,
        d: 17,
        kick: 0.72,
        tilt: -a - 0.04 + i * 0.05,
        bend: (x) => this._top(x),
        is: { i },
      }),
    );
    this.gone = T.stay + 0.14;
    this.mark('ticks', {
      x: this.W - 14,
      y: 0,
      r: 26,
      len: 17,
      w: 0.9,
      set: [
        [-1.3, 0.85, 5],
        [-0.9, 1.25, 5.5],
        [-0.5, 1, 5],
      ],
    });
    this.mark('ticks', {
      x: HGX,
      y: LH2,
      r: 15,
      len: 13,
      w: 0.75,
      set: [
        [2.75, 0.9, 5],
        [3.15, 1.2, 5.5],
        [3.55, 0.9, 5],
      ],
    });
    go(this);
  }
  // the tick stamps on the row you picked, and only then does the lid fall
  _choose(i) {
    if (this.pick > 0) return;
    const was = this.i;
    this.i = this.act = i;
    this._aria();
    if (i === was || calm.matches) this.hide();
    else {
      this.tick.x = 2.2;
      this.tick.v = 0;
      this.pick = 0.15;
      play('switch', 0.6, 1.25);
      go(this);
    }
    if (i !== was) {
      this.emit('input');
      this.emit('change');
    }
  }
  hide(back = true) {
    if (!this.open) return;
    this.open = false;
    this.pick = 0;
    this._aria();
    if (back) this.btn.focus({ preventScroll: true, focusVisible: false });
    this._off();
    this.drop.to = 0;
    this.drop.k = 1500;
    this.drop.d = 74;
    if (calm.matches) {
      this.drop.x = 0;
      this.lid.x = 0;
    }
    this.lid.to = 0;
    this.lid.k = 60;
    this.lid.d = 4;
    this.lid.v = Math.max(this.lid.v, 1.1);
    this.slam = 1;
    play('switch', 0.35, 0.8);
    go(this);
  }
  _hit() {
    this.slam = 0;
    this.lid.x = this.lid.v = 0;
    this.lid.k = 420;
    const still = calm.matches;
    if (!still) this.dip.v += 330 * T.flip;
    play('don', 0.6, 0.95);
    play('paka', 0.35, 0.72);
    for (const s of [-1, 1])
      for (let i = 0; i < 2; i++) this.puff(s < 0 ? 2 : this.W - 2, LH2 - 4 - i * 9, s * rnd(70, 130), -14 - i * 16, 30 - i * 8);
    const h = T.tall * 0.92 * T.word,
      r = row(['pa', 'ta', 'n'], h, -0.02),
      x0 = this.W / 2 - r.w / 2;
    r.forEach((q, i) =>
      this.stand(q.g, x0 + q.x, -4, q.h, {
        delay: i * 0.045,
        dur: 0.06,
        from: [0, -70],
        size: 1.28,
        d: 21,
        tilt: [-0.05, 0, 0.05][i],
        bend: () => this.dip.x,
        is: { i },
        land: () => {
          if (i) play('drop', 0.22, 0.9 + i * 0.1);
        },
      }),
    );
    this.gone = T.stay;
  }
  _off() {
    for (const s of [...this.st]) this.throw(s, [-90, 60, 230][s.i], -600 - 60 * s.i, [-2.5, 2, 4][s.i], { life: 0.42 });
    this.st = [];
    this.gone = 0;
  }
  step(dt) {
    if (this.pick > 0 && (this.pick -= dt) <= 0) this.hide();
    if (this.slam && (this.lid.x <= 0.004 || calm.matches) && this.drop.x < 0.1) this._hit();
    else if (this.slam && dt) this.lid.v -= 95 * dt;
    if (this.slam && this.lid.x < 0) {
      this.lid.x = 0;
      this.lid.v = 0;
    }
    if (this.gone > 0 && (this.gone -= dt) <= 0) {
      if (!calm.matches) play('drop', 0.2, 1.4);
      this._off();
    }
    if (!this.open && this.drop.x < 0.01 && this.ul.style.visibility === 'visible') {
      this.ul.style.visibility = 'hidden';
      this.style.zIndex = '';
    }
    const mh = this._mh();
    this.ul.style.clipPath = `inset(0 0 ${Math.max(0, this.opts.length * RW + 4 - mh + 3).toFixed(1)}px 0)`;
    this.btn.style.transform = `translateY(${this.dip.x.toFixed(2)}px) rotate(${(-this.lid.x).toFixed(4)}rad)`;
    return this.slam > 0 || this.gone > 0 || this.pick > 0;
  }
  _mh() {
    return Math.max(0, this.drop.x) * (this.opts.length * RW + 6);
  }
  paint(g) {
    const W = this.W,
      mh = this._mh(),
      a = this.lid.x,
      y = this.dip.x,
      lid = slab(0, 0, W, LH2, RAD),
      sw = (f) => {
        g.save();
        g.translate(HGX, LH2 + y);
        g.rotate(-a);
        g.translate(-HGX, -LH2);
        f();
        g.restore();
      };
    const menu =
      mh > 6
        ? (() => {
            const p = new Path2D(),
              r = Math.min(RAD, mh / 2);
            p.moveTo(0, LH2);
            p.lineTo(W, LH2);
            p.lineTo(W, LH2 + mh - r);
            p.arcTo(W, LH2 + mh, W - r, LH2 + mh, r);
            p.lineTo(r, LH2 + mh);
            p.arcTo(0, LH2 + mh, 0, LH2 + mh - r, r);
            p.closePath();
            return p;
          })()
        : null;
    if (menu) {
      box(g, menu, 4.4);
      g.save();
      g.clip(menu);
      const top = LH2 + 4;
      if (this.open || this.drop.x > 0.4) {
        const ay = top + this.act * RW;
        g.fillStyle = INK;
        if (this.open) g.fillRect(0, this.act ? ay : LH2, W, this.act ? RW : RW + 4);
      }
      g.strokeStyle = INK;
      g.lineWidth = 2;
      for (let i = 1; i < this.opts.length; i++) {
        g.beginPath();
        g.moveTo(0, top + i * RW);
        g.lineTo(W, top + i * RW);
        g.stroke();
      }
      const tz = this.tick.x,
        P = PIECE.re,
        s = (21 / P.h) * tz,
        on = this.open && this.act === this.i;
      g.save();
      g.translate(W - 27, top + (this.i + 0.5) * RW);
      g.scale(s, s);
      g.translate(-P.cx, -P.cy);
      g.fillStyle = on ? PAPER : INK;
      g.fill(P.p);
      g.restore();
      // the shade the lid throws on the list
      if (a > 0.01)
        dots(g, 0, LH2, W, LH2 + 15, (x, q) => clamp(a * 9) * (1 - (q - LH2) / 15) * (this.open && this.act === 0 ? 0 : 1));
      g.restore();
      edge(g, menu);
    }
    sw(() => {
      box(g, lid, 4.4 * (menu ? 0.8 : 1));
      edge(g, lid);
      const o = this.open ? -1 : 1,
        cx = W - 27,
        cy = LH2 / 2 + 1;
      g.fillStyle = INK;
      g.beginPath();
      g.moveTo(cx - 8, cy - 4.5 * o);
      g.lineTo(cx + 8, cy - 4.5 * o);
      g.lineTo(cx, cy + 6 * o);
      g.closePath();
      g.lineWidth = 2;
      g.strokeStyle = INK;
      g.fill();
      g.stroke();
    });
    if (menu) {
      g.beginPath();
      g.arc(HGX - 5, LH2 + y, 6, 0, TAU);
      g.fillStyle = PAPER;
      g.fill();
      g.lineWidth = 2.8;
      g.strokeStyle = INK;
      g.stroke();
    }
    this.marks('puff', 'ticks');
    this.standing();
    this.loose();
  }
}
define('loud-dropdown', LoudDropdown);
})();

/* === dial === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=do,da1,da2,dash,q,puff,chip snd=don,boom,drop,tick
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-dial \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// The scale round the knob is \u30c9\u30c9\u30c9\u30c9, from a mutter to a shout. Turn it up and each mark stamps itself in as you pass it; turn it down and they hop off again.
// All the way down is \u30b7\u30fc\u30f3. With the master attribute it is the volume of the whole page: Loud.vol, 0 to 1, read by every other Loud control.
knobs({
  tall: { value: 86, min: 50, max: 120, step: 2, group: 'Word', label: 'Loudest letter' },
  small: { value: 15, min: 8, max: 30, step: 1, group: 'Word', label: 'Quietest letter' },
  shudder: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Shudder' },
});
const DW = 330,
  DH = 232,
  KN = 55,
  CX = 154,
  CY = 130,
  A0 = -2.28,
  A1 = 1.5,
  NM = 9;
class LoudDial extends Stage {
  static css = `:host{width:${DW}px;height:${DH}px}.hit{position:absolute;inset:0 0 34px;z-index:2;touch-action:none;cursor:grab;border-radius:40px}.hit:active{cursor:grabbing}input{position:absolute;left:${CX - KN}px;top:${CY - KN}px;width:${KN * 2}px;height:${KN * 2}px;opacity:0;pointer-events:none}.ring{position:absolute;left:${CX - KN}px;top:${CY - KN}px;width:${KN * 2}px;height:${KN * 2}px;border-radius:50%;outline:3px solid ${INK};outline-offset:6px;opacity:0;pointer-events:none}input:focus-visible~.ring{opacity:1}.t{position:absolute;left:0;right:0;max-width:${CX * 2}px;bottom:0;text-align:center;-webkit-text-stroke:0}`;
  bleed = [150, 150, 210, 220];
  html() {
    return `<div class="hit"></div><input type="range" min="0" max="100" step="1" value="${clamp(+this.safe('value', 70), 0, 100)}" aria-label="${this.safe('label', 'Volume')}"><i class="ring"></i><span class="t" aria-hidden="true">${this.safe('label', 'Volume')}</span>`;
  }
  setup() {
    this.hit = this.$('.hit');
    this.input = this.$('input');
    this.k = this.spring(this.input.value / 100, 1300, 62);
    this.pop = this.spring(1, 620, 15);
    this.off = this.spring(4.6, 900, 34);
    this.hot = 0;
    this.hushK = this.input.value > 0 ? 0 : 1;
    this._lay();
    this.M.forEach((m, i) => {
      if (this._on(i)) this._mark(i, true);
    });
    this._tell();
    this._events();
  }
  // sizes grow along the arc, and each letter gets the room its size needs
  _lay() {
    const q = `${T.tall}/${T.small}`;
    if (q === this.laid) return;
    this.laid = q;
    const M = Array.from({ length: NM }, (_, i) => {
      const h = lerp(T.small, T.tall, (i / (NM - 1)) ** 1.6),
        r = KN + 15 + h * 0.52;
      return { h, r, s: (h * 0.84 + 5) / r };
    });
    let a = 0;
    M.forEach((m, i) => {
      if (i) a += (M[i - 1].s + m.s) / 2;
      m.a = a;
    });
    for (const m of M) {
      m.k = m.a / a;
      m.a = lerp(A0, A1, m.k);
      m.x = CX + Math.sin(m.a) * m.r;
      m.y = CY - Math.cos(m.a) * m.r;
    }
    this.M = M;
    this.st = [];
  }
  start0() {
    this.value = clamp(+this.attr('value', 70), 0, 100);
  }
  get value() {
    return Math.round(this.k.to * 100);
  }
  set value(v) {
    this._set(clamp(v / 100));
  }
  _tell() {
    if (this.hasAttribute('master')) Loud.vol = this.k.to;
    this.input.setAttribute('aria-valuetext', this.value ? `${this.value} percent` : 'Silent');
    this.internals?.setFormValue?.(this.value);
  }
  _set(k, user) {
    if (k === this.k.to) return;
    this.k.to = k;
    if (calm.matches) this.k.x = k;
    this.input.value = Math.round(k * 100);
    this._tell();
    if (user) this.emit('input');
    go(this);
  }
  _on(i) {
    return this.k.x > 0.012 && this.k.x >= this.M[i].k - 0.006;
  }
  _mark(i, quiet) {
    const m = this.M[i],
      f = i / (NM - 1),
      c = Math.sin(m.a),
      s = -Math.cos(m.a),
      still = calm.matches;
    this.stand('do', m.x, m.y + m.h / 2, m.h, {
      dur: 0.06,
      from: still ? [0, 0] : [-c * m.r * 0.6, -s * m.r * 0.6],
      kick: 0.6,
      size: still ? 1 : 1.45,
      tilt: lerp(-0.2, 0.1, f),
      after: (q, dt) => {
        q.y = Math.max(0, (q.y ?? 1) - dt * 4);
      },
      is: { i, ...(quiet ? { t: 1, down: true, y: 0 } : {}) },
      land: () => {
        play('don', lerp(0.16, 0.8, f), lerp(1.75, 0.8, f));
        this.pop.v += lerp(0.3, 2.2, f);
        if (i === NM - 1) {
          play('boom', 0.8, 1.05);
          if (!still) this.shake = 1;
          this.chips(m.x + 26, m.y + 30, 6, 0.9, 0.8);
          this.mark('ticks', {
            x: m.x,
            y: m.y,
            r: m.h * 0.62,
            set: [
              [-0.95, 0.9, 5],
              [-0.62, 1.2, 5.5],
              [-0.28, 1, 5],
              [0.06, 0.8, 4.5],
            ],
          });
          this.puff(CX - KN + 6, CY + KN - 6, -80, 10, 34);
          this.puff(CX + KN - 6, CY + KN - 6, 80, 10, 34);
        }
      },
    });
  }
  _events() {
    let id = null,
      last = 0,
      raw = 0;
    const ang = (e) => {
        const r = this.hit.getBoundingClientRect(),
          x = e.clientX - r.left - CX,
          y = e.clientY - r.top - CY;
        return [Math.atan2(x, -y), Math.hypot(x, y)];
      },
      val = (a) => clamp((a - A0) / (A1 - A0));
    this.hit.addEventListener('pointerdown', (e) => {
      if (e.button || id !== null) return;
      wake();
      const [a, d] = ang(e);
      if (d > KN + 110) return;
      id = e.pointerId;
      try {
        this.hit.setPointerCapture(id);
      } catch {}
      this.input.focus({ preventScroll: true, focusVisible: false });
      last = a;
      raw = this.k.to;
      this.off.to = 1.6;
      if (d > KN + 8) {
        raw = a > (A0 + A1) / 2 + Math.PI || a < A0 - 0.35 ? (Math.abs(a) > 2.6 ? (this.k.to > 0.5 ? 1 : 0) : val(a)) : val(a);
        this._set(raw, true);
      }
      go(this);
    });
    this.hit.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const [a, d] = ang(e);
      let w = a - last;
      if (w > Math.PI) w -= TAU;
      if (w < -Math.PI) w += TAU;
      last = a;
      if (d < 9) return;
      raw = clamp(raw + w / (A1 - A0), -0.12, 1.12);
      this._set(Math.round(clamp(raw) * 100) / 100, true);
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      this.off.to = 4.6;
      this.emit('change');
      go(this);
    };
    this.hit.addEventListener('pointerup', end);
    this.hit.addEventListener('pointercancel', end);
    this.hit.addEventListener(
      'wheel',
      (e) => {
        if (!this.matches(':focus-within')) return;
        e.preventDefault();
        wake();
        this._set(clamp(Math.round((this.k.to - Math.sign(e.deltaY) * 0.03) * 100) / 100), true);
      },
      { passive: false },
    );
    this.input.addEventListener('input', () => {
      wake();
      this._set(this.input.value / 100, true);
      this.emit('change');
    });
  }
  step(dt) {
    this._lay();
    const v = this.k.x,
      sp = Math.abs(this.k.v),
      has = new Set(this.st.map((s) => s.i));
    this.hot = Math.max(this.hot * Math.exp(-dt * 5), clamp(sp / 1.6));
    this.tremble = calm.matches ? 0 : this.hot * v * v * 1.5 * T.shudder;
    this.M.forEach((m, i) => {
      const on = this._on(i);
      if (on && !has.has(i)) this._mark(i);
      if (!on && has.has(i)) {
        const s = this.st.find((q) => q.i === i),
          c = Math.sin(m.a);
        this.throw(s, c * 150 + rnd(-30, 30), -230 - m.h * 2.4, rnd(-4, 4), { life: 0.45 + m.h / 200 });
        play('drop', lerp(0.12, 0.4, i / 8), lerp(1.6, 0.95, i / 8));
        this.pop.v -= 0.4;
      }
    });
    const q = this.k.to === 0 && v < 0.012;
    this.hushK = q ? Math.min(1, this.hushK + dt / 0.8) : 0;
    return this.hot > 0.01 || (q && this.hushK < 1);
  }
  paint(g) {
    const t = Loud.clock,
      j = this.tremble,
      off = this.off.x,
      z = this.pop.x,
      v = this.k.x,
      dx = 4.6 - off + Math.sin(t * 83) * j,
      dy = 4.6 - off + Math.cos(t * 71) * j,
      a = lerp(A0, A1, v);
    g.fillStyle = '#b8b2ab';
    for (const [i, m] of this.M.entries())
      if (!this.st.some((s) => s.i === i)) {
        const r = KN + 17;
        g.beginPath();
        g.arc(CX + Math.sin(m.a) * r, CY - Math.cos(m.a) * r, 2.3, 0, TAU);
        g.fill();
      }
    if (this.hushK) hush(g, CX - 62, 124, CY - KN - 42, 0.036, this.hushK);
    this.marks('puff');
    g.save();
    g.translate(CX + dx, CY + dy);
    g.scale(z, z);
    const c = new Path2D();
    c.arc(0, 0, KN, 0, TAU);
    box(g, c, off);
    g.save();
    g.clip(c);
    dots(g, -KN, -KN, KN, KN, (x, y) => clamp((y * 0.92 + x * 0.3) / KN - 0.18) * 1.25);
    g.restore();
    edge(g, c);
    g.rotate(a);
    const s = 33 / 860;
    g.translate(0, -KN + 10);
    g.rotate(Math.PI / 2);
    g.scale(s, s * 1.45);
    g.translate(0, -100);
    g.fillStyle = INK;
    g.fill(PIECE.bar.p);
    g.restore();
    this.standing([...this.st].sort((p, q) => p.i - q.i));
    this.loose();
    this.marks('ticks');
  }
}
define('loud-dial', LoudDial);
})();

/* === voice === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=po,poL,poR,poO,go1,go2,soL,soR,he,raA,raB,waL,waR,dash,tuA,tuB,tuC,e1,o1,puff,chip snd=switch,pop,don,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-voice \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// The word is as loud as you are. \u30dc\u30bd\u30dc\u30bd is mumbling, \u30da\u30e9\u30da\u30e9 is talking, \u30ef\u30fc\u30fc\u30c3! is shouting, and the long dash lasts as long as the shout does.
// Tap to start, tap to stop (start(), end()). It reads the microphone's loudness and nothing else: no recording, no words. voice.level = 0..1 feeds it from somewhere else.
knobs({
  ear: { value: 1, min: 0.6, max: 1.6, step: 0.02, group: 'Voice', label: 'Microphone sensitivity' },
  yell: { value: 0.72, min: 0.5, max: 0.95, step: 0.01, group: 'Voice', label: 'How loud counts as a shout' },
  mutter: { value: 0.36, min: 0.15, max: 0.5, step: 0.01, group: 'Voice', label: 'How quiet counts as a mumble' },
  tall: { value: 92, min: 60, max: 120, step: 2, group: 'Word', label: 'Shout size' },
});
const VW = 350,
  VH = 324,
  VR = 52,
  VX = VW / 2,
  VY = 226;
class LoudVoice extends Stage {
  static css = `:host{width:${VW}px;height:${VH}px}button{position:absolute;left:calc(50% - ${VR}px);top:${VY - VR}px;width:${VR * 2}px;height:${VR * 2}px;border-radius:50%;z-index:2}button:focus-visible{outline:3px solid ${INK};outline-offset:8px}.t{position:absolute;left:0;right:0;bottom:0;text-align:center;-webkit-text-stroke:0;min-height:1.2em}`;
  bleed = [120, 120, 120, 100];
  html() {
    return `<button type="button" aria-pressed="false" aria-label="${this.safe('label', 'Voice')}"></button><span class="t" role="status">Tap to talk</span>`;
  }
  setup() {
    this.btn = this.$('button');
    this.txt = this.$('.t');
    this.off = this.spring(4.6, 900, 34);
    this.pop = this.spring(1, 520, 14);
    this.dark = 0;
    this.on = false;
    this.lev = 0;
    this.slow = 0;
    this.said = [];
    this.n = 0;
    this.gap = 0;
    this.yell = null;
    this.over = 0;
    this.given = null;
    this.t = 0;
    this.reg = 0;
    this.btn.addEventListener('pointerdown', () => {
      wake();
      this.off.to = 1;
      go(this);
    });
    for (const k of ['pointerup', 'pointerleave', 'pointercancel'])
      this.btn.addEventListener(k, () => {
        this.off.to = this.on ? 1.6 : 4.6;
        go(this);
      });
    this.btn.addEventListener('click', () => {
      wake();
      this.on ? this.end() : this.start();
    });
    this.hid = () => {
      if (document.hidden) this.end();
    };
  }
  _in() {
    document.addEventListener('visibilitychange', this.hid);
  }
  get listening() {
    return this.on;
  }
  get loudness() {
    return this.lev;
  }
  get level() {
    return this.given;
  }
  set level(v) {
    this.given = v === null ? null : clamp(+v);
    go(this);
  }
  async start() {
    if (this.on) return;
    this.on = true;
    this.fake = false;
    this.t = 0;
    this.off.to = 1.6;
    this.pop.v -= 2;
    this.btn.setAttribute('aria-pressed', 'true');
    this.txt.textContent = 'Tap to stop';
    play('switch', 0.5, 1.1);
    this.emit('start');
    go(this);
    const run = (this.run = {});
    if (this.given !== null || this.hasAttribute('demo')) {
      this.fake = this.given === null;
      if (this.fake) this._say();
      return;
    }
    try {
      if (!navigator.mediaDevices) throw { name: 'NotSupportedError' }; // the page is not on https
      const s = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: true },
      });
      if (run !== this.run || !this.on) {
        s.getTracks().forEach((q) => q.stop());
        return;
      }
      wake();
      this.mic = s;
      this.src = window.LoudKit.ac.createMediaStreamSource(s);
      this.an = window.LoudKit.ac.createAnalyser();
      this.an.fftSize = 1024;
      this.buf = new Float32Array(1024);
      this.src.connect(this.an);
    } catch (e) {
      if (run !== this.run || !this.on) return;
      this.end();
      this.txt.textContent = e?.name === 'NotAllowedError' ? 'No permission to use the microphone' : 'No microphone here';
      this.emit('error', { name: e?.name || 'NotFoundError' });
    }
  }
  _say() {
    this.txt.textContent = 'Demo: this voice is made up';
  }
  end() {
    if (!this.on) return;
    this.on = false;
    this.run = null;
    this.mic?.getTracks().forEach((q) => q.stop());
    this.src?.disconnect();
    this.mic = this.src = this.an = null;
    this.off.to = 4.6;
    this.pop.v += 2.4;
    this.btn.setAttribute('aria-pressed', 'false');
    this.txt.textContent = 'Tap to talk';
    play('switch', 0.5, 0.9);
    this.emit('stop');
    go(this);
  }
  _out() {
    this.end();
    document.removeEventListener('visibilitychange', this.hid);
  }
  // loudness now, 0 to 1
  _hear() {
    if (!this.on) return 0;
    if (this.given !== null) return this.given;
    if (this.an) {
      this.an.getFloatTimeDomainData(this.buf);
      let e = 0;
      for (const v of this.buf) e += v * v;
      return clamp(((20 * Math.log10(Math.sqrt(e / 1024) + 1e-7) + 54) / 42) * T.ear);
    }
    if (!this.fake) return 0;
    const t = this.t % 8.6,
      w = (f, p = 0) => Math.max(0, Math.sin(t * f + p)) ** 0.6;
    return t < 0.5
      ? 0
      : t < 2.6
        ? 0.12 + 0.17 * w(15)
        : t < 3
          ? 0
          : t < 5.6
            ? 0.42 + 0.27 * w(17, 1) * (0.75 + 0.25 * Math.sin(t * 5))
            : t < 6
              ? 0
              : t < 7.5
                ? 0.9 + 0.08 * Math.sin(t * 9)
                : 0;
  }
  _letter(l) {
    const loud = l > (this.was ? T.mutter - 0.05 : T.mutter);
    if (loud !== this.was) this.n += this.n & 1;
    this.was = loud;
    const g = (loud ? ['pe', 'ra'] : ['bo', 'so'])[this.n & 1],
      k = loud ? clamp((l - T.mutter) / (T.yell - T.mutter)) : clamp(l / T.mutter),
      h = (loud ? lerp(38, 66, k) : lerp(16, 30, k)) * T.word,
      a = [-0.95, 0.3, -0.35, 0.95, -0.05, 0.62][this.n % 6] + rnd(-0.1, 0.1),
      v = loud ? lerp(190, 290, k) : 74,
      r = VR + 8 + h * 0.4;
    this.n++;
    this.said.push({
      g,
      h,
      x: VX + Math.sin(a) * r,
      y: VY - Math.cos(a) * r,
      vx: Math.sin(a) * v,
      vy: -Math.cos(a) * v,
      r: a * 0.22,
      t: 0,
      life: loud ? 0.72 : 1.05,
      d: loud ? 2.6 : 1.1,
    });
    if (loud) {
      this.pop.v += 0.9 * k + 0.4;
    }
    if (this.said.length > 14) this.said.shift();
    if (this.fake) play('pop', loud ? 0.2 + 0.2 * k : 0.08, (loud ? 1.1 : 0.8) + (this.n & 1 ? 0.16 : 0));
  }
  // \u30ef, then a dash for as long as the shout lasts, then \u30c3!
  _word(y) {
    const room = Math.min(VW + Math.min(this.bl, this.br) * 2 - 20, 470),
      h = Math.min(T.tall * T.word, 118),
      s = h / 1000,
      wa = GLYPH.wa.w * s,
      end = y.end ? (GLYPH.tu.w * 0.95 + GLYPH.e.w * 0.92) * s : 0,
      bar0 = 500 * s,
      most = Math.max(bar0, room - wa - (GLYPH.tu.w + GLYPH.e.w) * s),
      len = Math.min(bar0 + y.len, most);
    return { h, s, wa, len, w: wa + len + end, y: 96 };
  }
  step(dt, real) {
    const still = calm.matches;
    if (this.on) this.t += dt;
    const now = this._hear();
    this.lev += (now - this.lev) * (1 - Math.exp(-real * (now > this.lev ? 38 : 13)));
    this.slow += (now - this.slow) * (1 - Math.exp(-real * 5));
    this.dark = clamp(this.dark + ((this.on ? 1 : -1) * real) / 0.13);
    const l = this.lev;
    this.gap += dt;
    if (l > T.yell) this.over = Math.min(0.2, this.over + dt);
    else if (l < T.yell - 0.16) this.over = Math.max(0, this.over - dt * 1.6);
    if (!this.yell && this.over > 0.07) {
      this.yell = { t: 0, len: 0, end: 0 };
      if (!still) {
        this.shake = Math.max(this.shake, 0.7 * LV(0, 1.5));
        this.pop.v += 3;
        this.mark('ticks', {
          x: VX,
          y: VY,
          r: VR + 8,
          len: 26,
          set: [
            [-1.2, 0.8, 5],
            [-0.95, 1.1, 5.5],
            [-0.7, 0.9, 5],
            [0.7, 0.9, 5],
            [0.95, 1.1, 5.5],
            [1.2, 0.8, 5],
          ],
        });
      }
      if (this.fake) play('don', 0.6, 0.95);
      this.said = this.said.filter((q) => q.t > 0.4);
    }
    const y = this.yell;
    if (y) {
      y.t += dt;
      if (!y.end) {
        y.len += dt * (still ? 0 : 230);
        if ((this.over <= 0 && y.t > 0.16) || !this.on) {
          y.end = 0.001;
          if (this.fake) play('don', 0.7, 1.2);
          if (!still) this.shake = Math.max(this.shake, 0.5 * LV(0, 1.5));
        }
      } else if ((y.end += dt) > 0.5) {
        const w = this._word(y);
        let x = VX - w.w / 2;
        const top = w.y + w.h / 2;
        this.toss('wa', x + w.wa / 2, top, w.h, -230, -330, -3);
        x += w.wa;
        this.toss('bar', x + w.len / 2, w.y + w.h * 0.1, w.h, 0, -420, 1.4);
        x += w.len;
        this.toss('tu', x + GLYPH.tu.w * w.s * 0.5, top - 6, w.h * 0.95, 150, -350, 3);
        x += GLYPH.tu.w * w.s * 0.95;
        this.toss('e', x + GLYPH.e.w * w.s * 0.5, top, w.h, 270, -330, 4);
        this.yell = null;
        this.gap = 0;
        if (this.fake) play('drop', 0.4, 1);
      }
    } else if (l > 0.075 && this.over <= 0) {
      const hit = now > this.slow * 1.12 + 0.03;
      if ((hit && this.gap > 0.12) || this.gap > 0.26) {
        this.gap = 0;
        if (!still) this._letter(Math.max(l, now * 0.94));
      }
    }
    this.reg = y ? 3 : l > T.mutter ? 2 : l > 0.075 ? 1 : still && this.reg && this.gap < 0.4 ? this.reg : 0;
    for (const q of this.said) {
      q.t += dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const f = Math.exp(-dt * q.d);
      q.vx *= f;
      q.vy *= f;
    }
    this.said = this.said.filter((q) => q.t < q.life);
    this.tremble = 0;
    return this.on || !!y || this.said.length || this.lev > 0.004 || (this.dark > 0 && this.dark < 1);
  }
  paint(g) {
    const t = Loud.clock,
      still = calm.matches,
      l = this.lev,
      off = this.off.x,
      y = this.yell,
      j = still ? 0 : (y && !y.end ? 2.4 : 0) * LV(0, 1.5),
      z = this.pop.x * (1 + (still ? 0 : 0.07 * l)),
      dx = 4.6 - off + Math.sin(t * 83) * j,
      dy = 4.6 - off + Math.cos(t * 71) * j;
    if (l > 0.03)
      dots(g, VX - 150, VY - 150, VX + 150, VY + 150, (a, b) => {
        const r = Math.hypot(a - VX, b - VY);
        return r < VR ? 0 : clamp(1.15 * (1 - (r - VR) / (10 + 84 * l))) * clamp((VY + VR + 22 - b) / 26);
      });
    this.marks('puff');
    g.save();
    g.translate(VX + dx, VY + dy);
    g.scale(z, z);
    const c = new Path2D();
    c.arc(0, 0, VR, 0, TAU);
    box(g, c, off);
    g.save();
    g.clip(c);
    dots(g, -VR, -VR, VR, VR, (a, b) => clamp((b * 0.92 + a * 0.3) / VR - 0.22) * 1.25);
    if (this.dark > 0) {
      g.fillStyle = INK;
      g.beginPath();
      g.arc(0, 0, VR * 1.02 * out(this.dark), 0, TAU);
      g.fill();
    }
    g.restore();
    edge(g, c);
    // the microphone: the capsule fills up with how loud you are
    const ink = this.dark > 0.5 ? PAPER : INK;
    g.lineWidth = 4.6;
    g.lineCap = 'round';
    g.strokeStyle = ink;
    g.beginPath();
    g.arc(0, -5, 18.5, 0.12, Math.PI - 0.12);
    g.moveTo(0, 14);
    g.lineTo(0, 23);
    g.moveTo(-10, 24);
    g.lineTo(10, 24);
    g.stroke();
    const cap = new Path2D();
    cap.roundRect(-11, -33, 22, 38, 11);
    g.fillStyle = ink;
    g.fill(cap);
    if (this.dark > 0.5 && l > 0.02) {
      g.save();
      g.clip(cap);
      g.fillStyle = T.flat;
      g.fillRect(-12, 6 - 40 * l, 24, 42 * l);
      g.restore();
    }
    g.restore();
    const L = [];
    for (const q of this.said) {
      const k = q.t / q.life;
      const z2 = (k < 0.12 ? lerp(0.4, 1, k / 0.12) : 1) * (1 - inn(clamp((k - 0.62) / 0.38)));
      if (z2 > 0.05) put(L, q.g, q.x, q.y, q.h * z2, { r: q.r, y: clamp(1.4 - k * 2.2) });
    }
    if (y) {
      const w = this._word(y),
        up = still ? 1 : clamp(y.t / 0.07),
        b = still ? 0 : y.end ? 0 : 1.8 * LV(0, 1.6),
        q = (p) => (Math.sin(t * 71 + p * 3) + Math.sin(t * 113 + p)) * b * 0.6;
      let x = VX - w.w / 2;
      put(L, 'wa', x + w.wa / 2 + q(1), w.y + q(2), w.h * lerp(1.7, 1, out(up)));
      x += w.wa;
      PIECE.long = { p: toPath(ART.dash, bar(w.len / w.s)) };
      L.push({
        k: 'long',
        s: w.s,
        m: (o) => {
          o.translate(x + q(3), w.y - w.h * 0.02 + q(4));
          o.scale(w.s, w.s);
          o.translate(0, -100);
        },
      });
      const x2 = x + w.len;
      if (y.end) {
        const e = clamp(y.end / 0.06),
          f = clamp((y.end - 0.05) / 0.06);
        put(L, 'tu', x2 + GLYPH.tu.w * w.s * 0.45, w.y + 6, w.h * 0.95 * (still ? 1 : lerp(1.7, 1, out(e))));
        if (f > 0)
          put(L, 'e', x2 + (GLYPH.tu.w * 0.9 + GLYPH.e.w * 0.5) * w.s, w.y, w.h * (still ? 1 : lerp(1.7, 1, out(f))), {
            r: 0.05,
          });
      }
    } else if (still && this.reg) {
      const two = this.reg === 2,
        gs = two ? ['pe', 'ra', 'pe', 'ra'] : ['bo', 'so', 'bo', 'so'],
        h = (two ? 56 : 30) * T.word,
        r = row(gs, h, 0.06);
      r.forEach((c2) => put(L, c2.g, VX - r.w / 2 + c2.x, 110, h, { y: 0 }));
    }
    if (L.length) letters(g, L);
    this.loose();
    this.marks('ticks');
  }
}
define('loud-voice', LoudVoice);
})();

/* === chat === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=hi,go1,go2,yu,n1,n2,do,puff snd=whoosh,don,key,pop,switch
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-chat \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// Send and your line is thrown: \u30d3\u30e5\u30f3, up the panel, and it slams down into the thread. The agent's dots hop while it thinks,
// then its answer is stamped in one word at a time and every word knocks a small \u30c8 off the paper.
// chat.addEventListener('send', (e) => e.detail.value); chat.thinking = true; chat.say('Done.') or chat.push('Do'), chat.push('ne.'), chat.end()
knobs({
  high: { value: 150, min: 40, max: 230, step: 5, group: 'Motion', label: 'How high it is thrown' },
  rush: { value: 1, min: 0.6, max: 1.8, step: 0.05, group: 'Motion', label: 'Throw speed' },
  pace: { value: 0.115, min: 0.04, max: 0.3, step: 0.005, group: 'Motion', label: 'Gap between words' },
  tall: { value: 74, min: 40, max: 110, step: 2, group: 'Word', label: 'Throw word size' },
});
const CW = 360,
  CH = 410,
  FH = 52,
  FI = 13,
  LHT = 22,
  PX = 15,
  PY = 10,
  GAP = 12,
  CF = `600 16px ${FONT}`;
class LoudChat extends Stage {
  static css = `:host{width:${CW}px;height:${CH}px}.log{position:absolute;z-index:1;left:4px;right:4px;top:8px;bottom:${FH + FI + 10}px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;outline-offset:-4px}.log::-webkit-scrollbar{display:none}.log:focus-visible{outline:3px solid ${INK};border-radius:18px}ul{position:relative;margin:0;padding:0;list-style:none;min-height:100%}li{position:absolute;font:${CF};line-height:${LHT}px;padding:${PY}px ${PX}px;white-space:pre;color:transparent;-webkit-user-select:text;user-select:text}li::selection,li *::selection{background:#ffd90088}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.f{position:absolute;z-index:1;left:${FI}px;right:${FI}px;bottom:${FI}px;height:${FH}px;margin:0}input{position:absolute;inset:0;width:100%;height:100%;padding:0 58px 0 17px;font-size:17px;font-weight:600;border-radius:16px;caret-color:${INK};-webkit-user-select:text;user-select:text}input::placeholder{color:#7a746c;font-weight:500;opacity:1}input.m::placeholder{opacity:0}button{position:absolute;right:4px;top:4px;width:44px;height:44px;border-radius:13px}button:focus-visible{outline:3px solid ${INK};outline-offset:2px}`;
  bleed = [120, 150, 120, 170];
  html() {
    return `<div class="log" tabindex="-1"><ul role="log" aria-label="${this.safe('label', 'Conversation')}"></ul></div><span class="vh" role="status"></span><div class="f"><input type="text" placeholder="${this.safe('placeholder', 'Message')}" aria-label="${this.safe('placeholder', 'Message')}" enterkeyhint="send" autocomplete="off"><button type="button" aria-label="Send"></button></div>`;
  }
  setup() {
    this.box = this.$('.log');
    this.ul = this.$('ul');
    this.inp = this.$('input');
    this.btn = this.$('button');
    this.live = this.$('[role=status]');
    this.ms = [];
    this.lift = this.spring(0, 520, 34);
    this.sink = this.spring(0, 520, 18);
    this.f = this.spring(0, 620, 30);
    this.ready = this.spring(0, 700, 30);
    this.press = this.spring(0, 900, 30);
    this.rope = new Rope(0, 330, 44, 3000, 21, 1500);
    this.gone = [];
    this.q = [];
    this.wait = 0;
    this.open = false;
    this.inp.addEventListener('focus', () => {
      this.f.to = 1;
      go(this);
    });
    this.inp.addEventListener('blur', () => {
      this.f.to = 0;
      go(this);
    });
    this.inp.addEventListener('input', () => {
      this.ready.to = this.inp.value.trim() ? 1 : 0;
      go(this);
    });
    this.btn.addEventListener('pointerdown', () => {
      this.press.to = 1;
      go(this);
    });
    for (const k of ['pointerup', 'pointerleave', 'pointercancel'])
      this.btn.addEventListener(k, () => {
        this.press.to = 0;
        go(this);
      });
    // not a <form>: the browser drops one form nested in another, and the chat may sit in one
    const post = () => {
      wake();
      this.send();
      this.inp.focus({ preventScroll: true });
    };
    this.btn.addEventListener('click', post);
    this.inp.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      post();
    });
    this.box.addEventListener('scroll', () => go(this), { passive: true });
    this.kids((all) => {
      for (const p of all) this._add(p.dataset.from === 'me' ? 'me' : 'it', p.textContent.trim());
      go(this);
    });
  }
  sized() {
    this.rope.span(FI, this.W - FI);
    if (this.lw !== this.W && this.ms) {
      this.lw = this.W;
      for (const m of this.ms) this._wrap(m, true);
      this._stack();
    }
  }
  // wrap by hand, so the words on the canvas and the selectable text under them break in the same places
  _wrap(m, snap) {
    const g = this.g,
      max = Math.min(250, this.W * 0.68);
    g.save();
    g.font = CF;
    const sp = g.measureText(' ').width;
    let x = 0,
      line = 0,
      wide = 0;
    m.at = [];
    for (const w0 of m.words) {
      let w = w0;
      while (w) {
        let n = w.length,
          L = g.measureText(w).width;
        if (L > max) {
          while (n > 1 && g.measureText(w.slice(0, n)).width > max) n--;
          L = g.measureText(w.slice(0, n)).width;
        }
        if (x && x + L > max) {
          x = 0;
          line++;
        }
        m.at.push({ s: w.slice(0, n), x, w: L, line });
        wide = Math.max(wide, x + L);
        x += L + sp;
        w = w.slice(n);
      }
    }
    g.restore();
    const was = m.h;
    m.w = m.think ? 66 : wide + PX * 2;
    m.h = m.think ? LHT + PY * 2 : (line + 1) * LHT + PY * 2;
    m.bw.to = m.w;
    if (snap) m.bw.x = m.w;
    m.lines = m.at
      .reduce((a, q) => {
        (a[q.line] ||= []).push(q.s);
        return a;
      }, [])
      .map((l) => l.join(' '))
      .join('\n');
    return m.h - (was ?? m.h);
  }
  _stack() {
    const view = this.box.clientHeight,
      total = this.ms.reduce((a, m) => a + m.h + GAP, 12),
      top = Math.max(0, view - total);
    this.ul.style.height = Math.max(view, total) + 'px';
    let y = top + 8;
    for (const m of this.ms) {
      m.y = y;
      m.x = m.who === 'me' ? this.W - 16 - m.w : 16;
      y += m.h + GAP;
      Object.assign(m.li.style, { top: m.y + 'px', left: m.x - 4 + 'px', height: m.h + 'px', width: m.w + 'px' });
    }
  }
  _grow(dh) {
    const b = this.box,
      stick = b.scrollHeight - b.scrollTop - b.clientHeight < 60;
    this._stack();
    if (stick || this.force) {
      b.scrollTop = 1e6;
      if (!calm.matches) this.lift.x += dh;
    }
    this.force = false;
  }
  _add(who, text, o = {}) {
    const li = document.createElement('li'),
      m = {
        who,
        words: text ? text.split(/\s+/) : [],
        li,
        bw: new Spring(0, 620, 34),
        sq: new Spring(1, 520, 15),
        j: new Spring(0, 420, 16),
        t: 0,
        wt: 9,
        ...o,
      };
    this._wrap(m, true);
    this.ms.push(m);
    this.ul.append(li);
    this._write(m);
    if (o.think || o.fly !== undefined) this._grow(m.h + GAP);
    else if (this.W) this._stack();
    return m;
  }
  _write(m) {
    m.li.innerHTML = `<span class="vh">${m.who === 'me' ? 'You' : this.safe('name', 'Agent')}: </span>`;
    m.li.append(m.lines);
  }
  get value() {
    return this.inp.value;
  }
  set value(v) {
    this.inp.value = v;
    this.ready.to = v.trim() ? 1 : 0;
    go(this);
  }
  send() {
    const text = this.inp.value.trim();
    if (!text) {
      this.rope.kick(this.W / 2, 170, 50);
      play('key', 0.3, 0.7);
      go(this);
      return;
    }
    this.value = '';
    this.force = true;
    const m = this._add('me', text, calm.matches ? {} : { fly: 0 });
    if (calm.matches) {
      this.force = true;
      this._grow(0);
      play('don', 0.4, 1.1);
    } else {
      play('whoosh', 0.9, 1);
      this.sink.v += 170;
      this.rope.kick(FI + 60, 620, 60);
      this.press.v += 6;
      const h = T.tall * T.word,
        r = row(['bi', ['yu', 0.72], 'n'], h, -0.04),
        x0 = Math.max(8, Math.min(this.W * 0.36, this.W - 40 - m.w - r.w * 0.35) - r.w / 2),
        y0 = this.HH - FH - 20;
      m.word = r.map((c, i) => ({ g: c.g, h: c.h, x: x0 + c.x + i * 8, y: y0 - 18 - i * h * 0.4, t: -0.02 - i * 0.05, i }));
    }
    this.emit('send', { value: text });
    go(this);
    return m;
  }
  get thinking() {
    return !!this.cur?.think;
  }
  set thinking(v) {
    if (v && !this.cur) {
      this.cur = this._add('it', '', { think: true, pop: 0 });
      this.live.textContent = `${this.attr('name', 'Agent')} is thinking`;
    } else if (!v && this.cur?.think) {
      this._drop(this.cur);
      this.cur = null;
      this.live.textContent = '';
    }
    go(this);
  }
  _drop(m) {
    this.ms = this.ms.filter((q) => q !== m);
    m.li.remove();
    this._stack();
  }
  push(text) {
    if (!this.cur) this.cur = this._add('it', '', { think: true, pop: 0 });
    const c = this.cur;
    c.tail = (c.tail || '') + text;
    const parts = c.tail.split(/\s+/);
    c.tail = parts.pop();
    this.q.push(...parts.filter(Boolean));
    this.open = true;
    go(this);
  }
  end() {
    if (this.cur?.tail) {
      this.q.push(this.cur.tail);
      this.cur.tail = '';
    }
    this.open = false;
    go(this);
  }
  say(text) {
    this.push(text);
    this.end();
    return new Promise((ok) => {
      this.done = ok;
    });
  }
  _next() {
    const m = this.cur,
      w = this.q.shift(),
      first = m.think;
    m.think = false;
    m.words.push(w);
    const dh = this._wrap(m, calm.matches);
    if (dh) this._grow(dh);
    else this._stack();
    m.wt = 0;
    this.wait = T.pace * (/[.!?]$/.test(w) ? 3.2 : /[,:;]$/.test(w) ? 2 : 1) + Math.min(0.08, w.length * 0.006);
    play('key', 0.42, rnd(0.86, 1.1));
    if (first) {
      m.sq.v += 3;
      play('pop', 0.35, 1.1);
    }
    this.n = (this.n || 0) + 1;
    if (!calm.matches) {
      m.j.v += 40;
      const a = m.at.at(-1),
        y = this._y(m) + PY + a.line * LHT;
      if (y > 0)
        this.toss('to', m.x + PX + a.x + a.w * 0.5, y + 8, rnd(19, 27) * T.word, rnd(-90, 150), rnd(-330, -240), rnd(-5, 5), {
          life: 0.46,
          pop: true,
        });
    }
    if (!this.q.length && !this.open) {
      this._write(m);
      this.live.textContent = '';
      this.cur = null;
      this.done?.();
      this.emit('said', { value: m.words.join(' ') });
    }
  }
  _y(m) {
    return m.y + 8 - this.box.scrollTop + this.lift.x + m.j.x;
  }
  step(dt) {
    let busy = this.rope.step(dt);
    this.wait -= dt;
    const flying = this.ms.some((m) => m.fly !== undefined);
    this.inp.classList.toggle('m', flying);
    if (this.cur && this.q.length && this.wait <= 0 && !flying) this._next();
    if (this.cur) busy = !calm.matches || this.q.length > 0 || busy;
    for (const m of this.ms) {
      m.t += dt;
      m.wt += dt;
      if (m.pop !== undefined) m.pop = Math.min(1, m.pop + dt / 0.1);
      for (const s of [m.bw, m.sq, m.j]) {
        s.step(dt);
        if (!s.still) busy = true;
      }
      if (m.wt < 0.12) busy = true;
      if (m.fly !== undefined) {
        busy = true;
        m.fly += dt * T.rush;
        for (const w of m.word || []) w.t += dt;
        if (m.fly > 0.42) {
          m.fly = undefined;
          m.sq.x = 0.62;
          m.sq.v = 0;
          play('don', 0.62, 1.05);
          this.sink.v += 200;
          this.rope.kick(this.W - 60, 420, 60);
          this.mark('ticks', {
            x: m.x + m.w / 2,
            y: this._y(m) + m.h / 2,
            r: m.w * 0.42 + 14,
            len: 16,
            set: [
              [-2.75, 0.8, 4.5],
              [-2.5, 1.1, 5],
              [-0.62, 1.1, 5],
              [-0.36, 0.8, 4.5],
            ],
          });
          this.puff(m.x + 4, this._y(m) + m.h, -70, -8, 30);
          this.puff(m.x + m.w - 4, this._y(m) + m.h, 50, -8, 24);
          const i = this.ms.indexOf(m);
          for (let k = 0; k < i; k++) this.ms[k].j.v -= 170 / (1 + (i - k) * 0.5);
          for (const w of m.word || []) this.toss(w.g, w.x, w.y + w.h / 2, w.h, -170 + w.i * 50, -250, -3 + w.i, { life: 0.6 });
          m.word = null;
        }
      }
    }
    return busy || this.lift.x > 0.1;
  }
  _bubble(g, m, x, y, w, h, o = {}) {
    const me = m.who === 'me',
      r = Math.min(17, h / 2),
      p = new Path2D(),
      tx = me ? x + w - 20 : x + 20,
      s = me ? 1 : -1;
    const c = slab(x, y, w, h, r);
    p.addPath(c);
    const tail = new Path2D(),
      [ex, ey] = o.tail || [tx + s * 13, y + h + 9],
      half = o.tail ? 13 : 7;
    const bx = o.tail ? x + w / 2 : tx;
    tail.moveTo(bx - half, y + h - 3);
    tail.lineTo(ex, ey);
    tail.lineTo(bx + half, y + h - 3);
    tail.closePath();
    const off = me ? 3.6 : 0;
    if (off) {
      g.save();
      g.translate(off, off);
      g.fillStyle = g.strokeStyle = T.flat;
      g.lineWidth = 2.8;
      g.fill(c);
      g.stroke(c);
      g.fill(tail);
      g.stroke(tail);
      g.restore();
    }
    g.lineWidth = 2.8;
    g.strokeStyle = INK;
    g.stroke(c);
    g.stroke(tail);
    g.fillStyle = PAPER;
    g.fill(c);
    g.fill(tail);
    g.lineWidth = 2.8;
    g.stroke(c);
    g.fillStyle = PAPER;
    g.beginPath();
    g.moveTo(bx - half + 1.6, y + h - 4);
    g.lineTo(lerp(bx - half, ex, 0.5) + 1.2, lerp(y + h, ey, 0.5) - 1);
    g.lineTo(lerp(bx + half, ex, 0.5) - 1.2, lerp(y + h, ey, 0.5) - 1);
    g.lineTo(bx + half - 1.6, y + h - 4);
    g.fill();
  }
  _text(g, m, x, y) {
    g.font = CF;
    g.textBaseline = 'middle';
    g.fillStyle = INK;
    const n = m.at.length;
    m.at.forEach((a, i) => {
      const k = i === n - 1 && !calm.matches ? out(clamp(m.wt / 0.09)) : 1,
        cx = x + PX + a.x,
        cy = y + PY + a.line * LHT + LHT / 2 + 0.5;
      if (k >= 1) {
        g.fillText(a.s, cx, cy);
        return;
      }
      const z = lerp(1.9, 1, k);
      g.save();
      g.translate(cx + a.w / 2, cy);
      g.scale(z, z);
      g.fillText(a.s, -a.w / 2, 0);
      g.restore();
    });
  }
  paint(g) {
    const W = this.W,
      H = this.HH,
      dy = this.sink.x * 0.35,
      t = Loud.clock;
    g.save();
    g.translate(0, dy);
    const p = slab(0, 0, W, H, 26);
    box(g, p, 4.8);
    g.save();
    g.clip(p);
    dots(g, 0, 0, W, H, (x, y) => 0.95 * clamp(1 - Math.min(Math.hypot(x, (H - y) * 0.7), Math.hypot(W - x, y * 0.7)) / 92));
    g.restore();
    const fT = H - FI - FH,
      fly = this.ms.filter((m) => m.fly !== undefined);
    g.save();
    g.beginPath();
    g.rect(1, 2, W - 2, fT - 6);
    g.clip();
    for (const m of this.ms) {
      if (m.fly !== undefined) continue;
      const y = this._y(m);
      if (y > fT + 60 || y + m.h < -30) continue;
      const pz = m.pop === undefined ? 1 : out(m.pop),
        z = m.sq.x,
        w = m.bw.x,
        ax = m.who === 'me' ? m.x + m.w - 20 : m.x + 20,
        ay = y + m.h;
      g.save();
      g.translate(ax, ay);
      g.scale((1 + (1 - z) * 0.35) * pz, z * pz);
      g.translate(-ax, -ay);
      this._bubble(g, m, m.who === 'me' ? m.x + m.w - w : m.x, y, w, m.h);
      if (m.think) {
        g.fillStyle = INK;
        for (let i = 0; i < 3; i++) {
          const q = calm.matches ? 0 : Math.max(0, Math.sin(t * 7.2 - i * 0.85)),
            s = calm.matches ? 1 : 1 + 0.35 * Math.max(0, 0.25 - q) * 2;
          g.beginPath();
          g.ellipse(m.x + 20 + i * 13.5, y + m.h / 2 + 3 - q * 10, 4.4 * s, 4.4 / s, 0, 0, TAU);
          g.fill();
        }
      } else this._text(g, m, m.x, y);
      g.restore();
    }
    g.restore();
    // the field you type in
    const q = slab(
        FI,
        fT,
        W - FI * 2,
        FH,
        16,
        (x) => this.rope.at(x) * 0.5,
        (x) => this.rope.at(x) * 0.2,
      ),
      fo = this.f.x;
    g.fillStyle = PAPER;
    g.fill(q);
    edge(g, q, lerp(2.6, 3.8, fo));
    const bx = W - FI - 26,
      by = fT + 26,
      rd = this.ready.x,
      pr = this.press.x;
    g.save();
    g.translate(bx, by);
    g.scale(1 - 0.1 * pr, 1 - 0.1 * pr);
    const b = slab(-19, -19, 38, 38, 12);
    g.globalAlpha = 1;
    if (rd > 0.02) {
      g.save();
      g.scale(lerp(0.6, 1, rd), lerp(0.6, 1, rd));
      g.fillStyle = INK;
      g.globalAlpha = clamp(rd * 1.6);
      g.fill(b);
      g.restore();
    }
    g.beginPath();
    g.moveTo(-10, 0.5);
    g.lineTo(11, -10);
    g.lineTo(3.5, 11);
    g.lineTo(-0.5, 3);
    g.closePath();
    g.moveTo(-0.5, 3);
    g.lineTo(11, -10);
    g.lineWidth = 2.4;
    g.lineJoin = 'round';
    g.strokeStyle = rd > 0.5 ? T.flat : '#8c867e';
    g.stroke();
    g.restore();
    edge(g, p);
    g.restore();
    this.marks('puff');
    const L = [];
    for (const m of fly) {
      const k = clamp(m.fly / 0.42),
        up = 0.58,
        y1 = this._y(m) - this.lift.x,
        ya = Math.max(-46, y1 - T.high),
        y0 = fT + 4,
        x1 = m.x,
        x0 = Math.min(FI + 4, x1);
      let x, y, sx, sy, r;
      if (k < up) {
        const e = out(k / up);
        y = lerp(y0, ya, e);
        x = lerp(x0, x1, e);
        sy = 1 + 0.32 * (1 - e);
        sx = 1 - 0.14 * (1 - e);
        r = -0.16 * Math.sin(e * Math.PI) - 0.05 * e;
      } else {
        const e = ((k - up) / (1 - up)) ** 2.2;
        y = lerp(ya, y1, e);
        x = x1;
        sy = 1 + 0.2 * e;
        sx = 1 - 0.08 * e;
        r = -0.05 * (1 - e);
      }
      const cx = x + m.w / 2,
        cy = y + m.h / 2;
      for (const w of m.word || []) if (w.t > 0) put(L, w.g, w.x, w.y, w.h * lerp(1.6, 1, out(clamp(w.t / 0.07))), { r: -0.16 });
      if (k < up) {
        g.fillStyle = INK;
        for (const [q2, l] of [
          [-0.34, 60],
          [0.02, 100],
          [0.36, 70],
        ]) {
          const a = cx + q2 * m.w,
            e = y + m.h + 10;
          lens(g, a, e, a + (x0 - x1) * 0.2, Math.min(e + l, y0 + 20), 2.6 * (1 - k));
        }
      }
      g.save();
      g.translate(cx, cy);
      g.rotate(r);
      g.scale(sx, sy);
      g.translate(-m.w / 2, -m.h / 2);
      const tl = k < up ? [m.w / 2 + (x0 + 40 - cx) * 0.7, m.h + Math.min(120, y0 + 10 - y - m.h) * (1 - k * 0.6)] : null;
      this._bubble(g, m, 0, 0, m.w, m.h, tl && tl[1] > m.h + 12 ? { tail: tl } : {});
      this._text(g, m, 0, 0);
      g.restore();
    }
    if (L.length) letters(g, L);
    this.loose();
    this.marks('ticks');
  }
}
define('loud-chat', LoudChat);
})();

/* === delete === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=q,haL,haR,go1,go2,ki,tuA,tuB,tuC,e1,o1,po,poL,poR,burst,chip,puff snd=snap,boom,don,key,poko,switch,drop
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-delete \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// Ask first: everything goes quiet. The yellow drains out, halftone closes in round the card and \u30b7\u30fc\u30f3 writes itself in the air.
// Keep is a sigh, \u30db\u30c3. Delete is \u30d0\u30ad\u30c3!, and the card really breaks: it is cut along jagged cracks and the pieces fall. Undo runs the fall backwards.
// Keep sits where the first Delete was, so a double tap lands on the safe one. Fires `delete`, `undo` and `keep`.
knobs({
  tall: { value: 118, min: 70, max: 150, step: 2, group: 'Word', label: 'Break word size' },
  smash: { value: 1, min: 0.3, max: 1.8, step: 0.05, group: 'Motion', label: 'How hard it breaks' },
  stay: { value: 0.55, min: 0.1, max: 1.6, step: 0.05, group: 'Motion', label: 'How long the word stays' },
  hushed: { value: 1, min: 0, max: 1.5, step: 0.05, group: 'Look', label: 'How deep the quiet is' },
});
const DW2 = 360,
  DHH = 92,
  BW = 78,
  BHH = 46,
  BY = (DHH - BHH) / 2,
  FALL = 0.95;
class LoudDelete extends Stage {
  static observedAttributes = ['name', 'detail'];
  static css = `:host{width:${DW2}px;height:${DHH}px}p{position:absolute;margin:0;color:transparent;white-space:nowrap;font-size:17px}p.b{font-size:14px;font-weight:500}button{position:absolute;z-index:1;top:${BY}px;width:${BW}px;height:${BHH}px;border-radius:13px;color:transparent}button:focus-visible{outline:3px solid ${INK};outline-offset:4px}button[hidden]{display:none}.del,.keep,.undo{right:16px}.yes{right:${16 + BW + 10}px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [300, 365, 300, 360];
  html() {
    return `<div role="group" aria-label="${this.safe('name', 'File')}"><p class="a" style="left:88px;top:24px">${this.safe('name', 'File')}</p><p class="b" style="left:88px;top:48px">${this.safe('detail', '')}</p><button type="button" class="del">Delete</button><button type="button" class="yes" hidden>Delete</button><button type="button" class="keep" hidden>Keep</button><button type="button" class="undo" hidden>Undo</button></div><span class="vh" role="status"></span>`;
  }
  setup() {
    this.bs = Object.fromEntries(['del', 'yes', 'keep', 'undo'].map((k) => [k, this.$('.' + k)]));
    this.say = this.$('[role=status]');
    this.off = this.spring(4.8, 700, 32);
    this.ask = this.spring(0, 420, 32);
    this.dip = this.spring(0, 620, 17);
    this.pop = this.spring(1, 480, 14);
    this.mode = 'rest';
    this.q = 0;
    this.pt = -1;
    this.back = 0;
    this.leave = 0;
    this.down = null;
    this.crack = 0;
    for (const [k, b] of Object.entries(this.bs)) {
      b.addEventListener('pointerdown', () => {
        wake();
        this.down = k;
        go(this);
      });
      for (const e of ['pointerup', 'pointerleave', 'pointercancel'])
        b.addEventListener(e, () => {
          this.down = null;
          go(this);
        });
      b.addEventListener('click', () => {
        wake();
        this['_' + k]();
        go(this);
      });
    }
    this.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.mode === 'ask') {
        e.preventDefault();
        this._keep();
      }
    });
  }
  attributeChangedCallback(k, _, v) {
    if (!this.bs) return;
    this.$(k === 'name' ? '.a' : '.b').textContent = v ?? '';
    if (k === 'name') this.$('[role=group]').setAttribute('aria-label', v ?? 'File');
    go(this);
  }
  _show(mode, focus) {
    this.mode = mode;
    const on = { rest: ['del'], ask: ['yes', 'keep'], gone: ['undo'] }[mode],
      had = this.root.activeElement;
    for (const k in this.bs) this.bs[k].hidden = !on.includes(k);
    if (had && focus) this.bs[focus].focus({ preventScroll: true, focusVisible: had.matches?.(':focus-visible') });
  }
  _del() {
    const key = this.bs.del.matches(':focus-visible');
    this._show('ask');
    this.bs.keep.focus({ preventScroll: true, focusVisible: key });
    this.say.textContent = `Delete ${this.attr('name', 'this')}, ${this.attr('detail', '')}?`;
    this.ask.to = 1;
    this.off.to = 0;
    this.q = 0;
    play('key', 0.35, 0.7);
  }
  _keep() {
    this._show('rest', 'del');
    this.say.textContent = 'Kept';
    this.ask.to = 0;
    this.off.to = 4.8;
    this.pop.v += calm.matches ? 0 : 1.6;
    play('poko', 0.4, 0.82);
    this.emit('keep');
    go(this);
    const h = 50 * T.word,
      r = row(['ho', ['tu', 0.8]], h, 0.02);
    this.sigh = r.map((c, i) => ({
      g: c.g,
      h: c.h,
      x: this.W / 2 + c.x - r.w / 2,
      y: -26 - (h - c.h) / 2 + (h - c.h),
      t: -i * 0.09,
    }));
    this.puff(this.W / 2 + r.w / 2 + 14, -18, 46, -10, 24);
  }
  _yes() {
    this._show('gone', 'undo');
    this.say.textContent = `${this.attr('name', 'File')} deleted`;
    this.ask.to = 0;
    this.emit('delete');
    const h0 = T.tall * T.word,
      gs = ['ba', 'ki', ['tu', 0.86], 'e'],
      room = this.W + this.bl + this.br - 20;
    let h = h0,
      r = row(gs, h, -0.05);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.05);
    }
    this._cut();
    this.pt = -1;
    this.crack = calm.matches ? 0 : 0.001;
    if (calm.matches) {
      this.pt = FALL;
      play('snap', 1);
      play('boom', 0.5, 1.1);
    }
    r.forEach((c, i) =>
      this.stand(c.g, this.W / 2 + c.x - r.w / 2, DHH / 2 + h * 0.3, c.h, {
        delay: 0.02 + i * 0.055,
        dur: 0.06,
        from: calm.matches ? [0, 0] : [0, -240],
        size: calm.matches ? 1 : 1.35,
        tilt: [-0.07, 0.02, 0.04, 0.09][i],
        is: { i },
        land: () => {
          if (i === 0) {
            play('don', 0.7, 0.9);
            this.dip.v += 260;
            this.crack = 1;
          }
          if (i === 1 && !calm.matches) {
            this.pt = 0;
            play('snap', 1.2);
            play('boom', 0.9, 1.1);
            this.burst(this.W / 2 + 26, DHH / 2, (this.W + 210) / 1000, 0.085);
            this.chips(this.W * 0.4, DHH / 2, 6, 1.1, 0.8);
            this.chips(this.W * 0.62, DHH / 2, 6, 1.1, 0.8);
          }
          if (i > 1) play('don', 0.45, 1.05 + 0.1 * i);
          if (i === 3) this.leave = T.stay;
        },
      }),
    );
  }
  _undo() {
    this._show('rest', 'del');
    this.say.textContent = `${this.attr('name', 'File')} is back`;
    this.off.to = 4.8;
    this.emit('undo');
    this._fling();
    if (calm.matches) {
      this.pt = -1;
      play('switch', 0.5, 1);
      return;
    }
    this._cut(0, this.lines);
    this.back = 1;
    play('drop', 0.35, 0.7);
  }
  _fling() {
    this.leave = 0;
    for (const s of [...this.st]) this.throw(s, [-240, -70, 90, 250][s.i], -520, [-4, -1.5, 2, 5][s.i], { life: 0.85 });
  }
  // five zigzag columns, the middle three split again: eight pieces, each cut out of a picture of the card
  _cut(a = 1, cut = null) {
    const W = this.W,
      H = DHH,
      d = this.d,
      old = this.bits,
      ys = [0, 0.2, 0.42, 0.6, 0.8, 1],
      xs = [0.2, 0.4, 0.59, 0.8],
      fresh = () => [
        ys.map((y) => [-9, y * H]),
        ...xs.map((x, i) => ys.map((y, j) => [W * x + (j & 1 ? 1 : -1) * rnd(5, 13) + (y - 0.5) * (i & 1 ? 26 : -22), y * H])),
        ys.map((y) => [W + 9, y * H]),
      ];
    cut = this.lines = cut || fresh();
    for (const c of cut) {
      c[0][1] = -9;
      c[5][1] = H + 9;
    }
    const src = document.createElement('canvas');
    src.width = (W + 20) * d;
    src.height = (H + 20) * d;
    const s = src.getContext('2d');
    s.setTransform(d, 0, 0, d, 10 * d, 10 * d);
    this._card(s, a, 0);
    this.bits = [];
    for (let i = 0; i < 5; i++) {
      const L = cut[i],
        R = cut[i + 1],
        parts =
          i > 0 && i < 4
            ? (() => {
                const j = i === 2 ? 3 : 2,
                  mid = [(L[j][0] + R[j][0]) / 2, L[j][1] + (i === 2 ? 11 : -11)];
                return [
                  [...L.slice(0, j + 1), mid, ...R.slice(0, j + 1).reverse()],
                  [mid, L[j], ...L.slice(j + 1), ...R.slice(j).reverse()],
                ];
              })()
            : [[...L, ...R.slice().reverse()]];
      parts.forEach((p, n) => {
        const x0 = Math.min(...p.map((q) => q[0])) - 3,
          y0 = Math.min(...p.map((q) => q[1])) - 3,
          w = Math.max(...p.map((q) => q[0])) - x0 + 3,
          h = Math.max(...p.map((q) => q[1])) - y0 + 3,
          c = document.createElement('canvas');
        c.width = w * d;
        c.height = h * d;
        const g = c.getContext('2d');
        g.setTransform(d, 0, 0, d, -x0 * d, -y0 * d);
        const path = new Path2D();
        p.forEach(([x, y]) => path.lineTo(x, y));
        path.closePath();
        g.save();
        g.clip(path);
        g.drawImage(src, -10, -10, W + 20, H + 20);
        g.restore();
        g.globalCompositeOperation = 'source-atop';
        g.lineWidth = 6;
        g.lineJoin = 'round';
        g.strokeStyle = INK;
        g.stroke(path);
        const y2 = document.createElement('canvas');
        y2.width = c.width;
        y2.height = c.height;
        const f = y2.getContext('2d');
        f.drawImage(c, 0, 0);
        f.globalCompositeOperation = 'source-in';
        f.fillStyle = T.flat;
        f.fillRect(0, 0, c.width, c.height);
        const cx = x0 + w / 2,
          cy = y0 + h / 2,
          u = (cx - W / 2) / (W / 2);
        this.bits.push({
          c,
          y: y2,
          w,
          h,
          cx,
          cy,
          vx: u * 330 * T.smash + rnd(-40, 40),
          vy: (n || parts.length === 1 ? -170 : -400) * T.smash - rnd(0, 110),
          r: u * 3.4 + rnd(-1.6, 1.6),
        });
      });
    }
    if (a === 0 && old)
      this.bits.forEach((b, i) => {
        const { vx, vy, r } = old[i];
        Object.assign(b, { vx, vy, r });
      });
  }
  step(dt, real) {
    let busy = false;
    if (this.mode === 'ask') {
      if (this.ask.x > 0.5) this.q = Math.min(1, this.q + dt / 0.85);
      busy = this.q < 1;
    } else if (this.q > 0) {
      this.q = Math.max(0, this.q - real / 0.12);
      busy = true;
    }
    if (this.pt >= 0 && !this.back && this.pt < FALL) {
      this.pt += dt;
      busy = true;
    }
    if (this.back) {
      this.back = Math.max(0, this.back - dt / 0.42);
      this.pt = FALL * this.back ** 1.35;
      busy = true;
      if (!this.back) {
        this.pt = -1;
        this.crack = 0;
        this.pop.v += 2.4;
        this.dip.v += 120;
        play('switch', 0.6, 0.95);
        this.mark('ticks', {
          x: 10,
          y: 6,
          r: 10,
          len: 15,
          set: [
            [-2.9, 0.8, 4.5],
            [-2.4, 1.1, 5],
            [-1.9, 0.8, 4.5],
          ],
        });
        this.mark('ticks', {
          x: this.W - 10,
          y: 6,
          r: 10,
          len: 15,
          set: [
            [-1.24, 0.8, 4.5],
            [-0.75, 1.1, 5],
            [-0.25, 0.8, 4.5],
          ],
        });
      }
    }
    if (this.leave > 0) {
      busy = true;
      if ((this.leave -= dt) <= 0) this._fling();
    }
    if (this.sigh) {
      busy = true;
      for (const s of this.sigh) s.t += dt;
      if (this.sigh.at(-1).t > 0.95) this.sigh = null;
    }
    return busy;
  }
  _btn(g, k, x, label, dark, a = 1) {
    if (a < 0.02) return;
    const p = slab(0, 0, BW, BHH, 13),
      dn = this.down === k ? 2 : 0;
    g.save();
    g.globalAlpha *= a;
    g.translate(x, BY + dn);
    g.fillStyle = dark ? INK : PAPER;
    g.fill(p);
    edge(g, p, 2.6);
    g.fillStyle = dark ? PAPER : INK;
    g.font = `700 16px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, BW / 2, BHH / 2 + 1);
    g.restore();
  }
  _card(g, a, off) {
    const W = this.W,
      H = DHH,
      p = slab(0, 0, W, H, 22),
      n = this.attr('name', 'File'),
      x = lerp(88, 22, a),
      end = W - 16 - BW;
    box(g, p, off);
    g.save();
    g.clip(p);
    dots(g, 0, 0, W, H + 4, (u, v) => 0.95 * clamp((u / W + (v / H) * 0.5 - 1.05) * 2.4));
    g.restore();
    edge(g, p);
    if (a < 0.98) {
      g.save();
      g.globalAlpha = 1 - a;
      g.translate(22, 24);
      g.scale(1 - 0.3 * a, 1 - 0.3 * a);
      const f = slab(0, 0, 50, 44, 9);
      g.fillStyle = PAPER;
      g.fill(f);
      g.save();
      g.clip(f);
      g.fillStyle = INK;
      g.beginPath();
      g.moveTo(-2, 46);
      g.lineTo(16, 22);
      g.lineTo(26, 34);
      g.lineTo(35, 25);
      g.lineTo(54, 46);
      g.fill();
      g.fillStyle = T.flat;
      g.beginPath();
      g.arc(36, 13, 5, 0, TAU);
      g.fill();
      g.restore();
      edge(g, f, 2.6);
      g.restore();
    }
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillStyle = INK;
    g.font = `700 17px ${FONT}`;
    g.fillText(n, x, 42);
    g.font = `500 14px ${FONT}`;
    g.fillStyle = '#6d6862';
    const s = this.attr('detail', '');
    if (a < 0.5) {
      g.globalAlpha = 1 - a * 2;
      g.fillText(s, x, 63);
    } else {
      g.globalAlpha = a * 2 - 1;
      g.fillStyle = INK;
      g.fillText(`Delete ${s}?`, x, 63);
    }
    g.globalAlpha = 1;
    if (a > 0.02) {
      this._btn(g, 'yes', lerp(end, end - BW - 10, a), 'Delete', true, 1);
    }
    this._btn(g, a > 0.5 ? 'keep' : 'del', end, a > 0.5 ? 'Keep' : 'Delete', false);
  }
  paint(g) {
    const W = this.W,
      H = DHH,
      a = clamp(this.ask.x),
      z = this.pop.x;
    const deep = a * T.hushed * (this.mode === 'ask' ? 1 : this.q);
    if (deep > 0.02)
      dots(g, -84, -92, W + 84, H + 84, (x, y) => {
        const dx = Math.max(-x, x - W, 0),
          dy = Math.max(-y, y - H, 0),
          r = Math.hypot(dx, dy);
        return deep * 0.85 * clamp(1 - r / (18 + 62 * this.q));
      });
    if (this.q > 0.01) hush(g, W / 2 - 96, 192, -44, 0.062, this.q);
    this.marks('puff');
    if (this.pt >= 0) {
      const k = clamp((this.pt - FALL * 0.45) / (FALL * 0.3)) * (this.back ? this.back : 1);
      if (k > 0.02) {
        g.save();
        g.globalAlpha = k;
        const p = slab(1, 1, W - 2, H - 2, 22);
        g.setLineDash([9, 8]);
        g.lineWidth = 2.4;
        g.strokeStyle = '#a49d95';
        g.stroke(p);
        g.setLineDash([]);
        g.font = `600 16px ${FONT}`;
        g.textBaseline = 'middle';
        g.fillStyle = '#6d6862';
        g.fillText('Deleted', 24, H / 2 + 1);
        if (this.mode === 'gone') this._btn(g, 'undo', W - 16 - BW, 'Undo', false);
        g.restore();
      }
    }
    if (this.pt < 0) {
      g.save();
      g.translate(W / 2, H / 2 + this.dip.x * 0.6);
      g.scale(z, z);
      g.translate(-W / 2 + 4.8 - this.off.x, -H / 2 + 4.8 - this.off.x);
      if (this.crack === 1 && this.bits) {
        this._bits(g, 0.012);
      } else this._card(g, this.mode === 'gone' ? 1 : a, this.off.x);
      g.restore();
    } else if (this.pt < FALL) this._bits(g, this.pt);
    this.standing();
    if (this.sigh) {
      const L = [];
      for (const s of this.sigh)
        if (s.t > 0) {
          const k = s.t / 0.95,
            up = calm.matches ? 0 : out(clamp(k)) * 24;
          put(
            L,
            s.g,
            s.x,
            s.y - up,
            s.h * (calm.matches ? 1 : out(clamp(s.t / 0.12)) * (1 - inn(clamp((k - 0.62) / 0.38)))) || 0.1,
            { y: 0 },
          );
        }
      if (L.length)
        letters(
          g,
          L.filter((l) => l.s > 0.004),
        );
    }
    this.loose();
    this.marks('ticks');
  }
  _bits(g, t) {
    for (const pass of [0, 1])
      for (const b of this.bits) {
        const y = b.cy + b.vy * t + 1150 * t * t,
          z = clamp((this.ch - this.bt - this.oy - y) / (Math.hypot(b.w, b.h) * 0.5 + 90)); // gone before the canvas ends
        if (z < 0.02) continue;
        g.save();
        g.translate(b.cx + b.vx * t, y);
        g.rotate(b.r * t);
        g.scale(z, z);
        if (!pass) g.translate(3.4, 3.4);
        g.drawImage(pass ? b.c : b.y, -b.w / 2, -b.h / 2, b.w, b.h);
        g.restore();
      }
  }
}
define('loud-delete', LoudDelete);
})();

/* === drop === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=po,poL,poR,poO,do,da1,da2,sa,tuA,tuB,tuC,su,go1,go2,shA,shB,shC,dash,n1,n2,burst,chip,puff snd=thud,boom,poko,drop,pop,key
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-drop \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// A file weighs what it weighs. A small one lands with \u30dd\u30c8\u30c3, a photo with \u30c9\u30b5\u30c3, and a film comes down with \u30ba\u30b7\u30fc\u30f3, sags the tray and shakes the page.
// Drop real files, tap to browse, or call tray.take({ name, size }, clientX, clientY). Fires `add` and `remove`. It only reads the name and the size.
knobs({
  sag: { value: 30, min: 0, max: 50, step: 1, group: 'Motion', label: 'How far the tray sags' },
  fall: { value: 1, min: 0.5, max: 2, step: 0.05, group: 'Motion', label: 'Fall speed' },
  tall: { value: 122, min: 70, max: 150, step: 2, group: 'Word', label: 'Heaviest word size' },
  stay: { value: 0.5, min: 0.1, max: 1.6, step: 0.02, group: 'Word', label: 'How long the word stays' },
});
const TW = 360,
  TH = 156,
  SLOTS = 3;
const weigh = (b) => clamp((Math.log10(Math.max(1, b)) - 3) / 6.3),
  bytes = (b) => {
    const u = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    while (b >= 1000 && i < 4) {
      b /= 1000;
      i++;
    }
    return `${b < 10 && i > 1 && b % 1 >= 0.05 ? b.toFixed(1) : Math.round(b)} ${u[i]}`;
  };
class LoudDrop extends Stage {
  static css = `:host{width:${TW}px;height:${TH}px}.pick{position:absolute;inset:0;z-index:1;width:100%;height:100%;opacity:0;cursor:pointer;font-size:0}.pick::file-selector-button{cursor:pointer}.ring{position:absolute;inset:0;border-radius:24px;outline:3px solid ${INK};outline-offset:7px;opacity:0;pointer-events:none}.pick:focus-visible~.ring{opacity:1}.f{position:absolute;z-index:2;top:14px;bottom:12px;width:${100 / SLOTS}%;border-radius:14px}.f:focus-visible{outline:3px solid ${INK};outline-offset:-6px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [320, 535, 320, 200];
  html() {
    return `<input class="pick" type="file" multiple aria-label="${this.safe('label', 'Drop a file here')}, or browse"><i class="ring"></i><div class="fs"></div><span class="vh" role="status"></span>`;
  }
  setup() {
    this.pick = this.$('.pick');
    this.fs = this.$('.fs');
    this.say = this.$('[role=status]');
    this.list = [];
    this.out = [];
    this.q = [];
    this.hov = this.spring(0, 420, 24);
    this.sink = this.spring(0, 300, 13);
    this.rope = new Rope(0, TW, 46, 2600, 17, 1500);
    this.dents = [];
    this.leave = 0;
    this.march = 0;
    let depth = 0;
    this.pick.addEventListener('change', () => {
      wake();
      [...this.pick.files].forEach((f) => this.take(f));
      this.pick.value = '';
    });
    const files = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
    this.addEventListener('dragenter', (e) => {
      if (files(e)) {
        e.preventDefault();
        depth++;
        this.hover = true;
      }
    });
    this.addEventListener('dragover', (e) => {
      if (files(e)) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }
    });
    this.addEventListener('dragleave', () => {
      depth = Math.max(0, depth - 1);
      if (!depth) this.hover = false;
    });
    this.addEventListener('drop', (e) => {
      if (!files(e)) return;
      e.preventDefault();
      depth = 0;
      this.hover = false;
      [...e.dataTransfer.files].forEach((f) => this.take(f, e.clientX, e.clientY));
    });
  }
  sized() {
    this.rope.span(0, this.W);
  }
  get files() {
    return this.list.map((f) => f.file);
  }
  get hover() {
    return !!this.hov.to;
  }
  set hover(v) {
    this.hov.to = v ? 1 : 0;
    go(this);
  }
  _x(i) {
    return 14 + ((this.W - 28) * (i + 0.5)) / SLOTS;
  }
  take(file, cx, cy) {
    const p = weigh(file.size),
      n = file.name || 'file',
      r = this.getBoundingClientRect(),
      f = {
        file,
        n,
        p,
        s: bytes(file.size),
        ext: (n.match(/\.(\w{1,4})$/)?.[1] || '').toUpperCase(),
        rest: lerp(36, 66, p),
        h: new Spring(lerp(40, 112, p), 300, 19),
        j: new Spring(0, 420, 15),
        sq: new Spring(1, 520, 15),
        t: 0,
        down: false,
      };
    if (cx === undefined || (cx === 0 && cy === 0)) {
      f.x0 = null;
      f.y0 = -150 - 40 * p;
    } else {
      f.x0 = clamp(cx - r.left, 20, this.W - 20);
      f.y0 = clamp(cy - r.top, -200, TH / 2 - 6);
    }
    f.dur = (calm.matches ? 0.001 : lerp(0.3, 0.2, p) * Math.sqrt(clamp((TH / 2 - 10 - f.y0) / 200, 0.12, 1.2))) / T.fall;
    this.q.push(f);
    go(this);
    return f;
  }
  _start(f) {
    if (this.list.length === SLOTS) this._remove(this.list[0], true);
    f.i = this.list.length;
    this.list.push(f);
    f.x0 ??= this._x(f.i);
    f.t = 0;
  }
  _slots() {
    this.list.forEach((f, i) => {
      f.i = i;
      f.mx ??= new Spring(this._x(i), 340, 28);
      f.mx.to = this._x(i);
    });
    const had = this.root.activeElement?.className === 'f';
    this.fs.replaceChildren(
      ...this.list
        .filter((f) => f.down)
        .map((f) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'f';
          b.style.left = `${(f.i * 100) / SLOTS}%`;
          b.setAttribute('aria-label', `Remove ${f.n}, ${f.s}`);
          b.onclick = () => {
            wake();
            this._remove(f);
          };
          return b;
        }),
    );
    if (had) (this.fs.lastChild || this.pick).focus({ preventScroll: true });
  }
  _remove(f, quiet) {
    this.list = this.list.filter((q) => q !== f);
    if (!calm.matches)
      this.out.push({
        f,
        x: f.mx?.x ?? f.x0,
        y: 58,
        vx: quiet ? -240 : rnd(-70, 70),
        vy: quiet ? -300 : -520,
        r: 0,
        w: quiet ? -5 : rnd(-6, 6),
        t: 0,
      });
    this._slots();
    if (!quiet) {
      play('pop', 0.4, 1.3 - 0.5 * f.p);
      this.rope.kick(this._x(f.i), -260, 40);
      this.say.textContent = `${f.n} removed`;
    }
    this.emit('remove', { name: f.n, size: f.file.size });
    go(this);
  }
  _land(f) {
    const p = f.p,
      still = calm.matches,
      x = f.x0,
      big = p > 0.84,
      mid = p > 0.32;
    f.down = true;
    f.mx = new Spring(x, 340, 28);
    this._slots();
    f.h.to = f.rest;
    f.sq.x = still ? 1 : lerp(0.8, 0.5, p);
    if (still) {
      f.h.x = f.rest;
      f.mx.x = f.mx.to;
    }
    this.say.textContent = `${f.n}, ${f.s}, added`;
    this.emit('add', { name: f.n, size: f.file.size, file: f.file });
    const L = LV(0.35, 1.15),
      d = new Spring(0, lerp(620, 300, p), lerp(21, 13, p));
    d.to = still ? 0 : T.sag * (0.12 + 0.88 * p * p) * L;
    d.v = still ? 0 : 240 + 260 * p;
    this.dents.push({ x, d, t: lerp(0.12, 0.5, p), w: lerp(30, 74, p) });
    this.rope.kick(x, lerp(160, 900, p * p), lerp(24, 60, p));
    if (!still) this.sink.v += lerp(20, 460, p * p) * L;
    for (const o of this.list) if (o !== f && o.down && !still) o.j.v -= lerp(20, 520, p * p) * L;
    if (big) {
      play('boom', 1.1, 0.82);
      play('thud', 1, 0.75);
      this.burst(this.W / 2 + 26, TH * 0.5, (this.W + 260) / 1000, 0.09);
      this.chips(24, 10, 6, 1.1, 0.9);
      this.chips(this.W - 24, 10, 6, 1.1, 0.9);
    } else if (mid) {
      play('thud', 0.55 + 0.6 * p, 1.35 - 0.5 * p);
      this.chips(x, 20, 4, 0.7, 0.7);
      if (!still) this.shake = Math.max(this.shake, 0.4 * LV(0, 1.6));
    } else {
      play('poko', 0.3, 1.35);
      play('key', 0.3, 1.2);
    }
    if (mid)
      for (const s of [-1, 1]) {
        this.puff(this.W / 2 + s * (this.W / 2 + 8), TH - 16, s * lerp(50, 120, p), -20, lerp(28, 60, p));
        if (big) this.puff(this.W / 2 + s * (this.W / 2 - 10), TH + 6, s * 150, 6, 34);
      }
    this.mark('ticks', {
      x,
      y: 52,
      r: f.rest * 0.62,
      len: lerp(12, 34, p),
      set: [
        [-2.6, 0.8, 4.5],
        [-2.2, 1.1, 5],
        [-0.94, 1.1, 5],
        [-0.54, 0.8, 4.5],
      ],
    });
    this._fling(true);
    const gs = big ? ['zu', 'shi', 'bar', 'n'] : mid ? ['do', 'sa', ['tu', 0.84]] : ['po', 'to', ['tu', 0.8]],
      room = this.W + Math.min(this.bl, this.br) * 2 - 16;
    let h = lerp(38, T.tall, big ? 1 : p) * T.word,
      r = row(gs, h, -0.03);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.03);
    }
    const cx = big ? this.W / 2 : clamp(x, r.w / 2 - Math.min(this.bl, 60), this.W - r.w / 2 + Math.min(this.br, 60));
    r.forEach((c, i) =>
      this.stand(c.g, cx + c.x - r.w / 2, (big ? 22 : 8) - c.lift, c.h, {
        delay: i * lerp(0.045, 0.07, p),
        from: still ? [0, 0] : [0, -lerp(60, 240, p)],
        size: still ? 1 : 1.25,
        tilt: [-0.05, 0.02, 0.03, 0.05][i],
        bend: (q) => this._top(q) * 0.7,
        is: { i, n: r.length, p },
        land: () => {
          if (i) play(big ? 'thud' : mid ? 'thud' : 'key', lerp(0.2, 0.7, p), lerp(1.5, 0.9, p) + i * 0.06);
          if (big && !still) {
            this.sink.v += 60 * L;
          }
          if (i === r.length - 1) this.leave = T.stay + 0.4 * p;
        },
      }),
    );
  }
  _fling(fast) {
    if (!this.st.length) return;
    this.leave = 0;
    for (const s of [...this.st]) {
      const u = s.i - (s.n - 1) / 2;
      this.throw(s, u * lerp(60, 170, s.p), -lerp(240, 560, s.p), u * 2.4, { life: 0.5 + 0.35 * s.p });
    }
    if (!fast) play('drop', lerp(0.15, 0.5, this.list.at(-1)?.p || 0), 1.1);
  }
  _top(x) {
    let y = this.rope.at(x);
    for (const { x: q, d, w } of this.dents) y += d.x * Math.exp(-(((x - q) / w) ** 2));
    return y + this.hov.x * 5 * Math.sin(clamp(x / this.W) * Math.PI);
  }
  step(dt) {
    let busy = this.rope.step(dt);
    if (this.q.length && !this.list.some((f) => !f.down)) {
      this._start(this.q.shift());
      busy = true;
    }
    for (const f of [...this.list]) {
      if (!f.down) {
        busy = true;
        f.t += dt;
        if (f.t >= f.dur) this._land(f);
        continue;
      }
      for (const s of [f.h, f.j, f.sq, f.mx]) {
        s.step(dt);
        if (!s.still) busy = true;
      }
    }
    for (const d of this.dents) {
      d.t -= dt;
      if (d.t < 0) d.d.to = 0;
      d.d.step(dt);
      busy = true;
    }
    this.dents = this.dents.filter((d) => d.t > 0 || !d.d.still);
    for (const o of this.out) {
      o.t += dt;
      o.vy += 1700 * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.r += o.w * dt;
    }
    this.out = this.out.filter((o) => o.t < 0.75);
    if (this.leave > 0) {
      busy = true;
      if ((this.leave -= dt) <= 0) this._fling();
    }
    if (this.hov.to && !calm.matches) {
      this.march += dt * 60;
      busy = true;
    }
    return busy || this.out.length > 0 || this.q.length > 0;
  }
  // a sheet of paper with its corner folded; bottom middle at x, y
  _file(g, f, x, y, h, sq = 1, r = 0) {
    const w = h * 0.78,
      c = h * 0.26;
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.scale(1 + (1 - sq) * 0.6, sq);
    g.translate(-w / 2, -h);
    const p = new Path2D();
    p.moveTo(3, 0);
    p.lineTo(w - c, 0);
    p.lineTo(w, c);
    p.lineTo(w, h - 3);
    p.quadraticCurveTo(w, h, w - 3, h);
    p.lineTo(3, h);
    p.quadraticCurveTo(0, h, 0, h - 3);
    p.lineTo(0, 3);
    p.quadraticCurveTo(0, 0, 3, 0);
    p.closePath();
    box(g, p, lerp(2, 4, f.p), 2.6);
    g.save();
    g.clip(p);
    dots(g, 0, 0, w, h, (a, b) => clamp((b / h + (a / w) * 0.35 - 0.78) * 1.9), 4.4, 2);
    g.restore();
    edge(g, p, 2.6);
    g.beginPath();
    g.moveTo(w - c, 0);
    g.lineTo(w - c, c);
    g.lineTo(w, c);
    g.stroke();
    if (h > 44 && f.ext) {
      g.font = `800 ${Math.round(h * 0.2)}px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = INK;
      g.fillText(f.ext, w / 2, h * 0.62);
    } else {
      g.lineWidth = 2;
      for (const k of [0.46, 0.62, 0.78]) {
        g.beginPath();
        g.moveTo(w * 0.22, h * k);
        g.lineTo(w * (k > 0.7 ? 0.56 : 0.78), h * k);
        g.stroke();
      }
    }
    g.restore();
  }
  _fit(g, s, max) {
    if (g.measureText(s).width <= max) return s;
    const e = s.match(/\.\w{1,4}$/)?.[0] || '';
    let n = s.length - e.length;
    while (n > 1 && g.measureText(s.slice(0, n) + '\u2026' + e).width > max) n--;
    return s.slice(0, n) + '\u2026' + e;
  }
  paint(g) {
    const W = this.W,
      H = TH,
      hv = this.hov.x,
      dy = this.sink.x * 0.4;
    this.marks('puff');
    g.save();
    g.translate(0, dy);
    const top = (x) => this._top(x),
      bot = (x) => this._top(x) * 0.72,
      p = slab(0, 0, W, H, 24, top, bot);
    if (this.boom) {
      g.strokeStyle = PAPER;
      g.lineWidth = 13;
      g.stroke(p);
    }
    box(g, p, 4.8 + hv * 2.4);
    g.save();
    g.clip(p);
    const amt = clamp(this.dents.reduce((a, d) => a + d.d.x, 0) / 30);
    dots(g, 0, 0, W, H + 40, (x, y) =>
      Math.max(
        0.9 * clamp((y / H - 0.72) * 2.6) * Math.abs(x / W - 0.5) * 2,
        hv * 0.55,
        amt * clamp(1.2 - Math.abs(y / H - 0.5) * 1.4) * 0.9,
      ),
    );
    g.restore();
    edge(g, p);
    const i = 11,
      q = slab(i, i, W - i * 2, H - i * 2, 15, top, bot);
    g.save();
    g.setLineDash([9, 8]);
    g.lineDashOffset = -this.march;
    g.lineWidth = 2.4;
    g.strokeStyle = hv > 0.5 ? INK : '#8c867e';
    g.stroke(q);
    g.restore();
    const none = 1 - clamp(this.list.length + this.q.length);
    if (none) {
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = INK;
      g.font = `700 17px ${FONT}`;
      g.fillText(this.attr('label', 'Drop a file here'), W / 2, H / 2 - 11 + top(W / 2) * 0.8);
      g.font = `500 15px ${FONT}`;
      g.fillStyle = '#6d6862';
      g.fillText('or tap to browse', W / 2, H / 2 + 14 + top(W / 2) * 0.8);
    }
    for (const f of this.list)
      if (f.down) {
        const x = f.mx.x,
          s = top(x) * 0.85,
          base = 94 + s + f.j.x;
        this._file(g, f, x, base, f.h.x, f.sq.x);
        const k = clamp(1 - Math.abs(f.h.x - f.rest) / 14);
        if (k > 0) {
          g.globalAlpha = k;
          g.textAlign = 'center';
          g.textBaseline = 'alphabetic';
          g.fillStyle = INK;
          g.font = `600 14px ${FONT}`;
          g.strokeStyle = PAPER;
          g.lineWidth = 5;
          const n = this._fit(g, f.n, W / SLOTS - 20);
          g.strokeText(n, x, 115 + s * 0.9);
          g.fillText(n, x, 115 + s * 0.9);
          g.font = `500 13px ${FONT}`;
          g.fillStyle = '#6d6862';
          g.strokeText(f.s, x, 132 + s * 0.9);
          g.fillText(f.s, x, 132 + s * 0.9);
          g.globalAlpha = 1;
        }
      }
    g.restore();
    for (const o of this.out) {
      g.globalAlpha = 1;
      this._file(g, o.f, o.x, o.y + o.f.rest / 2, o.f.rest * (1 - inn(clamp((o.t - 0.45) / 0.3))) || 0.1, 1, o.r);
    }
    for (const f of this.list)
      if (!f.down) {
        const k = clamp(f.t / f.dur),
          y = lerp(f.y0, 94, k * k),
          h = f.h.x;
        g.fillStyle = INK;
        if (!calm.matches)
          for (const u of [-0.32, 0, 0.32])
            lens(g, f.x0 + u * h * 0.7, y - h - 10, f.x0 + u * h * 0.7, y - h - 10 - (30 + 90 * k) * (1 - Math.abs(u)), 2.6);
        this._file(g, f, f.x0, y, h, 1 + 0.12 * k, 0.1 * (1 - k));
      }
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-drop', LoudDrop);
})();

/* === timer === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=go,go1,go2,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,shA,shB,shC,riL,riR,e1,o1,burst,chip,puff snd=tick,rumble,ring,don,boom,thud,drop,switch
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-timer \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// Dread, then noise. \u30b4\u30b4\u30b4\u30b4 climbs out from behind the panel as the time runs down, 3, 2 and 1 slam onto it, and at zero \u30b8\u30ea\u30ea\u30ea\u30ea! rings until you stop it.
// seconds="10". Methods start(), pause(), reset(), add(10), quiet(). Fires start, pause, reset and done. It keeps real time, also in a hidden tab.
knobs({
  build: { value: 30, min: 5, max: 120, step: 5, group: 'Motion', label: 'Seconds it builds over' },
  shudder: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Shudder' },
  tall: { value: 122, min: 60, max: 160, step: 2, group: 'Word', label: 'Letter size at the end' },
  ringFor: { value: 20, min: 3, max: 60, step: 1, group: 'Sound', label: 'Seconds it rings' },
});
const PW = 340,
  PH = 190,
  DY = 66,
  DIG = 84,
  clock = () => (Loud.paused ? Loud.clock : Date.now() / 1000);
const mss = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
class LoudTimer extends Stage {
  static observedAttributes = ['seconds'];
  static css = `:host{width:${PW}px;height:${PH}px}.row{position:absolute;inset:0;z-index:1;display:flex;align-items:flex-end;gap:9px;padding:0 16px 17px;pointer-events:none}.row button{pointer-events:auto;flex:1;height:46px;border:2.8px solid ${INK};border-radius:14px;background:${PAPER};box-shadow:3px 3px 0 var(--flat,#FFD900);white-space:nowrap;font-size:16px;transition:transform .08s,box-shadow .08s}.row .go{flex:1.5}.row button:active{transform:translate(2.4px,2.4px);box-shadow:.6px .6px 0 var(--flat,#FFD900)}.row button:focus-visible{outline:3px solid ${INK};outline-offset:3px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [260, 390, 260, 230];
  html() {
    return `<div class="row"><button type="button" class="go">Start</button><button type="button" class="add">+10 sec</button><button type="button" class="re">Reset</button></div><span class="vh" role="timer"></span><span class="vh" role="status"></span>`;
  }
  setup() {
    this.row = this.$('.row');
    this.btn = this.$('.go');
    this.time = this.$('[role=timer]');
    this.say = this.$('[role=status]');
    this.total = this._left = this._secs();
    this.mode = 'idle';
    this.n = this.total;
    this.cells = [];
    this.bd = this.spring(0, 46, 13);
    this.beat = this.spring(0, 420, 13);
    this.rope = new Rope(0, PW, 46, 2600, 17, 1500);
    this.wave = 0;
    this._show();
    this.btn.onclick = (e) => {
      e.stopPropagation();
      wake();
      this.mode === 'ring' ? this.quiet() : this.mode === 'run' ? this.pause() : this.start();
    };
    this.$('.add').onclick = (e) => {
      e.stopPropagation();
      wake();
      this.add(10);
    };
    this.$('.re').onclick = (e) => {
      e.stopPropagation();
      wake();
      this.reset();
    };
    this.addEventListener('click', () => {
      if (this.mode === 'ring') this.quiet();
    });
  }
  _secs() {
    return Math.max(1, Math.round(+this.attr('seconds', 10)) || 10);
  }
  // a new length shows at once when it is waiting, and at the next Reset when it is not
  attributeChangedCallback() {
    if (!this.cv) return;
    this.total = this._secs();
    if (this.mode !== 'idle') return;
    this._left = this.n = this.total;
    this._show();
    go(this);
  }
  sized() {
    this.rope.span(0, this.W);
  }
  _out() {
    if (this.mode === 'run') this.pause();
    else if (this.mode === 'ring') this.quiet();
    clearTimeout(this.tm);
    clearTimeout(this.tk);
  }
  get left() {
    return this.mode === 'run' ? Math.max(0, this.end - clock()) : this._left;
  }
  get running() {
    return this.mode === 'run';
  }
  _mode(m) {
    this.mode = m;
    this.btn.textContent = { idle: 'Start', run: 'Pause', pause: 'Resume', ring: 'Stop' }[m];
  }
  // the numbers, one cell each; a cell that changes takes a hit
  _show(hit = 1) {
    const s = mss(this.n),
      o = this.cells;
    this.time.textContent = s;
    this.cells = [...s].map((c, i) => {
      const p = o[i + o.length - s.length],
        q = p || { z: new Spring(1, 560, 15) };
      if (p && p.c !== c && !calm.matches) q.z.x = lerp(1, 0.66, hit);
      q.c = c;
      return q;
    });
  }
  start() {
    if (this.mode === 'run') return;
    if (this.mode === 'ring') this.quiet(true);
    this.end = clock() + this._left;
    this._mode('run');
    this.n = Math.ceil(this._left - 1e-6);
    this._show();
    play('switch', 0.4, 1);
    this.rope.kick(this.W * 0.3, 160, 40);
    this._alarm();
    this.emit('start');
    go(this);
  }
  pause() {
    if (this.mode !== 'run') return;
    this._left = this.left;
    this._mode('pause');
    hum('rumble', 0);
    clearTimeout(this.tm);
    play('switch', 0.35, 0.8);
    this.emit('pause');
    go(this);
  }
  reset() {
    if (this.mode === 'ring') return this.quiet();
    hum('rumble', 0);
    clearTimeout(this.tm);
    this._drop();
    this._mode('idle');
    this._left = this.total;
    this.n = this.total;
    this._show();
    play('switch', 0.35, 0.7);
    this.emit('reset');
    go(this);
  }
  add(s) {
    const ring = this.mode === 'ring';
    if (ring) {
      this.quiet(true);
      this._left = 0;
    }
    if (this.mode === 'idle' && !ring) {
      this.total = this._left = this._left + s;
    } else if (this.mode === 'run') {
      this.end += s;
      this._alarm();
    } else this._left += s;
    if (this.n <= 3 && !ring) this._drop();
    if (ring) return this.start();
    this.n = Math.ceil(this.left - 1e-6);
    this._show();
    play('tick', 0.4, 1.2);
    this.rope.kick(this.W * 0.6, 130, 30);
    go(this);
  }
  // a real timer for the end, so it rings on time even when the page is not being drawn
  _alarm() {
    clearTimeout(this.tm);
    this.tm = setTimeout(
      () => {
        this._check();
        go(this);
      },
      this.left * 1000 + 30,
    );
  }
  _check() {
    if (this.mode !== 'run') return;
    const l = this.left,
      n = Math.ceil(l - 1e-6);
    if (l <= 0) return this._done();
    if (n !== this.n) {
      this.n = n;
      this._show(clamp(0.3 + this.bd.x));
      if (n <= 3) this._slam(n);
      else {
        const b = this.bd.x;
        play('tick', lerp(0.14, 0.6, b), lerp(1.05, 0.9, b));
        if (!calm.matches) {
          this.beat.v += 5 * b * LV(0.3, 1.3);
          this.rope.kick(this.W / 2, 260 * b * b, 90);
        }
      }
    }
  }
  _drop() {
    for (const s of [...this.st]) this.throw(s, rnd(-160, 160), -300, rnd(-5, 5));
  }
  _slam(n) {
    const u = 3 - n,
      W = this.W,
      h = (122 + u * 12) * lerp(1, T.word, 0.5),
      still = calm.matches;
    if (!this.st.some((s) => s.big3))
      this._cells((c, x, H) => {
        if (c !== ':') this.toss(c, x, DY + H / 2, H, (x - W / 2) * 4, -420, (x - W / 2) * 0.08, { life: 0.7 });
      });
    for (const s of [...this.st]) this.throw(s, u & 1 ? 330 : -330, -380, u & 1 ? 7 : -7);
    this.stand(n, W / 2, 56 + h / 2, h, {
      from: still ? [0, 0] : [0, -300],
      dur: 0.08,
      size: still ? 1 : 1.3,
      kick: 0.5,
      tilt: [-0.05, 0.05, -0.02][u],
      is: { big3: true },
      land: () => {
        play('don', 0.8 + u * 0.12, 1.12 - u * 0.1);
        play('boom', 0.35 + u * 0.2, 1.1 - u * 0.12);
        if (still) return;
        this.shake = Math.max(this.shake, (0.4 + u * 0.25) * LV(0, 1.6));
        this.rope.kick(W / 2, 520 + u * 200, 60);
        this.beat.v += 6 + u * 2;
        this.chips(W / 2, 20, 4 + u * 2, 0.8 + u * 0.15, 0.8);
        for (const s of [-1, 1]) this.puff(W / 2 + s * 74, 104, s * 120, -8, 30 + u * 6);
        this.mark('ticks', { x: W / 2, y: 54, r: h * 0.55, len: 26 + u * 6 });
      },
    });
  }
  _done() {
    clearTimeout(this.tm);
    hum('rumble', 0);
    const W = this.W,
      still = calm.matches;
    if (!still) this._gos((x, base, h, i) => this.toss('go', x, base, h, (x - W / 2) * 3.4, -560 - 60 * i, (i - 1.5) * 3));
    this._drop();
    this.bd.x = this.bd.v = 0;
    this._left = 0;
    this.n = 0;
    this._mode('ring');
    this._show();
    this.wave = 0;
    this.age = 0;
    this.say.textContent = 'Time is up';
    play('boom', 0.8, 1.1);
    this.burst(W / 2 + 26, 40, (W + 220) / 1000, 0.07);
    this.rope.kick(W / 2, 700, 80);
    const room = W + 2 * Math.min(this.bl, this.br, 66) - 14,
      gs = ['ji', 'ri', 'ri', 'ri', 'ri', ['e', 0.95]];
    let h = 112 * T.word,
      r = row(gs, h, -0.02);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.02);
    }
    r.forEach((c, i) =>
      this.stand(c.g, W / 2 + c.x - r.w / 2, 8 - 10 * Math.sin((i / 5) * Math.PI), c.h, {
        delay: still ? 0 : 0.05 + i * 0.05,
        from: still ? [0, 0] : [0, 90],
        size: still ? 1 : 1.25,
        tilt: lerp(-0.08, 0.08, i / 5),
        is: { i, ring: true },
        land: () => play('tick', 0.5, 1 + i * 0.08),
      }),
    );
    clearTimeout(this.tk);
    this.tk = setTimeout(() => this.quiet(), T.ringFor * 1000);
    this.emit('done');
    go(this);
  }
  quiet(on) {
    if (this.mode !== 'ring') return;
    clearTimeout(this.tk);
    hum('ring', 0);
    play('thud', 0.55, 1.2);
    for (const s of [...this.st]) {
      const u = (s.i ?? 2.5) - 2.5;
      this.throw(s, u * 120, -360 - 40 * rnd(0, 3), u * 2.2, { life: 0.75 });
    }
    this.tremble = 0;
    if (!calm.matches) {
      this.rope.kick(this.W / 2, 420, 70);
      this.puff(this.W / 2 - 60, 6, -120, -40, 30);
      this.puff(this.W / 2 + 60, 6, 120, -40, 30);
    }
    this.say.textContent = '';
    this._mode('idle');
    this._left = this.total;
    if (!on) {
      this.n = this.total;
      this._show();
      this.emit('reset');
    }
    go(this);
  }
  step(dt) {
    this._check();
    let busy = this.rope.step(dt);
    for (const c of this.cells) {
      c.z.step(dt);
      if (!c.z.still) busy = true;
    }
    const m = this.mode,
      l = this.left,
      live = m === 'run' || m === 'pause';
    clearTimeout(this.tn);
    this.bd.to = live ? Math.max(clamp(1 - l / Math.min(this.total, T.build)), 0.12 * clamp(1 - l / this.total)) : 0;
    const b = this.bd.x,
      still = calm.matches;
    if (m === 'run') hum('rumble', 0.7 * b * b, lerp(0.8, 1.2, b));
    this.jit = still || m === 'pause' ? 0 : clamp((b - 0.14) / 0.86) ** 1.4 * T.shudder * LV(0, 1.7);
    if (m === 'ring') {
      hum('ring', 0.5);
      this.age += dt;
      const k = 1;
      this.tremble = still ? 0 : 1.7 * T.shudder * k;
      if (!still) {
        busy = true;
        const w = this.age / 0.62;
        if (Math.floor(w) !== this.wave) {
          this.wave = Math.floor(w);
          this.mark('arcs', { x: this.W / 2, y: PH / 2, rx: this.W / 2 + 25, ry: PH * 0.62, life: 0.5 });
        }
        for (const s of this.st)
          if (s.down) {
            const p = (this.age * 1.6 - s.i * 0.11) % 1;
            if (p > 0 && p < 0.06) s.sq.v = -5.5;
          }
      }
    } else this.tremble = live && this.st.length ? 0.5 * T.shudder : 0;
    if (still) this.tremble = 0;
    if (m === 'run') {
      if (this.jit > 0 || this.st.length) busy = true;
      else this.tn = setTimeout(() => go(this), Math.max(8, (l - this.n + 1) * 1000 + 6));
    }
    return busy;
  }
  _cells(f) {
    const u = this.cells.reduce((a, c) => a + (c.c === ':' ? 0.36 : 0.8), 0),
      h = Math.min(DIG, (this.W - 40) / u);
    let x = this.W / 2 - (u * h) / 2;
    for (const c of this.cells) {
      const w = (c.c === ':' ? 0.36 : 0.8) * h;
      f(c.c, x + w / 2, h, c);
      x += w;
    }
  }
  // where the four \u30b4 stand: they start hidden behind the panel and climb
  _gos(f) {
    const b = this.bd.x;
    if (b < 0.02) return;
    const W = this.W,
      span = lerp(W - 30, W + 2 * Math.min(this.bl, this.br, 34) - 26, b);
    for (let i = 0; i < 4; i++) {
      const h = lerp(56, T.tall, b) * T.word * [0.9, 1.06, 0.98, 1.12][i],
        r = out(clamp(b * 1.45 - [0.12, 0, 0.2, 0.05][i]));
      f(W / 2 - 6 + ((i - 1.5) * span) / 4, lerp(h + 16, 3, r) - Math.max(-0.4, this.beat.x) * h * 0.16, h, i);
    }
  }
  _top(x) {
    return this.rope.at(x);
  }
  paint(g) {
    const W = this.W,
      t = Loud.clock,
      ring = this.mode === 'ring' && !calm.matches ? T.shudder * LV(0.2, 1.5) : 0,
      j = this.jit || 0,
      dx = Math.sin(t * 83) * (ring * 2.6 + j * 0.9),
      dy = Math.cos(t * 71) * (ring * 1.4 + j * 0.7),
      rot = Math.sin(t * 67) * ring * 0.012;
    this.row.style.setProperty('--flat', T.flat);
    this.row.style.translate = dx || dy ? `${dx}px ${dy + this._top(W / 2) * 0.5}px` : '';
    this.row.style.rotate = rot ? rot + 'rad' : '';
    const L = [];
    this._gos((x, base, h, i) =>
      put(L, 'go', x + Math.sin(t * 61 + i * 5) * j * 2.6, base - h / 2 + Math.cos(t * 53 + i * 3) * j * 2.6, h, {
        r: [-0.09, 0.04, -0.03, 0.08][i] + Math.sin(t * 47 + i * 2) * j * 0.012,
        y: clamp(this.bd.x * 1.6),
        sy: 1 + this.beat.x * 0.1,
      }),
    );
    if (L.length) letters(g, L);
    this.marks('puff', 'arcs');
    g.save();
    g.translate(W / 2 + dx, PH / 2 + dy);
    g.rotate(rot);
    g.translate(-W / 2, -PH / 2);
    const p = slab(
      0,
      0,
      W,
      PH,
      24,
      (x) => this._top(x),
      (x) => this._top(x) * 0.5,
    );
    g.strokeStyle = PAPER;
    g.lineWidth = 12;
    if (L.length || this.boom) g.stroke(p);
    box(g, p, 4.8);
    g.save();
    g.clip(p);
    const b = this.mode === 'ring' ? 0.8 : this.bd.x;
    dots(g, 0, 0, W, PH + 30, (x, y) => clamp((y / PH - lerp(0.8, 0.46, b)) * 2) * (0.55 + 0.45 * Math.abs(x / W - 0.5) * 2));
    g.restore();
    edge(g, p);
    if (!this.st.some((s) => s.big3) && !(this.mode === 'ring' && this.age < 0.09 && !calm.matches)) {
      const D = [];
      this._cells((c, x, h, q) => {
        const y = DY + this._top(x) * 0.8;
        if (c === ':') {
          g.fillStyle = INK;
          for (const s of [-1, 1]) {
            g.beginPath();
            g.ellipse(x, y + s * h * 0.2 + h * 0.03, Math.max(0, h * 0.075), Math.max(0, h * 0.085), 0.3, 0, TAU);
            g.fill();
          }
        } else put(D, c, x, y + (h * (1 - q.z.x)) / 2, h, { e: 0, sy: q.z.x, sx: 1 + (1 - q.z.x) * 0.3 });
      });
      letters(g, D);
    }
    g.restore();
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-timer', LoudTimer);
})();

/* === keypad === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=hi,poO,po,poL,poR,haL,haR,ka,go,go1,go2,do,da1,da2,ta,hu,dash,n1,n2,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,burst,chip,puff snd=poko,thud,don,pop,key,buzz,pinpon,boom
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-keypad \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// Every key has its own knock: \u30d4 is a tap, \u30b4 at the bottom jolts the whole pad. Wrong is \u30d6\u30d6\u30fc, and your dots fall out and bounce down through the keys. Right is \u30d4\u30f3\u30dd\u30fc\u30f3.
// code="2580" checks it here. Without it, listen for `code` (detail.value) and call right() or wrong(). Also fires `done`. The letters give away which key was pressed, so set `quiet` where someone could be watching.
knobs({
  light: { value: 42, min: 20, max: 80, step: 2, group: 'Word', label: 'Lightest letter' },
  heavy: { value: 92, min: 50, max: 140, step: 2, group: 'Word', label: 'Heaviest letter' },
  stay: { value: 0.2, min: 0.04, max: 0.8, step: 0.02, group: 'Word', label: 'How long a letter stays' },
  jolt: { value: 1, min: 0, max: 2.5, step: 0.05, group: 'Motion', label: 'How hard keys push each other' },
});
const NW = 264,
  NH = 368,
  KR = 33,
  LEN = 4,
  SLOTY = 22,
  SAYS = ['go', 'pi', 'po', 'pa', 'ka', 'ko', 'to', 'ta', 'do', 'ga'],
  PLACE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 'back'];
class LoudKeypad extends Stage {
  static css = `:host{width:${NW}px;height:${NH}px;touch-action:manipulation}.k{position:absolute;width:${KR * 2 + 8}px;height:${KR * 2 + 8}px;border-radius:50%;z-index:1;touch-action:none}.k:focus-visible{outline:3px solid ${INK};outline-offset:2px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [190, 280, 190, 190];
  html() {
    return (
      `<span class="vh" role="status"></span>` +
      PLACE.map((n, i) => {
        const [x, y] = this._at(i);
        return `<button type="button" class="k" data-n="${n}" aria-label="${n === 'back' ? 'Delete' : n}" style="left:${x - KR - 4}px;top:${y - KR - 4}px"></button>`;
      }).join('')
    );
  }
  _at(i) {
    return i < 9 ? [44 + (i % 3) * 88, 90 + Math.floor(i / 3) * 80] : [i === 9 ? 132 : 220, 330];
  }
  setup() {
    this.say = this.$('[role=status]');
    this.in = '';
    this.wait = 0;
    this.rat = 0;
    this.falls = [];
    this.hold = [];
    this.pads = PLACE.map((n, i) => {
      const [x, y] = this._at(i);
      return {
        n,
        i,
        x,
        y,
        f: i > 9 ? 0 : i / 9,
        ox: this.spring(0, 520, 15),
        oy: this.spring(0, 520, 15),
        off: this.spring(4, 1500, 52),
        z: this.spring(1, 640, 17),
        b: this.root.querySelectorAll('.k')[i],
      };
    });
    this.slots = Array.from({ length: LEN }, () => ({ z: this.spring(0, 700, 19), y: this.spring(0, 420, 14) }));
    for (const p of this.pads) {
      const up = () => {
        p.off.to = 4;
        p.b.pd = false;
        go(this);
      };
      p.b.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        wake();
        p.b.pd = p.b.was = true;
        this.press(p.n);
        p.off.to = 0.7;
      });
      p.b.addEventListener('pointerup', up);
      p.b.addEventListener('pointercancel', up);
      p.b.addEventListener('pointerleave', up);
      p.b.addEventListener('click', () => {
        if (p.b.was) {
          p.b.was = false;
          return;
        }
        wake();
        this.press(p.n);
        this._tapped(p);
      });
    }
    this.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = /^\d$/.test(e.key) ? +e.key : e.key === 'Backspace' ? 'back' : null;
      if (n === null) return;
      e.preventDefault();
      if (e.repeat && n !== 'back') return;
      wake();
      this.press(n);
      this._tapped(this.pads.find((p) => p.n === n));
    });
  }
  _tapped(p) {
    p.off.to = 0.7;
    setTimeout(() => {
      if (!p.b.pd) {
        p.off.to = 4;
        go(this);
      }
    }, 90);
  }
  _slot(i) {
    return [this.W / 2 + (i - (LEN - 1) / 2) * 36, SLOTY + this.slots[i].y.x];
  }
  get value() {
    return this.in;
  }
  get open() {
    return this.mode === 'open';
  }
  press(n) {
    const p = this.pads.find((q) => q.n === n),
      still = calm.matches;
    if (!p) return;
    if (this.mode) this._clear();
    if (n === 'back') {
      p.z.v -= still ? 0 : 5;
      if (this.in) {
        this._fall(this.in.length - 1, 0.6);
        this.in = this.in.slice(0, -1);
        this.wait = 0;
        play('pop', 0.35, 1.2);
        this.say.textContent = `${this.in.length} of ${LEN}`;
      } else play('key', 0.25, 0.8);
      return go(this);
    }
    if (this.in.length >= LEN) this._submit();
    if (this.mode) this._clear();
    const f = p.f,
      L = LV(0.3, 1.2) * T.jolt;
    this.in += n;
    const s = this.slots[this.in.length - 1];
    s.z.to = 1;
    if (still) s.z.x = 1;
    else {
      s.z.v = 14;
      s.y.v = lerp(40, 260, f);
    }
    this.say.textContent = `${this.in.length} of ${LEN}`;
    if (this.in.length === LEN) this.wait = 0.3;
    play('poko', lerp(0.42, 0.3, f), [0, 1.9, 1.7, 1.52, 1.36, 1.2, 1.08, 0.96, 0.86, 0.76][n] || 0.66);
    if (f > 0.3) play('thud', lerp(0, 0.8, f), lerp(1.7, 0.85, f));
    if (!n) play('don', 0.5, 0.95);
    if (!still) {
      p.z.v -= lerp(4, 9, f);
      p.oy.v += lerp(30, 160, f);
      for (const q of this.pads)
        if (q !== p) {
          const dx = q.x - p.x,
            dy = q.y - p.y,
            d = Math.hypot(dx, dy),
            v = lerp(16, 620, f * f) * (80 / d) ** 1.25 * L;
          q.ox.v += (dx / d) * v;
          q.oy.v += (dy / d) * v;
        }
      if (f > 0.7) this.shake = Math.max(this.shake, (f - 0.55) * LV(0, 1.6));
      this.mark('ticks', { x: p.x, y: p.y, r: KR + 1, len: lerp(8, 22, f), life: 0.26 });
      if (f > 0.6) {
        this.puff(p.x - KR, p.y + KR - 6, -70, 6, 18 + 16 * f);
        this.puff(p.x + KR, p.y + KR - 6, 70, 6, 18 + 16 * f);
      }
      if (!n) this.chips(p.x, p.y, 5, 0.8, 0.8);
    }
    if (!this.hasAttribute('quiet')) {
      const h = lerp(T.light, T.heavy, f) * T.word,
        a = [-2.36, -0.9, -0.72][n ? (n - 1) % 3 : 1],
        d = KR + h * 0.2,
        x = p.x + Math.cos(a) * d,
        y = p.y + Math.sin(a) * d;
      for (const o of [...this.st]) if (o.key === n) this._off(o);
      this.stand(SAYS[n], x, y + h / 2, h, {
        dur: 0.045,
        from: still ? [0, 0] : [-Math.cos(a) * d * 0.8, -Math.sin(a) * d * 0.8],
        size: still ? 1 : 1.35,
        kick: 0.7,
        tilt: [-0.16, 0.1, 0.14][n ? (n - 1) % 3 : 1],
        is: { key: n, a, f, life: T.stay + 0.12 * f },
        after: (q, dt) => {
          if ((q.life -= dt) <= 0) this._off(q);
        },
      });
    }
    go(this);
  }
  _off(s) {
    this.throw(s, Math.cos(s.a) * lerp(120, 260, s.f), -lerp(170, 420, s.f), Math.cos(s.a) * 5, { life: 0.42 + 0.25 * s.f });
  }
  _fall(i, k = 1) {
    const s = this.slots[i];
    s.z.to = s.z.x = s.z.v = 0;
    const [x, y] = this._slot(i);
    if (!calm.matches) this.falls.push({ x, y, vx: rnd(-90, 90) * k, vy: -rnd(120, 300) * k, t: 0 });
  }
  _clear() {
    const was = this.mode;
    this.mode = '';
    for (const s of [...this.st]) if (s.word) this.throw(s, (s.i - s.n / 2 + 0.5) * 130, -380, (s.i - s.n / 2 + 0.5) * 2.4);
    if (was === 'open') {
      this.slots.forEach((s) => {
        s.z.to = 0;
        if (calm.matches) s.z.x = 0;
      });
      this.say.textContent = '';
      this.emit('lock');
    }
  }
  lock() {
    if (this.open) {
      this._clear();
      play('key', 0.4, 0.8);
      go(this);
    }
  }
  _submit() {
    this.wait = 0;
    const v = this.in,
      c = this.attr('code', '');
    this.emit('code', { value: v });
    if (c) v === c ? this.right() : this.wrong();
  }
  _word(gs, h, o) {
    const room = this.W + 2 * Math.min(this.bl, this.br, 66) - 14;
    h *= T.word;
    let r = row(gs, h, -0.02);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.02);
    }
    r.forEach((c, i) =>
      this.stand(c.g, this.W / 2 + c.x - r.w / 2, 2 - c.lift, c.h, {
        size: calm.matches ? 1 : 1.3,
        ...o(i),
        is: { word: true, i, n: r.length },
      }),
    );
  }
  wrong() {
    this.mode = 'no';
    this.in = '';
    this.wait = 0;
    this.gone = 1;
    this.say.textContent = 'Wrong code';
    play('buzz', 0.8, 1);
    play('thud', 0.6, 0.9);
    const still = calm.matches;
    for (let i = 0; i < LEN; i++) this._fall(i);
    if (!still) {
      this.rat = 1;
      this.shake = Math.max(this.shake, 0.6 * LV(0, 1.6));
      for (const p of this.pads) {
        p.ox.v += rnd(-420, 420) * LV(0.3, 1.2);
        p.oy.v += rnd(-420, 420) * LV(0.3, 1.2);
      }
      this.chips(this.W / 2 - 60, 10, 3, 0.8, 0.7);
      this.chips(this.W / 2 + 60, 10, 3, 0.8, 0.7);
    }
    this._word(['bu', 'bu', 'bar'], 104, (i) => ({
      delay: i * 0.13,
      from: still ? [0, 0] : [0, -150],
      tilt: [-0.09, 0.03, 0.05][i],
      land: () => {
        if (still) return;
        this.rat = 1;
        if (i === 1) play('thud', 0.6, 0.8);
        for (const p of this.pads) p.ox.v += rnd(-260, 260);
      },
    }));
    this.emit('wrong');
    go(this);
  }
  right() {
    this.mode = 'open';
    this.in = '';
    this.wait = 0;
    this.say.textContent = 'Unlocked';
    const still = calm.matches,
      hop = (v, from) => {
        if (!still) for (const p of this.pads) p.oy.v -= v * LV(0.3, 1.2) * (1.1 - Math.abs(p.y - from) / 420);
      };
    this._word(['pi', 'n', 'po', 'bar', 'n'], 96, (i) => ({
      delay: i < 2 ? i * 0.06 : 0.42 + (i - 2) * 0.06,
      from: still ? [0, 0] : [0, 70],
      tilt: [-0.08, -0.03, 0.02, 0.02, 0.07][i],
      land: () => {
        if (i === 0) {
          play('pinpon', 0.8, 1.26);
          hop(180, 90);
          this.slots.forEach((s, j) => {
            if (!still) s.y.v -= 160 + j * 30;
          });
        }
        if (i === 2) {
          play('pinpon', 0.85, 1);
          play('boom', 0.3, 1.3);
          hop(330, 90);
          this.burst(this.W / 2 + 20, 14, (this.W + 190) / 1000, 0.06);
          for (const s of [-1, 1]) this.mark('star', { x: this.W / 2 + s * 96, y: 26, s: 15, life: 0.6 });
        }
      },
      after: (q, dt) => {
        q.y = Math.max(0, (q.y ?? 1) - dt * 0.9);
      },
    }));
    this.emit('done');
    go(this);
  }
  step(dt) {
    let busy = false;
    if (this.wait > 0) {
      busy = true;
      if ((this.wait -= dt) <= 0) this._submit();
    }
    if (this.mode === 'no') {
      busy = true;
      if ((this.gone -= dt) <= 0) {
        this._clear();
        this.say.textContent = '';
      }
    }
    if (this.rat) {
      busy = true;
      this.rat -= dt * 2.1;
      if (this.rat <= 0) this.rat = 0;
    }
    this.tremble = this.mode === 'no' && !calm.matches ? 1.5 : 0;
    // the dots drop down through the pad like pins
    for (const d of this.falls) {
      busy = true;
      d.t += dt;
      const n = Math.max(1, Math.ceil(dt * 180)),
        h = dt / n;
      for (let s = 0; s < n; s++) {
        d.vy += 1500 * h;
        d.x += d.vx * h;
        d.y += d.vy * h;
        for (const p of this.pads) {
          const kx = p.x + p.ox.x,
            ky = p.y + p.oy.x,
            dx = d.x - kx,
            dy = d.y - ky,
            q = Math.hypot(dx, dy) || 1;
          if (q > KR + 9) continue;
          const nx = dx / q,
            ny = dy / q,
            v = d.vx * nx + d.vy * ny;
          d.x = kx + nx * (KR + 9);
          d.y = ky + ny * (KR + 9);
          if (v < 0) {
            d.vx -= 1.5 * v * nx;
            d.vy -= 1.5 * v * ny;
            if (Math.abs(nx) < 0.12) d.vx += rnd(-1, 1) < 0 ? -90 : 90;
            if (v < -120) {
              p.ox.v += v * nx * 0.35;
              p.oy.v += v * ny * 0.35;
              play('key', clamp(-v / 1600, 0.08, 0.4), lerp(1.7, 1, p.f));
            }
          }
        }
      }
    }
    this.falls = this.falls.filter((d) => d.y < NH + 60 && d.t < 3);
    return busy;
  }
  paint(g) {
    const t = Loud.clock,
      r = this.rat * this.rat * LV(0, 1.6),
      sx = Math.sin(t * 62) * 13 * r;
    this.marks('puff', 'tone');
    g.save();
    g.translate(sx, 0);
    const c = new Path2D();
    c.arc(0, 0, KR, 0, TAU);
    for (const p of this.pads) {
      const o = p.off.x,
        z = p.z.x;
      g.save();
      g.translate(p.x + p.ox.x + 4 - o, p.y + p.oy.x + 4 - o);
      if (r) g.rotate(Math.sin(t * 55 + p.i * 2.1) * 0.13 * r);
      g.scale(1 + (1 - z) * 0.35, z);
      if (this.boom) {
        g.strokeStyle = PAPER;
        g.lineWidth = 12;
        g.stroke(c);
      }
      if (p.n === 'back') {
        g.strokeStyle = INK;
        g.lineWidth = 3.4;
        g.beginPath();
        g.moveTo(14, 0);
        g.lineTo(-13, 0);
        g.moveTo(-3, -10);
        g.lineTo(-13, 0);
        g.lineTo(-3, 10);
        g.stroke();
        g.restore();
        continue;
      }
      box(g, c, o, 3);
      g.save();
      g.clip(c);
      dots(g, -KR, -KR, KR, KR, (x, y) => clamp((y * 0.92 + x * 0.3) / KR - 0.34) * 1.2, 4.8, 2.2);
      g.restore();
      edge(g, c, 3);
      const D = [];
      put(D, p.n, 0, 0, 34, { e: 0 });
      letters(g, D);
      g.restore();
    }
    this.slots.forEach((s, i) => {
      const [x, y] = this._slot(i);
      g.beginPath();
      g.arc(x, y, 9.5, 0, TAU);
      if (this.boom) {
        g.strokeStyle = PAPER;
        g.lineWidth = 11;
        g.stroke();
      }
      g.fillStyle = PAPER;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = INK;
      g.stroke();
      const z = Math.max(0, s.z.x);
      if (z > 0.03) {
        g.fillStyle = INK;
        g.beginPath();
        g.arc(x, y, 9.5 * Math.min(z, 1.5), 0, TAU);
        g.fill();
      }
    });
    g.restore();
    g.fillStyle = INK;
    for (const d of this.falls) {
      const v = Math.hypot(d.vx, d.vy),
        k = clamp(v / 900) * 0.35,
        a = Math.atan2(d.vy, d.vx);
      g.save();
      g.translate(d.x, d.y);
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, 9 * (1 + k), 9 * (1 - k), 0, 0, TAU);
      g.fill();
      g.restore();
    }
    this.standing();
    this.loose();
    this.marks('ticks', 'star');
  }
}
define('loud-keypad', LoudKeypad);
})();

/* === bell === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
// uses: art=riL,riR,n1,n2,burst,chip,puff snd=rin,key,pop,whoosh,thud,switch,boom
// \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 loud-bell \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
// One message is one \u30ea\u30f3. The letters land on the bell and stay there until you look, so ten messages is a heap. Press it and the heap goes flying.
// ring(n) adds messages, count reads or sets them, clear() marks them read. Fires `open` with detail.count, the number that were waiting.
knobs({
  one: { value: 74, min: 40, max: 100, step: 2, group: 'Word', label: 'Letter size, one message' },
  many: { value: 41, min: 24, max: 56, step: 1, group: 'Word', label: 'Letter size, a heap' },
  gap: { value: 0.11, min: 0.05, max: 0.3, step: 0.01, group: 'Motion', label: 'Time between dings' },
  sway: { value: 1, min: 0, max: 2.5, step: 0.05, group: 'Motion', label: 'How much the heap sways' },
});
const BW = 132,
  BH = 112,
  HEAP = 20;
// a heap of n letters: rows from the bottom, straight at first, then narrowing
const heap = (n) => {
  const r = [];
  for (const cap of [4, 4, 4, 3, 3, 2]) {
    if (n <= 0) break;
    r.push(Math.min(cap, n));
    n -= cap;
  }
  return r;
};
const BELL = new Path2D('M-27 15C-20 9-19 1-19-9C-19-22-11-30 0-30C11-30 19-22 19-9C19 1 20 9 27 15Z');
class LoudBell extends Stage {
  static css = `:host{width:${BW}px;height:${BH}px}button{position:absolute;inset:0;width:100%;height:100%;border-radius:30px;z-index:1}button:focus-visible{outline:3px solid ${INK};outline-offset:8px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [300, 380, 300, 190];
  html() {
    return `<button type="button"></button><span class="vh" role="status"></span>`;
  }
  setup() {
    this.btn = this.$('button');
    this.say = this.$('[role=status]');
    this.n = 0;
    this.q = 0;
    this.next = 0;
    this.L = [];
    this.off = this.spring(4.8, 1200, 46);
    this.z = this.spring(1, 560, 16);
    this.sink = this.spring(0, 300, 13);
    this.sag = this.spring(0, 260, 12);
    this.lean = this.spring(0, 70, 4.6);
    this.a = this.spring(0, 210, 3.6);
    this.c = this.spring(0, 150, 3);
    this.badge = this.spring(0, 620, 17);
    this.h = this.spring(T.one, 200, 22);
    this.rope = new Rope(0, BW, 28, 2600, 17, 1300);
    this.side = 1;
    const k = Math.max(0, Math.round(+this.attr('count', 0)) || 0);
    if (k) {
      this._put(k);
    }
    this._label();
    const b = this.btn,
      up = () => {
        this.off.to = 4.8;
        go(this);
      };
    b.addEventListener('pointerdown', (e) => {
      if (!e.button) {
        this.off.to = 0.8;
        this.z.to = 0.96;
        go(this);
      }
    });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave'])
      b.addEventListener(t, () => {
        this.z.to = 1;
        up();
      });
    b.addEventListener('click', () => {
      wake();
      this.clear(true);
    });
  }
  sized() {
    this.rope.span(0, this.W);
  }
  get count() {
    return this.n + this.q;
  }
  set count(v) {
    v = Math.max(0, Math.round(v));
    if (v > this.count) this.ring(v - this.count);
    else if (!v) this.clear();
    else if (v < this.count) {
      this.q = 0;
      this.n = v;
      while (this.L.length > Math.min(v * 2, HEAP)) this._off(this.L.pop(), 1);
      if (v * 2 < HEAP) this._aim();
      this._label();
      this._tell();
      go(this);
    }
  }
  _label() {
    this.btn.setAttribute('aria-label', this.n ? `Notifications, ${this.n} unread` : 'Notifications');
  }
  ring(n = 1) {
    this.q += n;
    if (this.q === n) this.next = 0;
    if (calm.matches) {
      this._put(this.q);
      this.q = 0;
      play('rin', 0.6);
    }
    this._tell();
    go(this);
  }
  _tell() {
    clearTimeout(this.tm);
    this.tm = setTimeout(() => {
      this.say.textContent = this.count ? `${this.count} unread` : '';
    }, 900);
  }
  _out() {
    clearTimeout(this.tm);
  }
  // straight into place, no flight
  _put(k) {
    this.n += k;
    while (this.L.length < Math.min(this.n * 2, HEAP)) this.L.push(this._new(true));
    this._aim();
    for (const l of this.L) {
      l.x.x = l.x.to;
      l.y.x = l.y.to;
    }
    this.h.x = this.h.to;
    this.sag.x = this.sag.to;
    this.badge.to = this.badge.x = 1;
    this._label();
  }
  _new(down) {
    const i = this.L.length;
    return {
      i,
      g: i & 1 ? 'n' : 'ri',
      down,
      t: down ? 1 : -(i & 1) * 0.06,
      dur: 0.4 + rnd(0, 0.05),
      x: new Spring(this.W / 2, 240, 20),
      y: new Spring(0, 260, 21),
      ox: new Spring(0, 330, 13),
      oy: new Spring(0, 420, 15),
      r: new Spring(down ? rnd(-0.2, 0.2) : 0, 190, 9),
      sq: new Spring(1, 560, 15),
      tilt: rnd(-0.17, 0.17),
    };
  }
  // everyone's place in the heap; they shuffle along as more arrive
  _aim() {
    const n = this.L.length,
      h = (n <= 2 ? T.one : lerp(T.many + 7, T.many, clamp((n - 4) / 8))) * T.word,
      rows = heap(n);
    this.h.to = h;
    let i = 0;
    rows.forEach((k, j) => {
      for (let c = 0; c < k; c++, i++) {
        const l = this.L[i];
        l.row = j;
        l.x.to = this.W / 2 + (c - (k - 1) / 2) * h * 0.81 + (j ? l.tilt * h * 0.6 : 0);
        l.y.to = -h * (0.47 + j * 0.8);
      }
    });
    this.sag.to = Math.min(9, n * 0.42) * LV(0.5, 1.1);
    this.lean.to = rows.length > 3 ? (rows.length - 3) * 2.6 * T.sway : 0;
  }
  _ding(add = 1) {
    this.n += add;
    const s = (this.side = -this.side),
      W = this.W;
    play(
      'rin',
      lerp(0.75, 0.5, clamp(this.q / 6)),
      [1, 0.94, 1.06, 0.97, 1.1, 0.92, 1.03][(this.dings = (this.dings || 0) + 1) % 7],
    );
    this.a.v += s * 7.5;
    this.c.v -= s * 5;
    this.badge.to = 1;
    this.badge.v += 9;
    this.mark('arcs', { x: W / 2, y: BH / 2 + 2, rx: 48, ry: 40, life: 0.3 });
    if (this.L.length < HEAP) {
      const a = this._new(),
        b = (this.L.push(a), this._new());
      this.L.push(b);
      this._aim();
      for (const l of [a, b]) {
        l.x.x = l.x.to;
        l.y.x = l.y.to;
      }
    } else {
      for (const [g, u] of [
        ['ri', s],
        ['n', s * 1.5],
      ])
        this.toss(g, W / 2 + u * 14, -this._tall() + 20, this.h.x, u * 190, -430, u * 6, { life: 0.8, pop: true });
      this.lean.v += s * 60 * T.sway;
      for (const l of this.L) l.oy.v += rnd(-60, 90);
      play('key', 0.3, 1.1);
    }
    this._label();
  }
  _tall() {
    return heap(this.L.length).length * this.h.x * 0.8;
  }
  _land(l) {
    l.down = true;
    const L = LV(0.35, 1.2);
    l.sq.x = 0.62;
    l.r.x = 0;
    l.r.v = l.tilt * 30;
    const x = l.x.x,
      y = l.y.x;
    this.rope.kick(clamp(x, 10, this.W - 10), lerp(300, 150, clamp(l.row / 3)), 26);
    this.sink.v += 34 * L;
    this.lean.v += (x - this.W / 2) * 0.5 * (1 + l.row) * T.sway * L;
    play('key', 0.22, lerp(0.9, 1.5, clamp(l.row / 5)) + (l.i & 1) * 0.1);
    for (const o of this.L)
      if (o !== l && o.down) {
        const dx = o.x.x - x,
          dy = o.y.x - y,
          d = Math.hypot(dx, dy) || 1;
        if (d < this.h.x * 2.2) {
          const v = 150 * (this.h.x / d) * L;
          o.ox.v += (dx / d) * v;
          o.oy.v += (dy / d) * v;
          o.r.v += (dx / d) * 3;
          o.sq.v -= 1.5;
        }
      }
    if (l.i < 2) this.puff(x + (l.i ? 22 : -22), -4, l.i ? 60 : -60, -10, 20);
  }
  _off(l, k) {
    if (!l.down && l.t < 0) return;
    const [x, y] = this._pos(l),
      u = (x - this.W / 2) / (this.W / 2);
    this.toss(
      l.g,
      x,
      y + this.h.x / 2,
      this.h.x,
      (u * 330 + rnd(-120, 120)) * k,
      (-430 - rnd(0, 330) - Math.abs(y) * 1.2) * k,
      u * 7 + rnd(-5, 5),
      { life: rnd(0.75, 1.1) },
    );
  }
  clear(user) {
    const was = this.n + this.q,
      many = clamp(this.L.length / HEAP),
      W = this.W;
    this.q = 0;
    this.n = 0;
    for (const l of this.L) this._off(l, lerp(0.75, 1.15, many));
    this.L = [];
    this.sag.to = 0;
    this.lean.to = 0;
    this.badge.to = 0;
    this._label();
    clearTimeout(this.tm);
    this.say.textContent = '';
    if (was) {
      play('pop', 0.5, lerp(1.2, 0.8, many));
      play('whoosh', lerp(0.25, 0.7, many), lerp(1.3, 0.95, many));
      if (!calm.matches) {
        this.rope.kick(W / 2, -lerp(200, 620, many), 50);
        this.sag.v -= 160 * many;
        this.sink.v -= 150 * many;
        this.a.v += this.side * lerp(5, 11, many);
        this.c.v -= this.side * 7;
        if (many > 0.7) {
          play('boom', 0.55, 1.15);
          this.burst(W / 2 + 26, -70, 0.56, 0.07);
        } else
          this.mark('ticks', {
            x: W / 2,
            y: 10,
            r: 50,
            len: 16,
            set: [
              [-2.3, 0.9, 4.5],
              [-1.9, 1.1, 5],
              [-1.24, 1.1, 5],
              [-0.84, 0.9, 4.5],
            ],
          });
        for (const s of [-1, 1]) this.puff(W / 2 + s * 46, -6, s * 130, -40, lerp(22, 46, many));
      }
    } else if (user) {
      play('switch', 0.3, 1.2);
      if (!calm.matches) {
        this.a.v += this.side * 3;
        this.c.v -= this.side * 2;
      }
    }
    if (user) this.emit('open', { count: was });
    go(this);
  }
  _top(x) {
    const k = clamp(x / this.W);
    return this.rope.at(clamp(x, 0, this.W)) + this.sag.x * Math.sin(k * Math.PI);
  }
  // where a letter is now: in flight along an arc, or in its place, moved by whatever is shaking the heap
  _pos(l) {
    const lx = l.x.x,
      ly = l.y.x;
    if (!l.down) {
      const u = clamp(l.t / l.dur),
        x0 = this.W / 2 + (l.i & 1 ? 10 : -10),
        y0 = 40,
        A = 74 + this._tall() * 0.75;
      return [lerp(x0, lx, u), lerp(y0, ly, u) - 4 * A * u * (1 - u), u];
    }
    const q = Math.max(0, -ly) / 100;
    return [lx + l.ox.x + this.lean.x * q ** 1.5, ly + l.oy.x + this._top(lx) * 0.85, 1];
  }
  step(dt) {
    let busy = this.rope.step(dt);
    if (this.q > 0) {
      busy = true;
      if ((this.next -= dt) <= 0) {
        const k = Math.ceil(this.q / 10);
        this.q -= k;
        this._ding(k);
        this.next = T.gap;
      }
    }
    for (const l of this.L) {
      if (!l.down) {
        busy = true;
        l.t += dt;
        if (l.t >= l.dur) this._land(l);
      }
      for (const s of [l.x, l.y, l.ox, l.oy, l.r, l.sq]) {
        s.step(dt);
        if (!s.still) busy = true;
      }
      if (l.down) l.r.to = l.tilt;
    }
    return busy;
  }
  paint(g) {
    const W = this.W,
      H = BH,
      o = this.off.x,
      dy = this.sink.x * 0.3 + (4.8 - o);
    this.marks('puff');
    g.save();
    g.translate(W / 2 + (4.8 - o), H + dy);
    g.scale(1 + (1 - this.z.x) * 0.6, this.z.x);
    g.translate(-W / 2, -H);
    const top = (x) => this._top(x),
      p = slab(0, 0, W, H, 30, top, (x) => this._top(x) * 0.15);
    if (this.boom) {
      g.strokeStyle = PAPER;
      g.lineWidth = 13;
      g.stroke(p);
    }
    box(g, p, Math.max(0, o));
    g.save();
    g.clip(p);
    dots(g, 0, 0, W, H + 20, (x, y) => clamp((y / H + (x / W) * 0.22 - 0.86) * 3));
    g.restore();
    edge(g, p);
    const a = clamp(this.a.x, -0.75, 0.75),
      c = clamp(this.c.x, -0.6, 0.6);
    g.translate(W / 2, 20 + this._top(W / 2) * 0.6);
    g.rotate(a);
    g.scale(1.2, 1.2);
    g.translate(0, 34);
    g.save();
    g.translate(0, -30);
    g.rotate(c * 0.8);
    g.beginPath();
    g.arc(0, 50, 7, 0, TAU);
    g.fillStyle = INK;
    g.fill();
    g.restore();
    g.beginPath();
    g.arc(0, -32, 4.6, 0, TAU);
    g.fill();
    box(g, BELL, 3, 3.2);
    g.save();
    g.clip(BELL);
    dots(g, -30, -34, 30, 18, (x, y) => clamp((x * 0.8 + y * 0.4) / 18 - 0.15) * 1.1, 4.4, 2.1);
    g.restore();
    edge(g, BELL, 3.4);
    g.restore();
    this.marks('arcs');
    const M = [],
      h = this.h.x;
    for (const l of this.L) {
      if (l.t < 0) continue;
      const [x, y, u] = this._pos(l),
        z = l.down ? 1 : lerp(0.35, 1, out(clamp(u * 2.4))),
        spin = l.down ? l.r.x + (this.lean.x * 0.006 * Math.max(0, -l.y.x)) / 60 : (l.i & 1 ? 1 : -1) * (1 - u) * 2.2;
      put(M, l.g, x, y + dy * 0.8 + (l.down ? (1 - l.sq.x) * h * 0.4 : 0), h * z, {
        r: spin,
        sy: l.sq.x,
        sx: 1 + (1 - l.sq.x) * 0.5,
        y: 0.7,
      });
    }
    if (M.length) letters(g, M, 4.5);
    const b = this.badge.x;
    if (b > 0.05) {
      const s = this.n > 99 ? '99+' : String((this.shown = this.n || this.shown || '')),
        w = Math.max(28, 15 + s.length * 9.5);
      g.save();
      g.translate(W - 5, 21 + dy);
      g.scale(b, b);
      const r = slab(-w / 2, -14, w, 28, 14);
      g.strokeStyle = PAPER;
      g.lineWidth = 7;
      g.stroke(r);
      g.fillStyle = INK;
      g.fill(r);
      g.fillStyle = T.flat;
      g.font = `800 16px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(s, 0, 1);
      g.restore();
    }
    this.loose();
    this.marks('ticks');
  }
}
define('loud-bell', LoudBell);
})();

/* === copy === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudCopy extends Stage {
  static css = `:host{width:200px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 14px}`;
  bleed = [240, 220, 240, 140];
  html() { return '<button type="button"><span class="t"><slot>Copy</slot></span></button>'; }
  setup() {
    this.btn = this.$('button'); this.txt = this.$('.t');
    this.off = this.spring(4.4, 900, 34); this.pop = this.spring(1, 450, 14);
    this.rope = new Rope(0, 200, 28, 3000, 20, 1500);
    this.tone = this.spring(0, 180, 18); this.copied = 0; this.orig = this.textContent.trim() || 'Copy';
    this.btn.addEventListener('pointerdown', () => { wake(); this.off.to = 0.8; go(this); });
    for (const k of ['pointerup','pointerleave','pointercancel']) this.btn.addEventListener(k, () => { this.off.to = 4.4; go(this); });
    this.btn.addEventListener('click', async () => {
      wake();
      const val = this.attr('text', this.orig);
      try { await navigator.clipboard.writeText(val); } catch {}
      this.copied = 1.3; this.tone.x = 1; this.tone.to = 0; this.pop.v += 2.6;
      this.rope.kick(this.W / 2, 520, 42);
      if (this.txt) this.txt.textContent = 'Copied!';
      play('snap', 0.85, 1.05); play('kira', 0.45, 1.15);
      this.mark('star', { x: this.W - 14, y: -6, s: 19 });
      this.mark('ticks', { x: this.W / 2, y: 2, r: 44, len: 18, w: 0.9 });
      this.chips(this.W / 2, 4, 4, 0.7, 0.6);
      this.st.length = 0;
      const h = 58 * T.word, r = row(['pa','chi','tu'], h, -0.05);
      r.forEach((q, i) => this.stand(q.g, this.W / 2 + q.x - r.w / 2, 2, h, { delay: i * 0.04, from: [0, -130], tilt: [-0.06, 0, 0.06][i], bend: (x) => this.rope.at(x) }));
      setTimeout(() => { for (const s of [...this.st]) this.throw(s, rnd(-130, 130), -420, rnd(-4, 4)); }, 460);
      this.emit('copy', { text: val });
      go(this);
    });
  }
  sized() { this.rope.span(0, this.W); }
  step(dt) {
    if (this.copied > 0 && (this.copied -= dt) <= 0) this.txt.textContent = this.orig;
    return this.rope.step(dt) || this.copied > 0;
  }
  paint(g) {
    const W = this.W, off = this.off.x, dx = 4.4 - off, dy = 4.4 - off;
    g.save(); g.translate(W / 2 + dx, 27 + dy); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 16, (x) => this.rope.at(x));
    box(g, p, off);
    if (this.tone.x > 0.04) { g.save(); g.clip(p); g.fillStyle = T.flat; g.globalAlpha = clamp(this.tone.x * 0.85); g.fill(p); dots(g, 0, 0, W, 54, (x, y) => this.tone.x * (y / 54)); g.restore(); }
    edge(g, p); g.restore();
    this.standing(); this.loose(); this.marks('star', 'ticks');
  }
}
define('loud-copy', LoudCopy);
})();

/* === hold-confirm === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudHoldConfirm extends Stage {
  static css = `:host{width:220px;height:56px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:18px;display:grid;place-items:center}`;
  bleed = [260, 260, 260, 160];
  html() { return '<button type="button"><span class="t"><slot>Hold to Fire</slot></span></button>'; }
  setup() {
    this.btn = this.$('button'); this.txt = this.$('.t'); this.base = this.textContent.trim() || 'Hold to Fire';
    this.p = 0; this.held = false; this.done = 0; this.lastLabel = '';
    this.pop = this.spring(1, 460, 14); this.rope = new Rope(0, 220, 30, 2800, 19, 1400);
    const setLbl = (s) => { if (this.lastLabel !== s) { this.lastLabel = s; this.txt.textContent = s; } };
    this._setLbl = setLbl;
    const down = (e) => {
      if (e.button && e.button !== 0) return;
      wake(); this.held = true; this.done = 0; this.holdStart = performance.now();
      try { if (e.pointerId !== undefined) this.btn.setPointerCapture(e.pointerId); } catch {}
      this.emit('hold', { started: true }); go(this);
    };
    const up = (e) => {
      if (!this.held) return;
      this.held = false;
      try { if (e?.pointerId !== undefined) this.btn.releasePointerCapture(e.pointerId); } catch {}
      go(this);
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
  sized() { this.rope.span(0, this.W); }
  _fire() {
    this.done = 1.2; this.p = 0; this.held = false; this.pop.v += 3.6;
    this.rope.kick(this.W / 2, 760, 48);
    play('boom', 0.9, 1); play('don', 0.75, 1.05);
    this.burst(this.W / 2, 28, (this.W + 240) / 1000);
    this.puff(-8, 44, -60, -20, 44); this.puff(this.W + 8, 44, 60, -20, 44);
    this.chips(this.W / 2, 10, 9, 0.95, 0.85);
    this.mark('word', { g: ['do','n','e'], x: this.W / 2, y: -12, h: 72 * T.word, vx: 0, rot: -0.04, life: 0.65 });
    this._setLbl('SMASHED!');
    this.emit('confirm', { fired: true });
  }
  step(dt) {
    if (this.held) {
      this.p = clamp((performance.now() - (this.holdStart || performance.now())) / 900);
      this.tremble = this.p * 2.5;
      this._setLbl(Math.round(this.p * 100) + '%');
      if (this.p >= 1) this._fire();
    } else {
      this.p = Math.max(0, this.p - dt * 2.4); this.tremble = 0;
      if (this.done <= 0) this._setLbl(this.base);
    }
    if (this.done > 0) { this.done = Math.max(0, this.done - dt); if (this.done === 0) this._setLbl(this.base); }
    return this.rope.step(dt) || this.held || this.p > 0 || this.done > 0;
  }
  paint(g) {
    const W = this.W, j = this.held ? this.p * 2.2 : 0, t = Loud.clock;
    g.save(); g.translate(W / 2 + Math.sin(t * 77) * j, 28 + Math.cos(t * 63) * j); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -28);
    const p = slab(0, 0, W, 56, 18, (x) => this.rope.at(x));
    box(g, p, this.held ? 1.8 : 4.6);
    if (this.p > 0.01 || this.done > 0) {
      g.save(); g.clip(p);
      g.fillStyle = T.flat; g.fillRect(0, 0, W * (this.done > 0 ? 1 : this.p), 56);
      dots(g, 0, 0, W * (this.done > 0 ? 1 : this.p), 56, (x, y) => 0.78 * (y / 56 + 0.15));
      g.restore();
    }
    edge(g, p); g.restore();
    this.marks('puff', 'word'); this.loose();
  }
}
define('loud-hold-confirm', LoudHoldConfirm);
})();

/* === split-btn === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudSplitBtn extends Stage {
  static css = `:host{width:236px;height:52px}.wrap{position:relative;z-index:2;display:grid;grid-template-columns:1fr 48px;height:52px}.main,.arr{height:52px;font-weight:800;font-size:15px}.arr{border-left:3px solid ${INK}}.menu{position:absolute;left:0;right:0;top:60px;background:${PAPER};border:3px solid ${INK};border-radius:14px;box-shadow:4px 4px 0 ${T.flat};padding:5px;display:grid;gap:3px;z-index:40}.menu[hidden]{display:none}.it{padding:8px 10px;border-radius:9px;text-align:left;font-weight:700;font-size:14px}.it:hover{background:${T.flat}}`;
  bleed = [180, 140, 180, 220];
  html() {
    return '<div class="wrap"><button class="main" type="button" id="go">Publish</button><button class="arr" type="button" id="tg" aria-label="Options">&#9662;</button><div class="menu" id="m" hidden><button class="it" type="button">Publish live</button><button class="it" type="button">Save draft</button><button class="it" type="button">Schedule</button></div></div>';
  }
  setup() {
    this.open = false; this.pop = this.spring(1, 480, 15); this.rope = new Rope(0, 236, 28, 3000, 20, 1500);
    const m = this.$('#m'), goBtn = this.$('#go');
    goBtn.addEventListener('click', () => { wake(); this.pop.v += 2.5; this.rope.kick(90, 480, 44); play('don', 0.65, 1.05); this.mark('word', { g: ['do','n','e'], x: 90, y: -8, h: 52 * T.word, vx: 0, life: 0.5 }); this.emit('action', { label: goBtn.textContent }); go(this); });
    this.$('#tg').addEventListener('click', () => { wake(); this.open = !this.open; m.hidden = !this.open; m.style.boxShadow = '4px 4px 0 ' + T.flat; play('paka', 0.65, this.open ? 1 : 1.15); this.mark('ticks', { x: this.W - 24, y: 26, r: 30, len: 14, w: 0.8 }); this.emit('toggle', { open: this.open }); go(this); });
    this.root.querySelectorAll('.it').forEach((b) => b.addEventListener('click', () => { goBtn.textContent = b.textContent; this.open = false; m.hidden = true; play('switch', 0.6, 1.1); this.emit('select', { label: b.textContent }); go(this); }));
    this._off = (e) => { if (!e.composedPath().includes(this)) { this.open = false; m.hidden = true; } };
  }
  _in() { document.addEventListener('pointerdown', this._off, true); }
  _out() { document.removeEventListener('pointerdown', this._off, true); }
  sized() { this.rope.span(0, this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x));
    box(g, p, 4.4);
    g.save(); g.clip(p); dots(g, 0, 0, W, 52, (x, y) => 0.35 * (y / 52)); g.restore();
    edge(g, p); g.restore();
    this.marks('word', 'ticks');
  }
}
define('loud-split-btn', LoudSplitBtn);
})();

/* === fab === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudFab extends Stage {
  static css = `:host{width:190px;height:86px;display:inline-flex;align-items:center;justify-content:center}.core{position:relative;z-index:3;width:58px;height:58px;border-radius:50%;font-size:26px;font-weight:900;display:grid;place-items:center}.orb{position:absolute;z-index:2;width:40px;height:40px;border-radius:50%;background:${PAPER};border:3px solid ${INK};box-shadow:3px 3px 0 ${T.flat};font-size:13px;font-weight:800;display:grid;place-items:center;transition:transform .26s cubic-bezier(.25,1.55,.4,1),opacity .18s;opacity:0;pointer-events:none}.orb.on{opacity:1;pointer-events:auto}`;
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
      wake(); this.open = !this.open; this.pop.v += 3;
      play(this.open ? 'pop' : 'swish', 0.75, this.open ? 1 : 1.15);
      this.mark('ticks', { x: this.W / 2, y: 43, r: 42, len: 16, w: 0.85 });
      if (this.open) this.mark('word', { g: ['po','n'], x: this.W / 2, y: -12, h: 48 * T.word, vx: 0, life: 0.45 });
      draw(); this.emit('toggle', { open: this.open }); go(this);
    });
    orbs.forEach((o) => o.addEventListener('click', () => {
      play('kira', 0.65, 1.1); this.mark('star', { x: this.W / 2, y: 12, s: 18 });
      this.open = false; draw(); this.emit('pick', { action: o.dataset.a }); go(this);
    }));
  }
  paint(g) {
    const cx = this.W / 2, cy = 43, r = 29 * this.pop.x;
    const p = slab(cx - r, cy - r, r * 2, r * 2, r);
    box(g, p, 4.4);
    g.save(); g.clip(p); if (this.open) { g.fillStyle = T.flat; g.fill(p); } dots(g, cx - r, cy - r, cx + r, cy + r, (x, y) => 0.45 * ((y - (cy - r)) / (r * 2))); g.restore();
    edge(g, p);
    this.marks('ticks', 'word', 'star');
  }
}
define('loud-fab', LoudFab);
})();

/* === undo-btn === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudUndoBtn extends Stage {
  static css = `:host{width:170px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:16px}`;
  bleed = [220, 140, 220, 130];
  html() { return '<button type="button"><span class="t">&#8634; Undo <span id="n">3</span></span></button>'; }
  setup() {
    this.left = 3; this.off = this.spring(4.2, 900, 32); this.sh = this.spring(0, 620, 18);
    this.$('button').addEventListener('click', () => {
      wake();
      if (this.left <= 0) this.left = 3; else this.left--;
      this.$('#n').textContent = this.left;
      this.sh.x = -14; this.sh.to = 0;
      play('whoosh', 0.72, 1.15);
      this.mark('line', { x: 10, y: 18, dir: -1, len: 90, w: 4 });
      this.mark('line', { x: 16, y: 34, dir: -1, len: 70, w: 3.2 });
      this.toss('re', this.W / 2, 18, 42, -240, -260, -7);
      this.emit('undo', { remaining: this.left }); go(this);
    });
  }
  paint(g) {
    const W = this.W, dx = this.sh.x;
    const p = slab(dx, 0, W, 52, 16);
    box(g, p, this.off.x); edge(g, p);
    this.marks('line'); this.loose();
  }
}
define('loud-undo-btn', LoudUndoBtn);
})();

/* === download === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudDownload extends Stage {
  static css = `:host{width:210px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:grid;place-items:center}`;
  bleed = [220, 180, 220, 150];
  html() { return '<button type="button"><span class="t" id="tx">&#8595; Download</span></button>'; }
  setup() {
    this.p = 0; this.run = false; this.pop = this.spring(1, 460, 15); this.rope = new Rope(0, 210, 26, 2800, 19, 1400);
    this.$('button').addEventListener('click', () => {
      if (this.run) return;
      wake(); this.run = true; this.p = 0; play('whoosh', 0.55, 0.9); go(this);
    });
  }
  sized() { this.rope.span(0, this.W); }
  step(dt) {
    if (!this.run) return this.rope.step(dt);
    this.p = Math.min(1, this.p + dt * 0.92);
    this.$('#tx').textContent = Math.round(this.p * 100) + '%';
    if (this.p >= 1) {
      this.run = false; this.pop.v += 2.8; this.rope.kick(this.W / 2, 540, 46);
      this.$('#tx').textContent = 'Saved!';
      play('pinpon', 0.65, 1.05); this.mark('star', { x: this.W - 14, y: -4, s: 18 });
      this.chips(this.W / 2, 46, 5, 0.6, 0.65);
      this.emit('complete', { saved: true });
      setTimeout(() => { if (!this.run) this.$('#tx').textContent = '\u2193 Download'; }, 1300);
    }
    return this.rope.step(dt) || this.run;
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 27); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 16, undefined, (x) => this.rope.at(x));
    box(g, p, 4.4);
    if (this.p > 0.01) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fillRect(0, 0, W * this.p, 54); dots(g, 0, 0, W * this.p, 54, (x, y) => 0.72 * (y / 54)); g.restore(); }
    edge(g, p); g.restore();
    this.marks('star'); this.loose();
  }
}
define('loud-download', LoudDownload);
})();

/* === share === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudShare extends Stage {
  static css = `:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:grid;place-items:center}`;
  bleed = [220, 200, 220, 150];
  html() { return '<button type="button"><span class="t" id="tx"><slot>Share Link</slot></span></button>'; }
  setup() {
    this.pop = this.spring(1, 500, 14);
    this.$('button').addEventListener('click', async () => {
      wake();
      const url = this.attr('url', location.href);
      try { await navigator.clipboard.writeText(url); } catch {}
      this.pop.v += 3.2; play('pop', 0.75, 1.0); play('kira', 0.5, 1.2);
      this.mark('ticks', { x: this.W / 2, y: 26, r: 52, len: 20, w: 0.9 });
      this.mark('star', { x: 14, y: -4, s: 16 }); this.mark('star', { x: this.W - 14, y: -6, s: 18 });
      this.mark('word', { g: ['ba','n','e'], x: this.W / 2, y: -14, h: 56 * T.word, vx: 0, life: 0.52 });
      const tx = this.$('#tx'); const old = tx.textContent; tx.textContent = 'Link Copied!';
      setTimeout(() => { tx.textContent = old; }, 1200);
      this.emit('share', { url }); go(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16);
    box(g, p, 4.4); edge(g, p); g.restore();
    this.marks('ticks', 'star', 'word');
  }
}
define('loud-share', LoudShare);
})();

/* === refresh === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudRefresh extends Stage {
  static css = `:host{width:64px;height:64px}button{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font-size:26px;font-weight:900}`;
  bleed = [150, 150, 150, 150];
  html() { return '<button type="button" aria-label="Reload"><span id="ic" style="display:inline-block;transition:transform .48s cubic-bezier(.25,1.5,.4,1)">&#8635;</span></button>'; }
  setup() {
    this.rot = 0; this.pop = this.spring(1, 500, 14);
    this.$('button').addEventListener('click', () => {
      wake(); this.rot += 360; this.$('#ic').style.transform = `rotate(${this.rot}deg)`;
      this.pop.v += 3; play('swish', 0.72, 1.05); setTimeout(() => play('rin', 0.45, 1.2), 260);
      this.mark('arcs', { x: 32, y: 32, rx: 42, ry: 34 });
      this.mark('star', { x: 56, y: 4, s: 15 });
      this.emit('refresh', { count: this.rot / 360 }); go(this);
    });
  }
  paint(g) {
    const r = 30 * this.pop.x;
    const p = slab(32 - r, 32 - r, r * 2, r * 2, r);
    box(g, p, 4.2); g.save(); g.clip(p); dots(g, 2, 2, 62, 62, (x, y) => 0.42 * (y / 62)); g.restore(); edge(g, p);
    this.marks('arcs', 'star');
  }
}
define('loud-refresh', LoudRefresh);
})();

/* === bookmark === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudBookmark extends Stage {
  static css = `:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:16px}`;
  bleed = [190, 170, 190, 130];
  html() { return '<button type="button" aria-pressed="false"><span class="t" id="tx">&#9734; Save Note</span></button>'; }
  setup() {
    this.on = false; this.fill = this.spring(0, 260, 20); this.sq = this.spring(1, 520, 14);
    this.$('button').addEventListener('click', (e) => {
      wake(); this.on = !this.on; this.fill.to = this.on ? 1 : 0; this.sq.x = 0.78;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      this.$('#tx').textContent = (this.on ? '\u2605 Saved' : '\u2606 Save Note');
      play(this.on ? 'switch' : 'drop', 0.7, this.on ? 0.95 : 1.15);
      if (this.on) { this.mark('star', { x: 24, y: -4, s: 17 }); this.chips(this.W / 2, 4, 4, 0.5, 0.55); }
      this.emit('change', { saved: this.on }); go(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(1 + (1 - this.sq.x) * 0.2, this.sq.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16);
    box(g, p, 4.4);
    if (this.fill.x > 0.02) { g.save(); g.clip(p); g.fillStyle = T.flat; g.globalAlpha = clamp(this.fill.x); g.fill(p); dots(g, 0, 0, W, 52, (x, y) => this.fill.x * 0.55 * (y / 52)); g.restore(); }
    edge(g, p); g.restore();
    this.marks('star'); this.loose();
  }
}
define('loud-bookmark', LoudBookmark);
})();

/* === upvote === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudUpvote extends Stage {
  static css = `:host{width:136px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;font-variant-numeric:tabular-nums}`;
  bleed = [150, 170, 150, 120];
  html() { return '<button type="button" aria-pressed="false"><span class="t">&#9650; <span id="n">42</span></span></button>'; }
  setup() {
    this.on = false; this.n = Number(this.attr('value', 42)); this.$('#n').textContent = this.n;
    this.hop = this.spring(0, 560, 15);
    this.$('button').addEventListener('click', (e) => {
      wake(); this.on = !this.on; this.n += this.on ? 1 : -1;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      this.$('#n').textContent = this.n;
      this.hop.v = this.on ? -280 : 120;
      play(this.on ? 'poko' : 'drop', 0.72, this.on ? 1.1 : 0.9);
      if (this.on) this.mark('star', { x: this.W / 2, y: -10, s: 16 });
      this.emit('vote', { count: this.n, voted: this.on }); go(this);
    });
  }
  paint(g) {
    const W = this.W, dy = this.hop.x * 0.08;
    const p = slab(0, dy, W, 52, 16);
    box(g, p, 4.2);
    if (this.on) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, 0, W, 52, (x, y) => 0.48 * (y / 52)); g.restore(); }
    edge(g, p); this.marks('star');
  }
}
define('loud-upvote', LoudUpvote);
})();

/* === search === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudSearch extends Stage {
  static css = `:host{width:290px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:36px 1fr 40px;align-items:center;height:52px;padding:0 6px}input{height:40px;font-size:15px;font-weight:700;padding:0 4px}.cl{width:34px;height:34px;border-radius:50%;font-weight:900;font-size:16px}.cl[hidden]{display:none}`;
  bleed = [160, 140, 160, 120];
  html() { return '<div class="row"><span style="text-align:center;font-weight:900">&#9906;</span><input type="search" id="q" placeholder="' + this.safe('placeholder', 'Search...') + '"><button class="cl" id="cl" type="button" hidden>&#215;</button></div>'; }
  setup() {
    this.rope = new Rope(0, 290, 30, 3000, 20, 1600);
    const q = this.$('#q'), cl = this.$('#cl');
    q.addEventListener('input', () => {
      wake(); cl.hidden = !q.value; this.rope.kick(40 + Math.min(200, q.value.length * 14), 240, 28);
      play('key', 0.45, rnd(0.95, 1.15)); this.emit('input', { value: q.value }); go(this);
    });
    cl.addEventListener('click', () => {
      q.value = ''; cl.hidden = true; q.focus(); this.rope.kick(this.W - 20, 520, 36);
      play('swish', 0.65, 1.2); this.toss('po', this.W - 24, 16, 36, 120, -240, 5);
      this.emit('input', { value: '' }); go(this);
    });
  }
  sized() { this.rope.span(0, this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x));
    box(g, p, 4.2); edge(g, p); this.loose();
  }
}
define('loud-search', LoudSearch);
})();

/* === password === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudPassword extends Stage {
  static css = `:host{width:280px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:1fr 64px;align-items:center;height:52px;padding:0 8px 0 14px}input{font-size:16px;font-weight:700;height:40px}.ey{font-size:13px;font-weight:800;padding:6px 8px;border:2.4px solid ${INK};border-radius:10px;background:${PAPER}}`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="row"><input type="password" id="pw" value="loud9000" aria-label="Password"><button class="ey" id="ey" type="button">Show</button></div>'; }
  setup() {
    this.show = false; this.sh = this.spring(0, 520, 16);
    this.$('#ey').addEventListener('click', () => {
      wake(); this.show = !this.show; this.$('#pw').type = this.show ? 'text' : 'password';
      this.$('#ey').textContent = this.show ? 'Hide' : 'Show';
      this.$('#ey').style.background = this.show ? T.flat : PAPER;
      this.sh.x = 6; this.sh.to = 0; play('paka', 0.65, this.show ? 1.15 : 0.9);
      this.mark('ticks', { x: this.W - 36, y: 26, r: 26, len: 12, w: 0.75 });
      this.emit('toggle', { visible: this.show }); go(this);
    });
  }
  paint(g) {
    const W = this.W, p = slab(0, this.sh.x * 0.4, W, 52, 16);
    box(g, p, 4.2); if (this.show) { g.save(); g.clip(p); dots(g, 0, 0, W, 52, (x, y) => 0.32 * (x / W)); g.restore(); } edge(g, p);
    this.marks('ticks');
  }
}
define('loud-password', LoudPassword);
})();

/* === textarea === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudTextarea extends Stage {
  static css = `:host{width:290px;height:108px}textarea{position:relative;z-index:2;width:100%;height:78px;padding:12px 14px 4px;border:0;background:transparent;font:700 14.5px/1.35 ${FONT};resize:none;outline:none}.cnt{position:relative;z-index:2;text-align:right;font-size:12px;font-weight:800;padding:2px 14px 6px;color:#555}`;
  bleed = [150, 140, 150, 120];
  html() { return '<textarea id="ta" placeholder="Write loud notes...">Drop manga SFX here!</textarea><div class="cnt" id="cn">20 / 160</div>'; }
  setup() {
    this.rope = new Rope(0, 290, 28, 3000, 20, 1500);
    const ta = this.$('#ta'), cn = this.$('#cn');
    ta.addEventListener('input', () => {
      wake(); const n = ta.value.length; cn.textContent = n + ' / 160';
      this.rope.kick(20 + (n * 19) % 240, 220, 34); play('key', 0.42, rnd(0.92, 1.15));
      this.emit('input', { length: n }); go(this);
    });
  }
  sized() { this.rope.span(0, this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 108, 16, (x) => this.rope.at(x));
    box(g, p, 4.4); edge(g, p);
  }
}
define('loud-textarea', LoudTextarea);
})();

/* === otp === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudOtp extends Stage {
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
        play('jan', 0.8, 1); play('pinpon', 0.7, 1.05);
        this.burst(this.W / 2, 27, 0.78); this.mark('star', { x: 16, y: -4, s: 18 }); this.mark('star', { x: this.W - 16, y: -4, s: 18 });
        this.emit('unlock', { code });
      } else {
        this.ok = false; this.bad = 0.5; this.$('#st').textContent = 'Wrong code!';
        play('buzz', 0.7, 1); this.chips(this.W / 2, 52, 6, 0.6, 0.65);
        setTimeout(() => { this.ins.forEach((x) => x.value = ''); this.ins[0].focus(); }, 420);
        this.emit('error', { code });
      }
      go(this);
    };
    this.ins.forEach((el, i) => el.addEventListener('input', () => {
      wake(); el.value = el.value.replace(/[^0-9]/g, '').slice(0, 1);
      play('key', 0.55, 0.95 + i * 0.08);
      if (el.value && this.ins[i + 1]) this.ins[i + 1].focus();
      check(); go(this);
    }));
  }
  step(dt) { if (this.bad > 0) this.bad = Math.max(0, this.bad - dt); return this.bad > 0; }
  paint(g) {
    const W = this.W, bw = (W - 30) / 4, sx = this.bad > 0 ? Math.sin(Loud.clock * 85) * 6 : 0;
    for (let i = 0; i < 4; i++) {
      const p = slab(i * (bw + 10) + sx, 0, bw, 54, 12);
      box(g, p, 3.8);
      if (this.ok) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, 0, W, 54, (x, y) => 0.45 * (y / 54)); g.restore(); }
      edge(g, p);
    }
    this.marks('star'); this.loose();
  }
}
define('loud-otp', LoudOtp);
})();

/* === tags === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudTags extends Stage {
  static css = `:host{width:300px;min-height:56px}.wrap{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;align-items:center}.tg{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border:2.4px solid ${INK};border-radius:999px;background:${T.flat};font-size:13px;font-weight:800;cursor:pointer}.wrap input{flex:1;min-width:72px;font-size:14px;font-weight:700}`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="wrap" id="w"><input id="in" placeholder="Add tag + Enter"></div>'; }
  setup() {
    this.tags = ['comic', 'sfx'];
    const w = this.$('#w'), inp = this.$('#in');
    const draw = () => {
      w.querySelectorAll('.tg').forEach((n) => n.remove());
      this.tags.forEach((t, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tg'; b.textContent = t + ' \u00d7';
        b.style.background = T.flat;
        b.onclick = () => { wake(); this.tags.splice(i, 1); play('swish', 0.6, 1.2); this.chips(60 + i * 44, 18, 3, 0.55, 0.5); draw(); this.emit('change', { tags: this.tags }); go(this); };
        w.insertBefore(b, inp);
      });
      requestAnimationFrame(() => { this._size?.(); go(this); });
    };
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim()) {
        e.preventDefault(); wake(); this.tags.push(inp.value.trim().slice(0, 14)); inp.value = '';
        play('don', 0.55, 1.2); this.mark('ticks', { x: this.W / 2, y: 0, r: 30, len: 12, w: 0.7 }); draw(); this.emit('change', { tags: this.tags }); go(this);
      }
    });
    draw();
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(54, this.HH), 16); box(g, p, 4.2); edge(g, p); this.marks('ticks'); this.loose(); }
}
define('loud-tags', LoudTags);
})();

/* === radio === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudRadio extends Stage {
  static css = `:host{width:220px;height:126px}.ls{position:relative;z-index:2;display:grid;gap:6px}.op{display:flex;align-items:center;gap:12px;height:36px;padding-left:44px;font-weight:800;font-size:15px;text-align:left}`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="ls">' + ['Manga Ink','Speed Lines','Halftone'].map((t, i) => '<button class="op" type="button" data-i="' + i + '" role="radio">' + t + '</button>').join('') + '</div>'; }
  setup() {
    this.sel = 0; this.y = this.spring(18, 420, 22); this.sq = this.spring(1, 560, 14);
    this.root.querySelectorAll('.op').forEach((b) => b.addEventListener('click', () => {
      wake(); this.sel = Number(b.dataset.i); this.y.to = 18 + this.sel * 42; this.sq.x = 0.65;
      play('switch', 0.65, 1.05 + this.sel * 0.08);
      this.mark('ticks', { x: 18, y: 18 + this.sel * 42, r: 22, len: 10, w: 0.7 });
      this.emit('change', { value: this.sel, label: b.textContent }); go(this);
    }));
  }
  paint(g) {
    for (let i = 0; i < 3; i++) {
      const cy = 18 + i * 42, p = slab(3, cy - 14, 28, 28, 14);
      box(g, p, i === this.sel ? 3.2 : 1.6);
      if (i === this.sel) { g.save(); g.clip(p); dots(g, 3, cy - 14, 31, cy + 14, (x, y) => 0.65 * (y / (cy + 14))); g.restore(); }
      edge(g, p);
    }
    const ry = this.y.x, s = this.sq.x;
    g.save(); g.translate(17, ry); g.scale(1 + (1 - s) * 0.4, s); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 7.5, 0, TAU); g.fill(); g.restore();
    this.marks('ticks');
  }
}
define('loud-radio', LoudRadio);
})();

/* === switch-group === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudSwitchGroup extends Stage {
  static css = `:host{width:260px;height:132px}.rows{position:relative;z-index:2;display:grid;gap:6px;padding:12px 14px}.rw{display:flex;justify-content:space-between;align-items:center;height:30px;font-weight:800;font-size:14.5px}.sw{width:54px;height:26px;border-radius:999px;border:2.6px solid ${INK};background:${PAPER};position:relative;transition:background .15s}.sw i{position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:${INK};transition:transform .2s cubic-bezier(.25,1.5,.4,1)}.sw.on i{transform:translateX(26px)}`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="rows">' + [['Shake FX',true],['Halftone',true],['Sound',false]].map(([l,v],i) => '<div class="rw"><span>' + l + '</span><button class="sw' + (v?' on':'') + '" type="button" data-i="' + i + '" aria-pressed="' + v + '"><i></i></button></div>').join('') + '</div>'; }
  setup() {
    this.state = [true, true, false];
    const btns = [...this.root.querySelectorAll('.sw')];
    const sync = () => btns.forEach((b, i) => { b.classList.toggle('on', this.state[i]); b.style.background = this.state[i] ? T.flat : PAPER; });
    btns.forEach((b, i) => b.addEventListener('click', () => {
      wake(); this.state[i] = !this.state[i]; sync();
      play('switch', 0.65, this.state[i] ? 1.1 : 0.85);
      this.emit('change', { index: i, on: this.state[i] }); go(this);
    }));
    sync();
  }
  paint(g) { const p = slab(0, 0, this.W, 132, 18); box(g, p, 4.4); edge(g, p); }
}
define('loud-switch-group', LoudSwitchGroup);
})();

/* === segmented === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudSegmented extends Stage {
  static css = `:host{width:270px;height:48px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(3,1fr);height:48px}.row button{font-weight:800;font-size:14.5px}`;
  bleed = [160, 120, 160, 120];
  html() { return '<div class="row">' + ['Low','Med','Max'].map((t,i) => '<button type="button" data-i="' + i + '">' + t + '</button>').join('') + '</div>'; }
  setup() {
    this.i = 1; this.x = this.spring(90, 420, 22);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(); const n = Number(b.dataset.i); const dir = n > this.i ? 1 : -1;
      this.i = n; this.x.to = n * (this.W / 3);
      play('swish', 0.65, 1 + n * 0.08);
      this.mark('line', { x: this.x.to + 40, y: 24, dir, len: 55, w: 3.5 });
      this.emit('change', { index: n, label: b.textContent }); go(this);
    }));
  }
  sized() { this.x.to = this.i * (this.W / 3); }
  paint(g) {
    const W = this.W, sw = W / 3, p = slab(0, 0, W, 48, 16);
    box(g, p, 4.2);
    const pill = slab(this.x.x + 4, 4, sw - 8, 40, 12);
    g.fillStyle = T.flat; g.fill(pill); g.save(); g.clip(pill); dots(g, this.x.x, 4, this.x.x + sw, 44, (x, y) => 0.45 * (y / 44)); g.restore(); edge(g, pill, 2.5);
    edge(g, p); this.marks('line');
  }
}
define('loud-segmented', LoudSegmented);
})();

/* === date-pill === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudDatePill extends Stage {
  static css = `:host{width:240px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:46px 1fr 46px;align-items:center;height:52px;text-align:center;font-weight:900;font-size:15px}.row button{height:48px;font-size:20px;font-weight:900}`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="row"><button id="p" type="button" aria-label="Prev day">&lsaquo;</button><span id="lb">Dec 25, 2026</span><button id="n" type="button" aria-label="Next day">&rsaquo;</button></div>'; }
  setup() {
    this.dt = new Date(2026, 11, 25); this.hop = this.spring(0, 560, 16);
    const fmt = () => this.dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const bump = (dir) => {
      wake(); this.dt.setDate(this.dt.getDate() + dir); this.$('#lb').textContent = fmt();
      this.hop.v = dir * 140; play('tick', 0.75, dir > 0 ? 1.15 : 0.9);
      this.emit('change', { date: fmt() }); go(this);
    };
    this.$('#p').onclick = () => bump(-1); this.$('#n').onclick = () => bump(1);
  }
  paint(g) { const p = slab(this.hop.x * 0.04, 0, this.W, 52, 16); box(g, p, 4.2); edge(g, p); }
}
define('loud-date-pill', LoudDatePill);
})();

/* === color-swatch === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudColorSwatch extends Stage {
  static css = `:host{width:272px;height:56px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:10px;height:56px}.sw{width:34px;height:34px;border-radius:50%;border:3px solid ${INK};box-shadow:2.5px 2.5px 0 ${INK};transition:transform .16s cubic-bezier(.25,1.5,.4,1)}.sw.on{transform:translateY(-5px) scale(1.12)}`;
  bleed = [150, 140, 150, 120];
  html() {
    const cols = ['#FFD900','#FF5A36','#FF4095','#38BDF8','#22C55E','#A855F7'];
    return '<div class="row">' + cols.map((c,i) => '<button class="sw' + (i===0?' on':'') + '" type="button" data-c="' + c + '" style="background:' + c + '" aria-label="Accent ' + c + '"></button>').join('') + '</div>';
  }
  setup() {
    const sws = [...this.root.querySelectorAll('.sw')];
    sws.forEach((b) => b.addEventListener('click', () => {
      wake(); const c = b.dataset.c;
      window.Loud.flat = c;
      sws.forEach((x) => x.classList.toggle('on', x === b));
      play('don', 0.65, 1.15);
      this.mark('star', { x: b.offsetLeft + 17, y: 0, s: 17 });
      // Wake every active Loud control to repaint with the new second ink!
      if (window.Loud.live) document.querySelectorAll('*').forEach((el) => { if (el._paint && el.cv) go(el); });
      window.dispatchEvent(new CustomEvent('loud-ink', { detail: { color: c } }));
      this.emit('change', { color: c }); go(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, 56, 18); box(g, p, 4.2); edge(g, p); this.marks('star'); }
}
define('loud-color-swatch', LoudColorSwatch);
})();

/* === meter === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudMeter extends Stage {
  static css = `:host{width:260px;height:54px}.hit{position:relative;z-index:2;display:grid;grid-template-columns:repeat(8,1fr);gap:5px;height:40px;margin-top:7px}.hit button{height:100%}`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="hit">' + Array.from({length:8},(_,i)=>'<button type="button" data-n="'+(i+1)+'" aria-label="Level '+(i+1)+'"></button>').join('') + '</div>'; }
  setup() {
    this.v = Number(this.attr('value', 5)); this.pop = this.spring(1, 500, 14);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(); this.v = Number(b.dataset.n); this.pop.v += 2.2;
      play('tick', 0.65, 0.8 + this.v * 0.08);
      if (this.v === 8) { play('boom', 0.6, 1.2); this.mark('star', { x: this.W - 14, y: 4, s: 18 }); }
      this.emit('change', { value: this.v }); go(this);
    }));
  }
  paint(g) {
    const W = this.W, bw = (W - 35) / 8;
    for (let i = 0; i < 8; i++) {
      const h = 22 + i * 3.2, y = 48 - h, on = i < this.v;
      const p = slab(i * (bw + 5), y, bw, h, 5);
      box(g, p, on ? 3.5 : 1.5);
      if (on) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, y, W, 48, (x, yy) => 0.55 * (yy / 48)); g.restore(); }
      edge(g, p, 2.6);
    }
    this.marks('star');
  }
}
define('loud-meter', LoudMeter);
})();

/* === speedometer === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudSpeedometer extends Stage {
  static css = `:host{width:190px;height:118px}button{position:absolute;inset:0;z-index:2;font-size:12px;font-weight:800;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px}`;
  bleed = [160, 140, 160, 120];
  html() { return '<button type="button"><span id="lb">Tap to Rev!</span></button>'; }
  setup() {
    this.pct = 0.25; this.ang = this.spring(-Math.PI + 0.25 * Math.PI, 260, 12);
    this.$('button').addEventListener('click', () => {
      wake(); this.pct = this.pct >= 1 ? 0.15 : Math.min(1, this.pct + 0.22);
      this.ang.to = -Math.PI + this.pct * Math.PI;
      this.$('#lb').textContent = Math.round(this.pct * 100) + ' MPH';
      play(this.pct >= 0.95 ? 'boom' : 'whoosh', 0.65, 0.8 + this.pct * 0.6);
      if (this.pct >= 0.95) { this.shake = 0.8; this.mark('star', { x: 162, y: 26, s: 19 }); }
      this.emit('change', { speed: Math.round(this.pct * 100) }); go(this);
    });
  }
  paint(g) {
    const cx = 95, cy = 92, r = 68;
    const bg = slab(12, 8, 166, 98, 22); box(g, bg, 4.4); edge(g, bg);
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, 0); g.strokeStyle = '#d4cec6'; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, this.ang.x); g.strokeStyle = T.flat; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke();
    const nx = cx + Math.cos(this.ang.x) * (r - 12), ny = cy + Math.sin(this.ang.x) * (r - 12);
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(nx, ny); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke();
    g.beginPath(); g.arc(cx, cy, 8, 0, TAU); g.fillStyle = INK; g.fill();
    this.marks('star');
  }
}
define('loud-speedometer', LoudSpeedometer);
})();

/* === battery === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudBattery extends Stage {
  static css = `:host{width:200px;height:56px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:15px}`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="t" id="tx">60%</span></button>'; }
  setup() {
    this.v = Number(this.attr('value', 60)); this.fv = this.spring(this.v, 220, 18);
    this.$('button').addEventListener('click', () => {
      wake(); this.v = this.v >= 100 ? 20 : this.v + 20; this.fv.to = this.v;
      this.$('#tx').textContent = this.v + '%';
      play(this.v === 100 ? 'pinpon' : 'pop', 0.65, 0.8 + this.v / 250);
      if (this.v === 100) this.mark('star', { x: this.W - 8, y: 2, s: 20 });
      this.emit('change', { charge: this.v }); go(this);
    });
  }
  paint(g) {
    const p = slab(0, 4, this.W - 14, 48, 12); box(g, p, 4.2);
    const tip = slab(this.W - 13, 18, 10, 20, 4); g.fillStyle = INK; g.fill(tip);
    g.save(); g.clip(p); g.fillStyle = T.flat; g.fillRect(0, 4, (this.W - 14) * clamp(this.fv.x / 100), 48);
    dots(g, 0, 4, (this.W - 14) * clamp(this.fv.x / 100), 52, (x, y) => 0.55 * (y / 52)); g.restore();
    edge(g, p); this.marks('star');
  }
}
define('loud-battery', LoudBattery);
})();

/* === equalizer === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudEqualizer extends Stage {
  static css = `:host{width:200px;height:78px}button{position:absolute;inset:0;z-index:2}`;
  bleed = [120, 100, 120, 100];
  html() { return '<button type="button" aria-label="Toggle equalizer"></button>'; }
  setup() {
    this.on = true; this.h = [34, 52, 42, 60, 28]; this.ph = 0;
    this.$('button').addEventListener('click', () => { wake(); this.on = !this.on; play('switch', 0.6, this.on ? 1.1 : 0.85); this.emit('toggle', { active: this.on }); go(this); });
  }
  step(dt) {
    if (this.on) { this.ph += dt * 7; this.h = this.h.map((_, i) => 18 + Math.abs(Math.sin(this.ph + i * 0.9)) * 46); }
    return this.on;
  }
  paint(g) {
    const bw = 28;
    this.h.forEach((h, i) => {
      const x = 14 + i * 36, p = slab(x, 70 - h, bw, h, 6);
      box(g, p, 3.4); g.save(); g.clip(p); g.fillStyle = i % 2 ? T.flat : PAPER; g.fill(p); dots(g, x, 70 - h, x + bw, 70, (xx, yy) => 0.55 * (yy / 70)); g.restore(); edge(g, p, 2.6);
    });
  }
}
define('loud-equalizer', LoudEqualizer);
})();

/* === pitch-pad === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudPitchPad extends Stage {
  static css = `:host{width:230px;height:110px}.pad{position:absolute;inset:0;z-index:2;touch-action:none;cursor:crosshair}`;
  bleed = [120, 120, 120, 100];
  html() { return '<div class="pad" id="pad"></div>'; }
  setup() {
    this.px = 0.5; this.py = 0.45; this.drag = false;
    const set = (e) => {
      const r = this.getBoundingClientRect();
      this.px = clamp((e.clientX - r.left) / r.width); this.py = clamp((e.clientY - r.top) / r.height);
      play('pop', 0.45, 0.7 + this.px * 0.9); this.mark('star', { x: this.px * this.W, y: this.py * 110, s: 14 });
      this.emit('change', { x: +this.px.toFixed(2), y: +this.py.toFixed(2) }); go(this);
    };
    const pd = this.$('#pad');
    pd.addEventListener('pointerdown', (e) => { wake(); this.drag = true; pd.setPointerCapture(e.pointerId); set(e); });
    pd.addEventListener('pointermove', (e) => { if (this.drag) set(e); });
    pd.addEventListener('pointerup', () => { this.drag = false; });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 110, 16); box(g, p, 4.4);
    g.save(); g.clip(p); dots(g, 0, 0, W, 110, (x, y) => 0.42 * (1 - Math.hypot(x / W - this.px, y / 110 - this.py))); g.restore();
    const cx = this.px * W, cy = this.py * 110;
    g.strokeStyle = INK; g.lineWidth = 2; g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(cx, 6); g.lineTo(cx, 104); g.moveTo(6, cy); g.lineTo(W - 6, cy); g.stroke(); g.setLineDash([]);
    const dot = slab(cx - 10, cy - 10, 20, 20, 10); g.fillStyle = T.flat; g.fill(dot); edge(g, dot, 2.8);
    edge(g, p); this.marks('star');
  }
}
define('loud-pitch-pad', LoudPitchPad);
})();

/* === tilt-card === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudTiltCard extends Stage {
  static css = `:host{width:230px;height:112px}.cd{position:relative;z-index:2;height:112px;padding:14px 16px;display:grid;align-content:center;gap:4px;cursor:pointer;transition:transform .16s ease-out}`;
  bleed = [120, 100, 120, 100];
  html() { return '<div class="cd" id="cd"><strong style="font-size:18px">Z-LOUD #01</strong><span style="font-size:13px;font-weight:700;color:#555">Hover to glint &middot; Click to stamp</span></div>'; }
  setup() {
    this.hx = 0.5; this.hy = 0.5; const cd = this.$('#cd');
    cd.addEventListener('pointermove', (e) => {
      const r = this.getBoundingClientRect();
      this.hx = (e.clientX - r.left) / r.width; this.hy = (e.clientY - r.top) / r.height;
      cd.style.transform = `perspective(380px) rotateY(${(this.hx-0.5)*16}deg) rotateX(${(0.5-this.hy)*12}deg)`;
      go(this);
    });
    cd.addEventListener('pointerleave', () => { cd.style.transform = ''; go(this); });
    cd.addEventListener('click', () => { wake(); play('kira', 0.65, 1.15); this.mark('star', { x: this.hx * this.W, y: this.hy * 112, s: 20 }); this.emit('stamp', { x: +this.hx.toFixed(2) }); go(this); });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 112, 18); box(g, p, 4.8);
    g.save(); g.clip(p); g.fillStyle = T.flat; g.globalAlpha = 0.28; g.fillRect(this.hx * W - 36, 0, 72, 112); g.globalAlpha = 1;
    dots(g, 0, 0, W, 112, (x, y) => 0.45 * (y / 112) * Math.max(0.25, 1 - Math.abs(x / W - this.hx))); g.restore();
    edge(g, p); this.marks('star');
  }
}
define('loud-tilt-card', LoudTiltCard);
})();

/* === power-bar === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudPowerBar extends Stage {
  static css = `:host{width:280px;height:52px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:15px}`;
  bleed = [180, 170, 180, 130];
  html() { return '<button type="button"><span class="t" id="tx">Tap to Charge!</span></button>'; }
  setup() {
    this.v = 0.2; this.rope = new Rope(0, 280, 30, 3000, 18, 1500);
    this.$('button').addEventListener('click', () => {
      wake(); this.v = Math.min(1, this.v + 0.16);
      this.rope.kick(this.W * this.v, 480, 32);
      play('don', 0.55, 0.85 + this.v * 0.55);
      if (this.v >= 1) {
        play('boom', 0.85, 1); this.burst(this.W / 2, 26, 0.9);
        this.mark('word', { g: ['do','n','e'], x: this.W / 2, y: -12, h: 58 * T.word, vx: 0, life: 0.55 });
        this.v = 0.15;
      }
      this.$('#tx').textContent = Math.round(this.v * 100) + '% POWER';
      this.emit('charge', { power: Math.round(this.v * 100) }); go(this);
    });
  }
  sized() { this.rope.span(0, this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x)); box(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = T.flat; g.fillRect(0, 0, W * this.v, 52); dots(g, 0, 0, W * this.v, 52, (x, y) => 0.65 * (y / 52)); g.restore();
    edge(g, p); this.marks('word');
  }
}
define('loud-power-bar', LoudPowerBar);
})();

/* === volume-bars === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudVolumeBars extends Stage {
  static css = `:host{width:210px;height:62px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;height:62px;align-items:end}.row button{height:100%}`;
  bleed = [120, 120, 120, 100];
  html() { return '<div class="row">' + [1,2,3,4,5,6].map((n)=>'<button type="button" data-n="'+n+'" aria-label="Step '+n+'"></button>').join('') + '</div>'; }
  setup() {
    this.v = 4;
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(); this.v = Number(b.dataset.n); play('tick', 0.7, 0.75 + this.v * 0.12);
      this.emit('change', { level: this.v }); go(this);
    }));
  }
  paint(g) {
    const W = this.W, bw = (W - 40) / 6;
    for (let i = 0; i < 6; i++) {
      const h = 16 + i * 8, y = 58 - h, p = slab(i * (bw + 8), y, bw, h, 7);
      box(g, p, i < this.v ? 3.5 : 1.5);
      if (i < this.v) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, y, W, 58, (x, yy) => 0.48 * (yy / 58)); g.restore(); }
      edge(g, p, 2.5);
    }
  }
}
define('loud-volume-bars', LoudVolumeBars);
})();

/* === alert === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudAlert extends Stage {
  static css = `:host{width:300px;height:60px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;height:60px;padding:0 14px;font-size:14.5px;font-weight:800}button{width:30px;height:30px;border-radius:50%;font-size:18px;font-weight:900}`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="row" id="rw"><span>&#9888; <slot>Warning!</slot></span><button id="x" type="button" aria-label="Dismiss">&times;</button></div>'; }
  setup() {
    this.gone = false;
    this.$('#x').addEventListener('click', () => {
      wake(); this.gone = true; this.$('#rw').style.opacity = '0.25';
      play('swish', 0.65, 1.15); this.puff(this.W - 24, 30, 40, -16, 40);
      this.emit('dismiss');
      setTimeout(() => { this.gone = false; this.$('#rw').style.opacity = '1'; go(this); }, 1400);
      go(this);
    });
  }
  paint(g) {
    if (this.gone) { this.marks('puff'); return; }
    const p = slab(0, 0, this.W, 60, 16); box(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = T.flat; g.globalAlpha = 0.25; g.fill(p); g.globalAlpha = 1; dots(g, 0, 0, this.W, 60, (x, y) => 0.42 * (x / this.W)); g.restore();
    edge(g, p); this.marks('puff');
  }
}
define('loud-alert', LoudAlert);
})();

/* === banner === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudBanner extends Stage {
  static css = `:host{width:320px;height:56px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;height:56px;padding:0 12px 0 16px;font-weight:900;font-size:14.5px}.cta{padding:6px 12px;border:2.6px solid ${INK};border-radius:10px;background:${PAPER};font-size:13px;font-weight:800}`;
  bleed = [150, 130, 150, 120];
  html() { return '<div class="row"><span>NEW &middot; Vol. 04 Live!</span><button class="cta" id="b" type="button">Check it</button></div>'; }
  setup() {
    this.pop = this.spring(1, 500, 14);
    this.$('#b').addEventListener('click', () => { wake(); this.pop.v += 2.4; play('jan', 0.65, 1.1); this.mark('star', { x: this.W - 24, y: 0, s: 18 }); this.emit('action'); go(this); });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 56, 16); box(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, 0, W, 56, (x, y) => 0.4 * (y / 56)); g.restore();
    edge(g, p); this.marks('star');
  }
}
define('loud-banner', LoudBanner);
})();

/* === tooltip === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudTooltip extends Stage {
  static css = `:host{width:160px;height:50px}.tg{position:relative;z-index:2;width:100%;height:50px;display:grid;place-items:center;font-weight:800}.bb{position:absolute;left:50%;bottom:58px;transform:translateX(-50%) scale(.85);opacity:0;pointer-events:none;white-space:nowrap;padding:7px 12px;border:3px solid ${INK};border-radius:12px;background:${PAPER};box-shadow:3px 3px 0 ${T.flat};font-size:13px;font-weight:800;transition:transform .16s cubic-bezier(.25,1.5,.4,1),opacity .14s;z-index:40}.bb.on{opacity:1;transform:translateX(-50%) scale(1)}`;
  bleed = [160, 140, 160, 100];
  html() { return '<div class="bb" id="bb">' + this.safe('tip', 'Loud tip!') + '</div><button class="tg" id="tg" type="button"><slot>Hover me</slot></button>'; }
  setup() {
    const bb = this.$('#bb'), tg = this.$('#tg');
    const show = (v) => { bb.style.boxShadow = '3px 3px 0 ' + T.flat; bb.classList.toggle('on', v); if (v) { wake(); play('pop', 0.4, 1.25); go(this); } };
    tg.addEventListener('pointerenter', () => show(true));
    tg.addEventListener('pointerleave', () => show(false));
    tg.addEventListener('click', () => { show(!bb.classList.contains('on')); this.emit('toggle'); });
  }
  paint(g) { const p = slab(0, 0, this.W, 50, 14); box(g, p, 4); edge(g, p); }
}
define('loud-tooltip', LoudTooltip);
})();

/* === popover === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudPopover extends Stage {
  static css = `:host{width:170px;height:50px}.tg{position:relative;z-index:2;width:100%;height:50px;display:grid;place-items:center;font-weight:800}.pp{position:absolute;left:0;top:58px;width:210px;padding:12px 14px;border:3px solid ${INK};border-radius:14px;background:${PAPER};box-shadow:4px 4px 0 ${T.flat};font-size:13.5px;z-index:45}.pp[hidden]{display:none}`;
  bleed = [150, 110, 180, 180];
  html() { return '<button class="tg" id="tg" type="button"><slot>Quick Spec</slot></button><div class="pp" id="pp" hidden><strong>Shadow DOM</strong><div style="color:#555;margin-top:4px;font-weight:600">Zero deps, halftone ink, Escape closes.</div></div>'; }
  setup() {
    const pp = this.$('#pp');
    this.$('#tg').addEventListener('click', () => {
      wake(); pp.hidden = !pp.hidden; pp.style.boxShadow = '4px 4px 0 ' + T.flat;
      play('paka', 0.6, pp.hidden ? 0.9 : 1.15); this.emit('toggle', { open: !pp.hidden }); go(this);
    });
    this._off = (e) => { if (!e.composedPath().includes(this)) pp.hidden = true; };
    this._esc = (e) => { if (e.key === 'Escape') pp.hidden = true; };
  }
  _in() { document.addEventListener('pointerdown', this._off, true); document.addEventListener('keydown', this._esc); }
  _out() { document.removeEventListener('pointerdown', this._off, true); document.removeEventListener('keydown', this._esc); }
  paint(g) { const p = slab(0, 0, this.W, 50, 14); box(g, p, 4); edge(g, p); }
}
define('loud-popover', LoudPopover);
})();

/* === badge === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudBadge extends Stage {
  static css = `:host{width:130px;height:40px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:13.5px;letter-spacing:.04em}`;
  bleed = [100, 100, 100, 100];
  html() { return '<button type="button"><span id="tx">LIVE</span></button>'; }
  setup() {
    const list = ['LIVE','NEW','HOT','DONE']; let i = 0; this.pop = this.spring(1, 560, 13);
    this.$('button').addEventListener('click', () => {
      wake(); i = (i + 1) % list.length; this.$('#tx').textContent = list[i]; this.pop.v += 3.2;
      play('pop', 0.6, 0.95 + i * 0.08); this.mark('star', { x: this.W - 8, y: 2, s: 14 });
      this.emit('change', { status: list[i] }); go(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 20); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -20);
    const p = slab(0, 2, W, 36, 18); box(g, p, 3.6); g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, 2, W, 38, (x, y) => 0.45 * (y / 38)); g.restore(); edge(g, p, 2.8); g.restore();
    this.marks('star');
  }
}
define('loud-badge', LoudBadge);
})();

/* === spinner === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudSpinner extends Stage {
  static css = `:host{width:84px;height:84px}button{position:absolute;inset:0;z-index:2;border-radius:50%}`;
  bleed = [100, 100, 100, 100];
  html() { return '<button type="button" aria-label="Toggle spin speed"></button>'; }
  setup() {
    this.a = 0; this.fast = false;
    this.$('button').addEventListener('click', () => { wake(); this.fast = !this.fast; play('swish', 0.6, this.fast ? 1.3 : 0.9); this.emit('toggle', { turbo: this.fast }); go(this); });
  }
  step(dt) { this.a += dt * (this.fast ? 11 : 4.2); return true; }
  paint(g) {
    const cx = 42, cy = 42, r = 28;
    const bg = slab(cx - r, cy - r, r * 2, r * 2, r); box(g, bg, 3.6); edge(g, bg);
    g.beginPath(); g.arc(cx, cy, 18, this.a, this.a + 4.1); g.strokeStyle = this.fast ? T.flat : INK; g.lineWidth = 6.5; g.lineCap = 'round'; g.stroke();
    if (this.fast) { g.beginPath(); g.arc(cx, cy, 18, this.a, this.a + 4.1); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); }
  }
}
define('loud-spinner', LoudSpinner);
})();

/* === skeleton === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudSkeleton extends Stage {
  static css = `:host{width:260px;height:78px}.bx{position:relative;z-index:2;padding:12px 14px;cursor:pointer;display:grid;gap:6px;height:78px;align-content:center}`;
  bleed = [100, 100, 100, 100];
  html() { return '<div class="bx" id="bx"></div>'; }
  setup() {
    this.loaded = false; this.ph = 0;
    const bx = this.$('#bx');
    const draw = () => { bx.innerHTML = this.loaded ? '<strong>Ready to ship!</strong><span style="font-size:13px;color:#555;font-weight:700">Click to reset shimmer</span>' : ''; };
    bx.addEventListener('click', () => { wake(); this.loaded = !this.loaded; play(this.loaded ? 'pop' : 'tick', 0.6, 1); draw(); this.emit('toggle', { loaded: this.loaded }); go(this); });
    draw();
  }
  step(dt) { this.ph += dt * 3; return !this.loaded; }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 78, 16); box(g, p, 4.2);
    if (!this.loaded) {
      const sh = (Math.sin(this.ph) * 0.5 + 0.5);
      for (const [y, w] of [[18, W * 0.52], [38, W * 0.84], [55, W * 0.66]]) {
        const b = slab(16, y, w, 11, 5.5); g.fillStyle = '#e8e4de'; g.fill(b);
        g.save(); g.clip(b); dots(g, 16, y, 16 + w, y + 11, (x) => 0.4 + 0.45 * sh * (1 - Math.abs(x / W - sh))); g.restore();
      }
    }
    edge(g, p);
  }
}
define('loud-skeleton', LoudSkeleton);
})();

/* === confetti === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudConfetti extends Stage {
  static css = `:host{width:200px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:18px;font-weight:900}`;
  bleed = [300, 280, 300, 180];
  html() { return '<button type="button"><span class="t"><slot>Celebrate!</slot></span></button>'; }
  setup() {
    this.pop = this.spring(1, 440, 12);
    this.$('button').addEventListener('click', () => {
      wake(); this.pop.v += 3.5;
      play('jan', 0.85, 1); play('boom', 0.55, 1.15);
      this.burst(this.W / 2, 27, 0.95);
      this.chips(this.W / 2, 8, 12, 1.05, 0.9);
      this.puff(-6, 42, -70, -25, 44); this.puff(this.W + 6, 42, 70, -25, 44);
      this.mark('star', { x: 18, y: -22, s: 22 }); this.mark('star', { x: this.W - 18, y: -24, s: 24 });
      this.mark('word', { g: ['ba','n','e'], x: this.W / 2, y: -14, h: 66 * T.word, vx: 0, life: 0.7 });
      this.emit('blast'); go(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 27); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 18); box(g, p, 4.6); g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, 0, W, 54, (x, y) => 0.48 * (y / 54)); g.restore(); edge(g, p); g.restore();
    this.marks('puff', 'star', 'word'); this.loose();
  }
}
define('loud-confetti', LoudConfetti);
})();

/* === modal-trigger === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudModalTrigger extends Stage {
  static css = `:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px}`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="t"><slot>Open Modal</slot></span></button>'; }
  setup() {
    this.$('button').addEventListener('click', () => {
      wake(); play('don', 0.7, 1.05); this.emit('open');
      const ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(11,11,11,.46);display:grid;place-items:center;padding:20px;z-index:2147483000';
      const sr = ov.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>*{box-sizing:border-box;font-family:${FONT}}.bx{width:min(380px,100%);background:${PAPER};border:3.5px solid ${INK};border-radius:20px;box-shadow:8px 8px 0 ${T.flat};padding:22px;display:grid;gap:12px}.hd{display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:21px}.btn{padding:9px 16px;border:3px solid ${INK};border-radius:12px;background:${T.flat};font-weight:900;cursor:pointer;box-shadow:3px 3px 0 ${INK}}.btn.alt{background:${PAPER}}</style><div class="bx" role="dialog" aria-modal="true"><div class="hd"><span>Loud Dialog!</span><button class="btn alt" id="x" type="button" style="padding:4px 10px">&times;</button></div><p style="margin:0;color:#444;font-weight:600">Body-level Shadow DOM portal with zero clipping. Press Escape or click outside to close.</p><div style="display:flex;justify-content:flex-end;gap:10px"><button class="btn alt" id="c" type="button">Cancel</button><button class="btn" id="ok" type="button">Awesome!</button></div></div>`;
      const close = () => { document.removeEventListener('keydown', onKey); ov.remove(); this.emit('close'); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      ov.addEventListener('pointerdown', (e) => { if (e.target === ov) close(); });
      sr.querySelector('#x').onclick = close; sr.querySelector('#c').onclick = close;
      sr.querySelector('#ok').onclick = () => { play('kira', 0.7, 1.15); this.emit('confirm'); close(); };
      document.body.appendChild(ov);
    });
  }
  paint(g) { const p = slab(0, 0, this.W, 52, 16); box(g, p, 4.4); edge(g, p); }
}
define('loud-modal-trigger', LoudModalTrigger);
})();

/* === drawer-trigger === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudDrawerTrigger extends Stage {
  static css = `:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px}`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="t"><slot>Open Drawer</slot></span></button>'; }
  setup() {
    this.$('button').addEventListener('click', () => {
      wake(); play('whoosh', 0.7, 1.05); this.emit('open');
      const ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(11,11,11,.42);display:flex;justify-content:flex-end;z-index:2147483000';
      const sr = ov.attachShadow({ mode: 'open' });
      sr.innerHTML = `<style>*{box-sizing:border-box;font-family:${FONT}}.pn{width:min(320px,90vw);height:100%;background:${PAPER};border-left:4px solid ${INK};box-shadow:-6px 0 0 ${T.flat};padding:22px;display:grid;align-content:start;gap:12px;animation:sl .2s ease-out}@keyframes sl{from{transform:translateX(100%)}to{transform:translateX(0)}}.it{padding:11px 14px;border:3px solid ${INK};border-radius:12px;background:${PAPER};font-weight:800;text-align:left;cursor:pointer}.it:hover{background:${T.flat}}</style><aside class="pn" role="dialog" aria-modal="true"><div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:21px">Z-Loud Menu</strong><button id="x" type="button" style="border:3px solid ${INK};border-radius:10px;padding:3px 9px;background:${T.flat};font-weight:900;cursor:pointer">&times;</button></div><button class="it" type="button">Overview</button><button class="it" type="button">Soundboard</button><button class="it" type="button">Accent Ink</button></aside>`;
      const close = () => { document.removeEventListener('keydown', onKey); ov.remove(); this.emit('close'); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      ov.addEventListener('pointerdown', (e) => { if (e.target === ov) close(); });
      sr.querySelector('#x').onclick = close;
      sr.querySelectorAll('.it').forEach((b) => b.onclick = () => { play('pop', 0.65, 1.1); this.emit('navigate', { item: b.textContent }); close(); });
      document.body.appendChild(ov);
    });
  }
  paint(g) { const p = slab(0, 0, this.W, 52, 16); box(g, p, 4.4); edge(g, p); }
}
define('loud-drawer-trigger', LoudDrawerTrigger);
})();

/* === accordion === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudAccordion extends Stage {
  static css = `:host{width:300px;min-height:110px}.ls{position:relative;z-index:2;display:grid;padding:6px 12px}.hd{display:flex;justify-content:space-between;align-items:center;padding:10px 4px;font-weight:900;font-size:14.5px;border-bottom:2.5px dashed #ccc}.bd{padding:6px 4px 10px;font-size:13.5px;font-weight:600;color:#444}`;
  bleed = [100, 90, 100, 90];
  html() {
    const qs = [['Real MP3 sounds?','Yes \u2014 26 studio recordings built in.'],['Zero dependencies?','100% pure custom elements.']];
    return '<div class="ls">' + qs.map(([q,a],i)=>'<button class="hd" type="button" data-i="'+i+'"><span>'+q+'</span><span>'+(i===0?'-':'+')+'</span></button><div class="bd" '+(i===0?'':'hidden')+'>'+a+'</div>').join('') + '</div>';
  }
  setup() {
    const bds = [...this.root.querySelectorAll('.bd')];
    this.root.querySelectorAll('.hd').forEach((h, i) => h.addEventListener('click', () => {
      wake(); const open = bds[i].hidden; bds[i].hidden = !open; h.lastChild.textContent = open ? '-' : '+';
      play('paka', 0.55, open ? 1.1 : 0.9);
      requestAnimationFrame(() => { this._size(); go(this); });
      this.emit('toggle', { index: i, open }); go(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(96, this.HH), 16); box(g, p, 4.4); edge(g, p); }
}
define('loud-accordion', LoudAccordion);
})();

/* === breadcrumb === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudBreadcrumb extends Stage {
  static css = `:host{width:280px;height:44px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:6px;height:44px;font-size:14px;font-weight:800}.row button{padding:4px 8px;border-radius:8px}.row button.on{background:${T.flat}}`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="row">' + ['Home','Vault','Z-Loud'].map((t,i)=>(i?'<span>&rsaquo;</span>':'')+'<button type="button" data-i="'+i+'" class="'+(i===2?'on':'')+'">'+t+'</button>').join('') + '</div>'; }
  setup() {
    const btns = [...this.root.querySelectorAll('button')];
    btns.forEach((b, i) => b.addEventListener('click', () => {
      wake(); btns.forEach((x) => { x.classList.toggle('on', x === b); x.style.background = x === b ? T.flat : 'transparent'; });
      play('tick', 0.65, 1 + i * 0.1); this.emit('select', { path: b.textContent }); go(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, 44, 14); box(g, p, 4); edge(g, p); }
}
define('loud-breadcrumb', LoudBreadcrumb);
})();

/* === pagination === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudPagination extends Stage {
  static css = `:host{width:250px;height:48px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(5,1fr);height:48px}.row button{font-weight:900;font-size:15px}`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="row">' + [1,2,3,4,5].map((n)=>'<button type="button" data-n="'+n+'">'+n+'</button>').join('') + '</div>'; }
  setup() {
    this.pg = 1; this.x = this.spring(0, 440, 20);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(); this.pg = Number(b.dataset.n); this.x.to = (this.pg - 1) * (this.W / 5);
      play('tick', 0.65, 0.9 + this.pg * 0.08); this.emit('change', { page: this.pg }); go(this);
    }));
  }
  paint(g) {
    const W = this.W, sw = W / 5, p = slab(0, 0, W, 48, 14); box(g, p, 4.2);
    const pill = slab(this.x.x + 5, 5, sw - 10, 38, 10); g.fillStyle = T.flat; g.fill(pill); edge(g, pill, 2.4);
    edge(g, p);
  }
}
define('loud-pagination', LoudPagination);
})();

/* === card === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudCard extends Stage {
  static css = `:host{width:250px;height:106px}button{position:relative;z-index:2;width:100%;height:106px;padding:14px 16px;display:grid;align-content:center;gap:4px;text-align:left}`;
  bleed = [120, 100, 120, 100];
  html() { return '<button type="button"><strong id="tt" style="font-size:18px">Side A &middot; Slam</strong><span id="sb" style="font-size:13.5px;color:#555;font-weight:700">Click to flip card</span></button>'; }
  setup() {
    this.back = false; this.sq = this.spring(1, 480, 14);
    this.$('button').addEventListener('click', () => {
      wake(); this.back = !this.back; this.sq.x = 0.25;
      this.$('#tt').textContent = this.back ? 'Side B \u00b7 Encore' : 'Side A \u00b7 Slam';
      this.$('#sb').textContent = this.back ? 'Back side halftone revealed!' : 'Click to flip card';
      play('paka', 0.65, this.back ? 1.1 : 0.9); this.emit('flip', { back: this.back }); go(this);
    });
  }
  paint(g) {
    const W = this.W; g.save(); g.translate(W / 2, 53); g.scale(this.sq.x, 1); g.translate(-W / 2, -53);
    const p = slab(0, 0, W, 106, 18); box(g, p, 4.6);
    if (this.back) { g.save(); g.clip(p); g.fillStyle = T.flat; g.globalAlpha = 0.3; g.fill(p); g.globalAlpha = 1; dots(g, 0, 0, W, 106, (x, y) => 0.45 * (y / 106)); g.restore(); }
    edge(g, p); g.restore();
  }
}
define('loud-card', LoudCard);
})();

/* === table === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudTable extends Stage {
  static css = `:host{width:286px;min-height:112px}table{position:relative;z-index:2;width:100%;border-collapse:collapse;font-size:13.5px}th{text-align:left;padding:8px 12px;border-bottom:3px solid ${INK};cursor:pointer;font-weight:900}td{padding:6px 12px;border-bottom:1.5px dashed #ccc;font-weight:700}tr:last-child td{border-bottom:0}`;
  bleed = [100, 90, 100, 90];
  html() { return '<table><thead><tr><th id="th">Control &#8597;</th><th>SFX</th></tr></thead><tbody id="tb"></tbody></table>'; }
  setup() {
    const rows = [['Button','DON!'],['Toggle','KACHI'],['Progress','GOGOGO']]; let asc = true;
    const draw = () => { this.$('#tb').innerHTML = rows.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join(''); };
    draw();
    this.$('#th').addEventListener('click', () => { wake(); asc = !asc; rows.sort((a,b)=>asc?a[0].localeCompare(b[0]):b[0].localeCompare(a[0])); draw(); play('tick', 0.65, 1.1); this.emit('sort', { asc }); go(this); });
  }
  paint(g) {
    const W = this.W, H = Math.max(108, this.HH), p = slab(0, 0, W, H, 16); box(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = T.flat; g.fillRect(0, 0, W, 34); dots(g, 0, 0, W, 34, (x, y) => 0.45 * (y / 34)); g.restore();
    edge(g, p);
  }
}
define('loud-table', LoudTable);
})();

/* === kanban === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudKanban extends Stage {
  static css = `:host{width:300px;min-height:112px}.wrap{position:relative;z-index:2;padding:10px}.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.col b{display:block;font-size:11px;margin-bottom:4px}.tk{width:100%;padding:4px 6px;border:2.2px solid ${INK};border-radius:7px;background:${T.flat};font-size:11.5px;font-weight:800;margin-bottom:4px;text-align:left}.ad{margin-top:4px;padding:3px 10px;border:2.2px solid ${INK};border-radius:8px;background:${PAPER};font-size:12px;font-weight:800}`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="wrap"><div class="cols" id="c"></div><button class="ad" id="ad" type="button">+ Task</button></div>'; }
  setup() {
    const tasks = [{t:'Ink',s:0},{t:'FX',s:1},{t:'Ship',s:2}]; const names = ['Todo','Doing','Done'];
    const draw = () => {
      this.$('#c').innerHTML = names.map((nm,ci)=>'<div class="col"><b>'+nm+'</b>'+tasks.map((tk,ti)=>tk.s===ci?'<button class="tk" type="button" data-i="'+ti+'" style="background:'+T.flat+'">'+tk.t+' &rarr;</button>':'').join('')+'</div>').join('');
      this.root.querySelectorAll('.tk').forEach((b)=>b.onclick=()=>{ wake(); const i=Number(b.dataset.i); tasks[i].s=(tasks[i].s+1)%3; play('poko',0.6,1.1); draw(); this.emit('move',{task:tasks[i].t,col:tasks[i].s}); this._size(); go(this); });
    };
    this.$('#ad').onclick = () => { wake(); tasks.push({t:'Hit '+(tasks.length+1),s:0}); play('don',0.55,1.25); draw(); this.emit('add',{count:tasks.length}); this._size(); go(this); };
    draw();
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(106, this.HH), 16); box(g, p, 4.4); edge(g, p); }
}
define('loud-kanban', LoudKanban);
})();

/* === checklist === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudChecklist extends Stage {
  static css = `:host{width:250px;height:118px}.ls{position:relative;z-index:2;padding:12px 14px;display:grid;gap:6px}.it{display:flex;align-items:center;gap:10px;font-weight:800;font-size:14px;text-align:left}.bx{width:22px;height:22px;border:2.6px solid ${INK};border-radius:6px;display:grid;place-items:center;font-size:14px;background:${PAPER}}.it.on .bx{background:${T.flat}}.it.on span:last-child{text-decoration:line-through;color:#666}`;
  bleed = [120, 110, 120, 100];
  html() { return '<div class="ls" id="ls"></div>'; }
  setup() {
    const items = [['Draft art',true],['Wire SFX',false],['Ship Live',false]];
    const draw = () => {
      this.$('#ls').innerHTML = items.map(([t,on],i)=>'<button class="it'+(on?' on':'')+'" type="button" data-i="'+i+'"><span class="bx" style="background:'+(on?T.flat:PAPER)+'">'+(on?'&#10003;':'')+'</span><span>'+t+'</span></button>').join('');
      this.root.querySelectorAll('.it').forEach((b)=>b.onclick=()=>{
        wake(); const i=Number(b.dataset.i); items[i][1]=!items[i][1]; draw();
        const all = items.every((x)=>x[1]);
        play(all?'pinpon':'switch', 0.7, all?1.1:1.05);
        if (all) { this.mark('star',{x:this.W-14,y:4,s:20}); this.chips(this.W/2,6,6,0.65,0.6); }
        this.emit('change',{done:items.filter((x)=>x[1]).length}); go(this);
      });
    }; draw();
  }
  paint(g) { const p = slab(0, 0, this.W, 118, 16); box(g, p, 4.4); edge(g, p); this.marks('star'); this.loose(); }
}
define('loud-checklist', LoudChecklist);
})();

/* === stopwatch === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudStopwatch extends Stage {
  static css = `:host{width:236px;height:98px}.in{position:relative;z-index:2;padding:12px;text-align:center;display:grid;gap:8px}.tm{font:900 28px/1 ${FONT};font-variant-numeric:tabular-nums}.bts{display:flex;justify-content:center;gap:8px}.bts button{padding:5px 14px;border:2.6px solid ${INK};border-radius:10px;background:${PAPER};font-weight:800;font-size:13px}.bts button.p{background:${T.flat}}`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="in"><div class="tm" id="tm">00:00.0</div><div class="bts"><button class="p" id="go" type="button">Start</button><button id="rs" type="button">Reset</button></div></div>'; }
  setup() {
    this.ms = 0; this.run = false;
    this.$('#go').onclick = () => { wake(); this.run = !this.run; this.$('#go').textContent = this.run ? 'Pause' : 'Start'; play('switch', 0.65, this.run ? 1.1 : 0.9); this.emit(this.run?'start':'pause',{ms:Math.round(this.ms)}); go(this); };
    this.$('#rs').onclick = () => { wake(); this.run = false; this.ms = 0; this.$('#go').textContent = 'Start'; this.$('#tm').textContent = '00:00.0'; play('drop', 0.55, 1.1); this.emit('reset'); go(this); };
  }
  step(dt) {
    if (!this.run) return false;
    this.ms += dt * 1000;
    const s = Math.floor(this.ms / 1000), m = Math.floor(s / 60), d = Math.floor((this.ms % 1000) / 100);
    this.$('#tm').textContent = String(m).padStart(2,'0') + ':' + String(s%60).padStart(2,'0') + '.' + d;
    return true;
  }
  paint(g) { const p = slab(0, 0, this.W, 98, 18); box(g, p, 4.4); edge(g, p); }
}
define('loud-stopwatch', LoudStopwatch);
})();

/* === dice === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudDice extends Stage {
  static css = `:host{width:96px;height:96px}button{position:absolute;inset:0;z-index:2;font:900 36px/1 ${FONT}}`;
  bleed = [140, 140, 140, 130];
  html() { return '<button type="button"><span id="n">6</span></button>'; }
  setup() {
    this.hop = this.spring(0, 420, 12); this.rot = this.spring(0, 320, 11);
    this.$('button').addEventListener('click', () => {
      wake(); const v = 1 + Math.floor(Math.random() * 6); this.$('#n').textContent = v;
      this.hop.v = -340; this.rot.x = rnd(-1.1, 1.1); this.rot.to = 0;
      play('don', 0.72, 0.9 + v * 0.06); this.chips(48, 86, 5, 0.6, 0.55);
      this.mark('ticks', { x: 48, y: 48, r: 42, len: 14, w: 0.8 });
      this.emit('roll', { value: v }); go(this);
    });
  }
  paint(g) {
    g.save(); g.translate(48, 48 + this.hop.x * 0.08); g.rotate(this.rot.x); g.translate(-48, -48);
    const p = slab(12, 12, 72, 72, 18); box(g, p, 4.6);
    g.save(); g.clip(p); g.fillStyle = T.flat; g.globalAlpha = 0.25; g.fill(p); g.globalAlpha = 1; dots(g, 12, 12, 84, 84, (x, y) => 0.45 * (y / 84)); g.restore();
    edge(g, p); g.restore(); this.marks('ticks'); this.loose();
  }
}
define('loud-dice', LoudDice);
})();

/* === coin-flip === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudCoinFlip extends Stage {
  static css = `:host{width:96px;height:96px}button{position:absolute;inset:0;z-index:2;border-radius:50%;font-weight:900;font-size:15px}`;
  bleed = [140, 140, 140, 130];
  html() { return '<button type="button"><span id="lb">HEADS</span></button>'; }
  setup() {
    this.sp = this.spring(1, 360, 10); this.hop = this.spring(0, 420, 13);
    this.$('button').addEventListener('click', () => {
      wake(); const res = Math.random() > 0.5 ? 'HEADS' : 'TAILS';
      this.$('#lb').textContent = res; this.sp.x = 0.08; this.hop.v = -320;
      play('rin', 0.72, 1.15); this.mark('star', { x: 74, y: 14, s: 18 });
      this.emit('flip', { result: res }); go(this);
    });
  }
  paint(g) {
    g.save(); g.translate(48, 48 + this.hop.x * 0.08); g.scale(this.sp.x, 1); g.translate(-48, -48);
    const p = slab(10, 10, 76, 76, 38); box(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 10, 10, 86, 86, (x, y) => 0.45 * (y / 86)); g.restore();
    edge(g, p); g.restore(); this.marks('star');
  }
}
define('loud-coin-flip', LoudCoinFlip);
})();

/* === drum-pad === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudDrumPad extends Stage {
  static css = `:host{width:280px;height:66px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;height:66px}.row button{font-weight:900;font-size:12.5px}`;
  bleed = [150, 150, 150, 120];
  html() { return '<div class="row">' + [['DON','don'],['BOOM','boom'],['CLANG','clang'],['GONG','gong']].map(([l,s],i)=>'<button type="button" data-i="'+i+'" data-s="'+s+'">'+l+'</button>').join('') + '</div>'; }
  setup() {
    this.dp = [0,0,0,0].map(()=>this.spring(0,560,15));
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(); const i = Number(b.dataset.i), snd = b.dataset.s;
      this.dp[i].x = 6; this.dp[i].to = 0; play(snd, 0.85, 1);
      const cx = i * ((this.W - 24) / 4 + 8) + ((this.W - 24) / 8);
      this.mark('ticks', { x: cx, y: 12, r: 22, len: 12, w: 0.75 });
      this.emit('hit', { sound: snd }); go(this);
    }));
  }
  paint(g) {
    const bw = (this.W - 24) / 4;
    for (let i = 0; i < 4; i++) {
      const y = this.dp[i].x, p = slab(i * (bw + 8), y, bw, 60 - y * 0.4, 12);
      box(g, p, 4 - y * 0.5);
      if (y > 0.4 || i === 0) { g.save(); g.clip(p); g.fillStyle = T.flat; g.globalAlpha = y > 0.4 ? 0.9 : 0.25; g.fill(p); g.globalAlpha = 1; dots(g, 0, 0, this.W, 64, (x, yy) => 0.4 * (yy / 64)); g.restore(); }
      edge(g, p);
    }
    this.marks('ticks');
  }
}
define('loud-drum-pad', LoudDrumPad);
})();

/* === kbd-combo === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };

class LoudKbdCombo extends Stage {
  static css = `:host{width:220px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:62px 18px 66px 18px 56px;align-items:center;height:52px;font-weight:900;font-size:14px;text-align:center}.row button{height:38px;width:100%;font-weight:900;display:grid;place-items:center}`;
  bleed = [120, 110, 120, 100];
  html() { return '<div class="row"><button type="button" data-i="0">Ctrl</button><span>+</span><button type="button" data-i="1">Shift</button><span>+</span><button type="button" data-i="2">K</button></div>'; }
  setup() {
    this.kp = [0,1,2].map(()=>this.spring(0,560,15));
    const hit = (i) => { wake(); this.kp[i].x = 5; this.kp[i].to = 0; play('key', 0.65, 0.9 + i * 0.14); this.emit('key', { key: ['Ctrl','Shift','K'][i] }); go(this); };
    this.root.querySelectorAll('button').forEach((b)=>b.onclick=()=>hit(Number(b.dataset.i)));
    this._onK = (e) => { if (e.key === 'Control') hit(0); if (e.key === 'Shift') hit(1); if (e.key.toLowerCase() === 'k') hit(2); };
  }
  _in() { window.addEventListener('keydown', this._onK); }
  _out() { window.removeEventListener('keydown', this._onK); }
  paint(g) {
    const pos = [[0,62],[80,66],[164,56]];
    pos.forEach(([x,w],i) => {
      const y = this.kp[i].x, p = slab(x, 6 + y, w, 38, 10);
      box(g, p, 4 - y * 0.6); if (y > 0.3) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); g.restore(); } edge(g, p, 2.8);
    });
  }
}
define('loud-kbd-combo', LoudKbdCombo);
})();
