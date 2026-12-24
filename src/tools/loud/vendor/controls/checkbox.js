// uses: art=re,chip snd=switch,don,drop
// ───────── loud-checkbox ─────────
// The tick is the letter レ. In Japanese a check mark is called レ点, "the re mark". It drops in and dents the box.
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
