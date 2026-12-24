// uses: art=po,poL,poR,poO,go,he,puff snd=poko,drop,don
// ───────── loud-stepper ─────────
// One control, two opposite sounds. ポコ is something popping up, ペコ is something denting in.
// Plus: the bar bulges and the next number pops out of the top with ポコ. Minus: the bar dents, the number sinks and ペコ is squeezed out underneath.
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
