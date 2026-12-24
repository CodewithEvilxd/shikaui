// uses: art=hi,poO,po,poL,poR,haL,haR,ka,go,go1,go2,do,da1,da2,ta,hu,dash,n1,n2,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,burst,chip,puff snd=poko,thud,don,pop,key,buzz,pinpon,boom
// ───────── loud-keypad ─────────
// Every key has its own knock: ピ is a tap, ゴ at the bottom jolts the whole pad. Wrong is ブブー, and your dots fall out and bounce down through the keys. Right is ピンポーン.
// code="2580" checks it here. Without it, listen for `code` (detail.value) and call right() or wrong(). Also fires `done`. The letters give away which key was pressed, so set `quiet` where someone could be watching.
knobs({
  light: { value: 42, min: 20, max: 80, step: 2, group: 'Word', label: 'Lightest letter' },
  heavy: { value: 92, min: 50, max: 140, step: 2, group: 'Word', label: 'Heaviest letter' },
  stay: { value: 0.2, min: 0.04, max: 0.8, step: 0.02, group: 'Word', label: 'How long a letter stays' },
  jolt: { value: 1, min: 0, max: 2.5, step: 0.05, group: 'Motion', label: 'How hard keys push each other' },
});
const NW = 264,
  NH = 368,
  KR = 33,
  LEN = 4,
  SLOTY = 22,
  SAYS = ['go', 'pi', 'po', 'pa', 'ka', 'ko', 'to', 'ta', 'do', 'ga'],
  PLACE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 'back'];
