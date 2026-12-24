// uses: art=ka,chi,tuA,tuB,tuC snd=switch,drop
// ───────── loud-toggle ─────────
// カチッ (the click of a switch) stamps down where the knob is and squeezes it out to the other end. It stays in the track: it is the "on" fill.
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
