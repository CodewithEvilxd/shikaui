// uses: art=do,da1,da2,n1,n2,e1,o1,burst,chip,puff snd=don,boom,drop
// ───────── loud-button ─────────
// ドン! lands on it one letter at a time and dents it. Then the button springs back and throws the word off.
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
