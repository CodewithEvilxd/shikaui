// uses: art=ki,raA,raB,tuA,tuB,tuC snd=kira,pop,drop
// ───────── loud-rating ─────────
// キラッ is a glint. The stars stamp in one after another and the last one flashes: the word lights up over it and a gleam runs across the ink.
// All five and it is キラキラ, one letter after another along the whole bar. Take stars away and the black ones simply fall out.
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