class LoudKeypad extends Stage {
  static css = `:host{width:${NW}px;height:${NH}px;touch-action:manipulation}.k{position:absolute;width:${KR * 2 + 8}px;height:${KR * 2 + 8}px;border-radius:50%;z-index:1;touch-action:none}.k:focus-visible{outline:3px solid ${INK};outline-offset:2px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [190, 280, 190, 190];
  html() {
    return (
      `<span class="vh" role="status"></span>` +
      PLACE.map((n, i) => {
        const [x, y] = this._at(i);
        return `<button type="button" class="k" data-n="${n}" aria-label="${n === 'back' ? 'Delete' : n}" style="left:${x - KR - 4}px;top:${y - KR - 4}px"></button>`;
      }).join('')
    );
  }
  _at(i) {
    return i < 9 ? [44 + (i % 3) * 88, 90 + Math.floor(i / 3) * 80] : [i === 9 ? 132 : 220, 330];
  }
  setup() {
    this.say = this.$('[role=status]');
    this.in = '';
    this.wait = 0;
    this.rat = 0;
    this.falls = [];
    this.hold = [];
    this.pads = PLACE.map((n, i) => {
      const [x, y] = this._at(i);
      return {
        n,
        i,
        x,
        y,
        f: i > 9 ? 0 : i / 9,
        ox: this.spring(0, 520, 15),
        oy: this.spring(0, 520, 15),
        off: this.spring(4, 1500, 52),
        z: this.spring(1, 640, 17),
        b: this.root.querySelectorAll('.k')[i],
      };
    });
    this.slots = Array.from({ length: LEN }, () => ({ z: this.spring(0, 700, 19), y: this.spring(0, 420, 14) }));
    for (const p of this.pads) {
      const up = () => {
        p.off.to = 4;
        p.b.pd = false;
        go(this);
      };
      p.b.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        wake();
        p.b.pd = p.b.was = true;
        this.press(p.n);
        p.off.to = 0.7;
      });
      p.b.addEventListener('pointerup', up);
      p.b.addEventListener('pointercancel', up);
      p.b.addEventListener('pointerleave', up);
      p.b.addEventListener('click', () => {
        if (p.b.was) {
          p.b.was = false;
          return;
        }
        wake();
        this.press(p.n);
        this._tapped(p);
      });
    }
    this.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = /^\d$/.test(e.key) ? +e.key : e.key === 'Backspace' ? 'back' : null;
      if (n === null) return;
      e.preventDefault();
      if (e.repeat && n !== 'back') return;
      wake();
      this.press(n);
      this._tapped(this.pads.find((p) => p.n === n));
    });
  }
  _tapped(p) {
    p.off.to = 0.7;
    setTimeout(() => {
      if (!p.b.pd) {
        p.off.to = 4;
        go(this);
      }
    }, 90);
  }
  _slot(i) {
    return [this.W / 2 + (i - (LEN - 1) / 2) * 36, SLOTY + this.slots[i].y.x];
  }
  get value() {
    return this.in;
  }
  get open() {
    return this.mode === 'open';
  }
  press(n) {
    const p = this.pads.find((q) => q.n === n),
      still = calm.matches;
    if (!p) return;
    if (this.mode) this._clear();
    if (n === 'back') {
      p.z.v -= still ? 0 : 5;
      if (this.in) {
        this._fall(this.in.length - 1, 0.6);
        this.in = this.in.slice(0, -1);
        this.wait = 0;
        play('pop', 0.35, 1.2);
        this.say.textContent = `${this.in.length} of ${LEN}`;
      } else play('key', 0.25, 0.8);
      return go(this);
    }
    if (this.in.length >= LEN) this._submit();
    if (this.mode) this._clear();
    const f = p.f,
      L = LV(0.3, 1.2) * T.jolt;
    this.in += n;
    const s = this.slots[this.in.length - 1];
    s.z.to = 1;
    if (still) s.z.x = 1;
    else {
      s.z.v = 14;
      s.y.v = lerp(40, 260, f);
    }
    this.say.textContent = `${this.in.length} of ${LEN}`;
    if (this.in.length === LEN) this.wait = 0.3;
    play('poko', lerp(0.42, 0.3, f), [0, 1.9, 1.7, 1.52, 1.36, 1.2, 1.08, 0.96, 0.86, 0.76][n] || 0.66);
    if (f > 0.3) play('thud', lerp(0, 0.8, f), lerp(1.7, 0.85, f));
    if (!n) play('don', 0.5, 0.95);
    if (!still) {
      p.z.v -= lerp(4, 9, f);
      p.oy.v += lerp(30, 160, f);
      for (const q of this.pads)
        if (q !== p) {
          const dx = q.x - p.x,
            dy = q.y - p.y,
            d = Math.hypot(dx, dy),
            v = lerp(16, 620, f * f) * (80 / d) ** 1.25 * L;
          q.ox.v += (dx / d) * v;
          q.oy.v += (dy / d) * v;
        }
      if (f > 0.7) this.shake = Math.max(this.shake, (f - 0.55) * LV(0, 1.6));
      this.mark('ticks', { x: p.x, y: p.y, r: KR + 1, len: lerp(8, 22, f), life: 0.26 });
      if (f > 0.6) {
        this.puff(p.x - KR, p.y + KR - 6, -70, 6, 18 + 16 * f);
        this.puff(p.x + KR, p.y + KR - 6, 70, 6, 18 + 16 * f);
      }
      if (!n) this.chips(p.x, p.y, 5, 0.8, 0.8);
    }
    if (!this.hasAttribute('quiet')) {
      const h = lerp(T.light, T.heavy, f) * T.word,
        a = [-2.36, -0.9, -0.72][n ? (n - 1) % 3 : 1],
        d = KR + h * 0.2,
        x = p.x + Math.cos(a) * d,
        y = p.y + Math.sin(a) * d;
      for (const o of [...this.st]) if (o.key === n) this._off(o);
      this.stand(SAYS[n], x, y + h / 2, h, {
        dur: 0.045,
        from: still ? [0, 0] : [-Math.cos(a) * d * 0.8, -Math.sin(a) * d * 0.8],
        size: still ? 1 : 1.35,
        kick: 0.7,
        tilt: [-0.16, 0.1, 0.14][n ? (n - 1) % 3 : 1],
        is: { key: n, a, f, life: T.stay + 0.12 * f },
        after: (q, dt) => {
          if ((q.life -= dt) <= 0) this._off(q);
        },
      });
    }
    go(this);
  }
  _off(s) {
    this.throw(s, Math.cos(s.a) * lerp(120, 260, s.f), -lerp(170, 420, s.f), Math.cos(s.a) * 5, { life: 0.42 + 0.25 * s.f });
  }
  _fall(i, k = 1) {
    const s = this.slots[i];
    s.z.to = s.z.x = s.z.v = 0;
    const [x, y] = this._slot(i);
    if (!calm.matches) this.falls.push({ x, y, vx: rnd(-90, 90) * k, vy: -rnd(120, 300) * k, t: 0 });
  }
  _clear() {
    const was = this.mode;
    this.mode = '';
    for (const s of [...this.st]) if (s.word) this.throw(s, (s.i - s.n / 2 + 0.5) * 130, -380, (s.i - s.n / 2 + 0.5) * 2.4);
    if (was === 'open') {
      this.slots.forEach((s) => {
        s.z.to = 0;
        if (calm.matches) s.z.x = 0;
      });
      this.say.textContent = '';
      this.emit('lock');
    }
  }
  lock() {
    if (this.open) {
      this._clear();
      play('key', 0.4, 0.8);
      go(this);
    }
  }
  _submit() {
    this.wait = 0;
    const v = this.in,
      c = this.attr('code', '');
    this.emit('code', { value: v });
    if (c) v === c ? this.right() : this.wrong();
  }
  _word(gs, h, o) {
    const room = this.W + 2 * Math.min(this.bl, this.br, 66) - 14;
    h *= T.word;
    let r = row(gs, h, -0.02);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.02);
    }
    r.forEach((c, i) =>
      this.stand(c.g, this.W / 2 + c.x - r.w / 2, 2 - c.lift, c.h, {
        size: calm.matches ? 1 : 1.3,
        ...o(i),
        is: { word: true, i, n: r.length },
      }),
    );
  }
  wrong() {
    this.mode = 'no';
    this.in = '';
    this.wait = 0;
    this.gone = 1;
    this.say.textContent = 'Wrong code';
    play('buzz', 0.8, 1);
    play('thud', 0.6, 0.9);
    const still = calm.matches;
    for (let i = 0; i < LEN; i++) this._fall(i);
    if (!still) {
      this.rat = 1;
      this.shake = Math.max(this.shake, 0.6 * LV(0, 1.6));
      for (const p of this.pads) {
        p.ox.v += rnd(-420, 420) * LV(0.3, 1.2);
        p.oy.v += rnd(-420, 420) * LV(0.3, 1.2);
      }
      this.chips(this.W / 2 - 60, 10, 3, 0.8, 0.7);
      this.chips(this.W / 2 + 60, 10, 3, 0.8, 0.7);
    }
    this._word(['bu', 'bu', 'bar'], 104, (i) => ({
      delay: i * 0.13,
      from: still ? [0, 0] : [0, -150],
      tilt: [-0.09, 0.03, 0.05][i],
      land: () => {
        if (still) return;
        this.rat = 1;
        if (i === 1) play('thud', 0.6, 0.8);
        for (const p of this.pads) p.ox.v += rnd(-260, 260);
      },
    }));
    this.emit('wrong');
    go(this);
  }
  right() {
    this.mode = 'open';
    this.in = '';
    this.wait = 0;
    this.say.textContent = 'Unlocked';
    const still = calm.matches,
      hop = (v, from) => {
        if (!still) for (const p of this.pads) p.oy.v -= v * LV(0.3, 1.2) * (1.1 - Math.abs(p.y - from) / 420);
      };
    this._word(['pi', 'n', 'po', 'bar', 'n'], 96, (i) => ({
      delay: i < 2 ? i * 0.06 : 0.42 + (i - 2) * 0.06,
      from: still ? [0, 0] : [0, 70],
      tilt: [-0.08, -0.03, 0.02, 0.02, 0.07][i],
      land: () => {
        if (i === 0) {
          play('pinpon', 0.8, 1.26);
          hop(180, 90);
          this.slots.forEach((s, j) => {
            if (!still) s.y.v -= 160 + j * 30;
          });
        }
        if (i === 2) {
          play('pinpon', 0.85, 1);
          play('boom', 0.3, 1.3);
          hop(330, 90);
          this.burst(this.W / 2 + 20, 14, (this.W + 190) / 1000, 0.06);
          for (const s of [-1, 1]) this.mark('star', { x: this.W / 2 + s * 96, y: 26, s: 15, life: 0.6 });
        }
      },
      after: (q, dt) => {
        q.y = Math.max(0, (q.y ?? 1) - dt * 0.9);
      },
    }));
    this.emit('done');
    go(this);
  }
  step(dt) {
    let busy = false;
    if (this.wait > 0) {
      busy = true;
      if ((this.wait -= dt) <= 0) this._submit();
    }
    if (this.mode === 'no') {
      busy = true;
      if ((this.gone -= dt) <= 0) {
        this._clear();
        this.say.textContent = '';
      }
    }
    if (this.rat) {
      busy = true;
      this.rat -= dt * 2.1;
      if (this.rat <= 0) this.rat = 0;
    }
    this.tremble = this.mode === 'no' && !calm.matches ? 1.5 : 0;
    // the dots drop down through the pad like pins
    for (const d of this.falls) {
      busy = true;
      d.t += dt;
      const n = Math.max(1, Math.ceil(dt * 180)),
        h = dt / n;
      for (let s = 0; s < n; s++) {
        d.vy += 1500 * h;
        d.x += d.vx * h;
        d.y += d.vy * h;
        for (const p of this.pads) {
          const kx = p.x + p.ox.x,
            ky = p.y + p.oy.x,
            dx = d.x - kx,
            dy = d.y - ky,
            q = Math.hypot(dx, dy) || 1;
          if (q > KR + 9) continue;
          const nx = dx / q,
            ny = dy / q,
            v = d.vx * nx + d.vy * ny;
          d.x = kx + nx * (KR + 9);
          d.y = ky + ny * (KR + 9);
          if (v < 0) {
            d.vx -= 1.5 * v * nx;
            d.vy -= 1.5 * v * ny;
            if (Math.abs(nx) < 0.12) d.vx += rnd(-1, 1) < 0 ? -90 : 90;
            if (v < -120) {
              p.ox.v += v * nx * 0.35;
              p.oy.v += v * ny * 0.35;
              play('key', clamp(-v / 1600, 0.08, 0.4), lerp(1.7, 1, p.f));
            }
          }
        }
      }
    }
    this.falls = this.falls.filter((d) => d.y < NH + 60 && d.t < 3);
    return busy;
  }
  paint(g) {
    const t = Loud.clock,
      r = this.rat * this.rat * LV(0, 1.6),
      sx = Math.sin(t * 62) * 13 * r;
    this.marks('puff', 'tone');
    g.save();
    g.translate(sx, 0);
    const c = new Path2D();
    c.arc(0, 0, KR, 0, TAU);
    for (const p of this.pads) {
      const o = p.off.x,
        z = p.z.x;
      g.save();
      g.translate(p.x + p.ox.x + 4 - o, p.y + p.oy.x + 4 - o);
      if (r) g.rotate(Math.sin(t * 55 + p.i * 2.1) * 0.13 * r);
      g.scale(1 + (1 - z) * 0.35, z);
      if (this.boom) {
        g.strokeStyle = PAPER;
        g.lineWidth = 12;
        g.stroke(c);
      }
      if (p.n === 'back') {
        g.strokeStyle = INK;
        g.lineWidth = 3.4;
        g.beginPath();
        g.moveTo(14, 0);
        g.lineTo(-13, 0);
        g.moveTo(-3, -10);
        g.lineTo(-13, 0);
        g.lineTo(-3, 10);
        g.stroke();
        g.restore();
        continue;
      }
      box(g, c, o, 3);
      g.save();
      g.clip(c);
      dots(g, -KR, -KR, KR, KR, (x, y) => clamp((y * 0.92 + x * 0.3) / KR - 0.34) * 1.2, 4.8, 2.2);
      g.restore();
      edge(g, c, 3);
      const D = [];
      put(D, p.n, 0, 0, 34, { e: 0 });
      letters(g, D);
      g.restore();
    }
    this.slots.forEach((s, i) => {
      const [x, y] = this._slot(i);
      g.beginPath();
      g.arc(x, y, 9.5, 0, TAU);
      if (this.boom) {
        g.strokeStyle = PAPER;
        g.lineWidth = 11;
        g.stroke();
      }
      g.fillStyle = PAPER;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = INK;
      g.stroke();
      const z = Math.max(0, s.z.x);
      if (z > 0.03) {
        g.fillStyle = INK;
        g.beginPath();
        g.arc(x, y, 9.5 * Math.min(z, 1.5), 0, TAU);
        g.fill();
      }
    });
    g.restore();
    g.fillStyle = INK;
    for (const d of this.falls) {
      const v = Math.hypot(d.vx, d.vy),
        k = clamp(v / 900) * 0.35,
        a = Math.atan2(d.vy, d.vx);
      g.save();
      g.translate(d.x, d.y);
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, 9 * (1 + k), 9 * (1 - k), 0, 0, TAU);
      g.fill();
      g.restore();
    }
    this.standing();
    this.loose();
    this.marks('ticks', 'star');
  }
}
define('loud-keypad', LoudKeypad);
