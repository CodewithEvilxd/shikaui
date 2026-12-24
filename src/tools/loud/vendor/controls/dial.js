// uses: art=do,da1,da2,dash,q,puff,chip snd=don,boom,drop,tick
// ───────── loud-dial ─────────
// The scale round the knob is ドドドド, from a mutter to a shout. Turn it up and each mark stamps itself in as you pass it; turn it down and they hop off again.
// All the way down is シーン. With the master attribute it is the volume of the whole page: Loud.vol, 0 to 1, read by every other Loud control.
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
