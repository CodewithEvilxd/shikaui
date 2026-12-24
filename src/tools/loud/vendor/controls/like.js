// uses: art=do,da1,da2,ki,tuA,tuB,tuC,shA,shB,shC,yu,n1,n2 snd=heart,drop
// ───────── loud-like ─────────
// ドキッ is one heartbeat: lub, dub. ド lands on the first thump and キ on the second, and the bar bulges round the heart both times.
// Take it back and it is シュン, the sound of losing heart: the word wilts and sinks behind the bar.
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
