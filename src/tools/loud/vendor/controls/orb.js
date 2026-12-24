// uses: art=shA,shB,shC,go1,go2,dash,ku,ruL,ruR,ka,ta,he,poO,raA,raB,do,n1,n2,ya,e1,o1,re,burst,puff,chip snd=don,swish,key,pop,knock,jan,gong,drop
// ───────── loud-orb ─────────
// One plain ball with no face. Whatever the agent is doing is a word doing something to the ball, and the ball is a drumhead, so every hit runs round it.
//   listening  ジー      the long dash runs in from the left and ripples with the voice
//   thinking   グルグル  the word circles it, big in front, small behind
//   working    カタカタ  the letters rattle on top of it
//   talking    ペラペラ  the word streams out of the right side
//   needs      トントン  it knocks on the side until somebody answers
//   done       ジャーン! the reveal; the tick stays
//   error      ガーン    the word drops on it, dents it and cracks it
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

  // ───────── the ball ─────────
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

  // ───────── each state arriving ─────────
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

  // ───────── and leaving: the ball always throws the word off ─────────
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

  // ───────── words on their own paths ─────────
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

  // ───────── drawing ─────────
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
