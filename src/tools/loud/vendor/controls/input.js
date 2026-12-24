// uses: art=ka,ta,tuA,tuB,tuC,n1,n2,e1,o1,dash,puff snd=key,don,swish,drop,switch
// ───────── loud-input ─────────
// カタカタ is the sound of typing. One letter hops off the caret per key, bigger and higher the faster you go.
// Backspace drops a small ッ. Enter is ターン!, the last key hit hard: it lands on the field and your line shoots off.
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
