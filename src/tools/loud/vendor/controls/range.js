// uses: art=hi,go1,go2,yo,n1,n2,dash,chip snd=boing,key,drop,switch
// ───────── loud-range ─────────
// ビヨーン is the sound of something elastic. Take hold of either end and the word appears between the two thumbs, printed on the rubber:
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
