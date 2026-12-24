// uses: art=riL,riR,n1,n2,burst,chip,puff snd=rin,key,pop,whoosh,thud,switch,boom
// ───────── loud-bell ─────────
// One message is one リン. The letters land on the bell and stay there until you look, so ten messages is a heap. Press it and the heap goes flying.
// ring(n) adds messages, count reads or sets them, clear() marks them read. Fires `open` with detail.count, the number that were waiting.
knobs({
  one: { value: 74, min: 40, max: 100, step: 2, group: 'Word', label: 'Letter size, one message' },
  many: { value: 41, min: 24, max: 56, step: 1, group: 'Word', label: 'Letter size, a heap' },
  gap: { value: 0.11, min: 0.05, max: 0.3, step: 0.01, group: 'Motion', label: 'Time between dings' },
  sway: { value: 1, min: 0, max: 2.5, step: 0.05, group: 'Motion', label: 'How much the heap sways' },
});
const BW = 132,
  BH = 112,
  HEAP = 20;
// a heap of n letters: rows from the bottom, straight at first, then narrowing
const heap = (n) => {
  const r = [];
  for (const cap of [4, 4, 4, 3, 3, 2]) {
    if (n <= 0) break;
    r.push(Math.min(cap, n));
    n -= cap;
  }
  return r;
};
const BELL = new Path2D('M-27 15C-20 9-19 1-19-9C-19-22-11-30 0-30C11-30 19-22 19-9C19 1 20 9 27 15Z');
class LoudBell extends Stage {
  static css = `:host{width:${BW}px;height:${BH}px}button{position:absolute;inset:0;width:100%;height:100%;border-radius:30px;z-index:1}button:focus-visible{outline:3px solid ${INK};outline-offset:8px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [300, 380, 300, 190];
  html() {
    return `<button type="button"></button><span class="vh" role="status"></span>`;
  }
  setup() {
    this.btn = this.$('button');
    this.say = this.$('[role=status]');
    this.n = 0;
    this.q = 0;
    this.next = 0;
    this.L = [];
    this.off = this.spring(4.8, 1200, 46);
    this.z = this.spring(1, 560, 16);
    this.sink = this.spring(0, 300, 13);
    this.sag = this.spring(0, 260, 12);
    this.lean = this.spring(0, 70, 4.6);
    this.a = this.spring(0, 210, 3.6);
    this.c = this.spring(0, 150, 3);
    this.badge = this.spring(0, 620, 17);
    this.h = this.spring(T.one, 200, 22);
    this.rope = new Rope(0, BW, 28, 2600, 17, 1300);
    this.side = 1;
    const k = Math.max(0, Math.round(+this.attr('count', 0)) || 0);
    if (k) {
      this._put(k);
    }
    this._label();
    const b = this.btn,
      up = () => {
        this.off.to = 4.8;
        go(this);
      };
    b.addEventListener('pointerdown', (e) => {
      if (!e.button) {
        this.off.to = 0.8;
        this.z.to = 0.96;
        go(this);
      }
    });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave'])
      b.addEventListener(t, () => {
        this.z.to = 1;
        up();
      });
    b.addEventListener('click', () => {
      wake();
      this.clear(true);
    });
  }
  sized() {
    this.rope.span(0, this.W);
  }
  get count() {
    return this.n + this.q;
  }
  set count(v) {
    v = Math.max(0, Math.round(v));
    if (v > this.count) this.ring(v - this.count);
    else if (!v) this.clear();
    else if (v < this.count) {
      this.q = 0;
      this.n = v;
      while (this.L.length > Math.min(v * 2, HEAP)) this._off(this.L.pop(), 1);
      if (v * 2 < HEAP) this._aim();
      this._label();
      this._tell();
      go(this);
    }
  }
  _label() {
    this.btn.setAttribute('aria-label', this.n ? `Notifications, ${this.n} unread` : 'Notifications');
  }
  ring(n = 1) {
    this.q += n;
    if (this.q === n) this.next = 0;
    if (calm.matches) {
      this._put(this.q);
      this.q = 0;
      play('rin', 0.6);
    }
    this._tell();
    go(this);
  }
  _tell() {
    clearTimeout(this.tm);
    this.tm = setTimeout(() => {
      this.say.textContent = this.count ? `${this.count} unread` : '';
    }, 900);
  }
  _out() {
    clearTimeout(this.tm);
  }
  // straight into place, no flight
  _put(k) {
    this.n += k;
    while (this.L.length < Math.min(this.n * 2, HEAP)) this.L.push(this._new(true));
    this._aim();
    for (const l of this.L) {
      l.x.x = l.x.to;
      l.y.x = l.y.to;
    }
    this.h.x = this.h.to;
    this.sag.x = this.sag.to;
    this.badge.to = this.badge.x = 1;
    this._label();
  }
  _new(down) {
    const i = this.L.length;
    return {
      i,
      g: i & 1 ? 'n' : 'ri',
      down,
      t: down ? 1 : -(i & 1) * 0.06,
      dur: 0.4 + rnd(0, 0.05),
      x: new Spring(this.W / 2, 240, 20),
      y: new Spring(0, 260, 21),
      ox: new Spring(0, 330, 13),
      oy: new Spring(0, 420, 15),
      r: new Spring(down ? rnd(-0.2, 0.2) : 0, 190, 9),
      sq: new Spring(1, 560, 15),
      tilt: rnd(-0.17, 0.17),
    };
  }
  // everyone's place in the heap; they shuffle along as more arrive
  _aim() {
    const n = this.L.length,
      h = (n <= 2 ? T.one : lerp(T.many + 7, T.many, clamp((n - 4) / 8))) * T.word,
      rows = heap(n);
    this.h.to = h;
    let i = 0;
    rows.forEach((k, j) => {
      for (let c = 0; c < k; c++, i++) {
        const l = this.L[i];
        l.row = j;
        l.x.to = this.W / 2 + (c - (k - 1) / 2) * h * 0.81 + (j ? l.tilt * h * 0.6 : 0);
        l.y.to = -h * (0.47 + j * 0.8);
      }
    });
    this.sag.to = Math.min(9, n * 0.42) * LV(0.5, 1.1);
    this.lean.to = rows.length > 3 ? (rows.length - 3) * 2.6 * T.sway : 0;
  }
  _ding(add = 1) {
    this.n += add;
    const s = (this.side = -this.side),
      W = this.W;
    play(
      'rin',
      lerp(0.75, 0.5, clamp(this.q / 6)),
      [1, 0.94, 1.06, 0.97, 1.1, 0.92, 1.03][(this.dings = (this.dings || 0) + 1) % 7],
    );
    this.a.v += s * 7.5;
    this.c.v -= s * 5;
    this.badge.to = 1;
    this.badge.v += 9;
    this.mark('arcs', { x: W / 2, y: BH / 2 + 2, rx: 48, ry: 40, life: 0.3 });
    if (this.L.length < HEAP) {
      const a = this._new(),
        b = (this.L.push(a), this._new());
      this.L.push(b);
      this._aim();
      for (const l of [a, b]) {
        l.x.x = l.x.to;
        l.y.x = l.y.to;
      }
    } else {
      for (const [g, u] of [
        ['ri', s],
        ['n', s * 1.5],
      ])
        this.toss(g, W / 2 + u * 14, -this._tall() + 20, this.h.x, u * 190, -430, u * 6, { life: 0.8, pop: true });
      this.lean.v += s * 60 * T.sway;
      for (const l of this.L) l.oy.v += rnd(-60, 90);
      play('key', 0.3, 1.1);
    }
    this._label();
  }
  _tall() {
    return heap(this.L.length).length * this.h.x * 0.8;
  }
  _land(l) {
    l.down = true;
    const L = LV(0.35, 1.2);
    l.sq.x = 0.62;
    l.r.x = 0;
    l.r.v = l.tilt * 30;
    const x = l.x.x,
      y = l.y.x;
    this.rope.kick(clamp(x, 10, this.W - 10), lerp(300, 150, clamp(l.row / 3)), 26);
    this.sink.v += 34 * L;
    this.lean.v += (x - this.W / 2) * 0.5 * (1 + l.row) * T.sway * L;
    play('key', 0.22, lerp(0.9, 1.5, clamp(l.row / 5)) + (l.i & 1) * 0.1);
    for (const o of this.L)
      if (o !== l && o.down) {
        const dx = o.x.x - x,
          dy = o.y.x - y,
          d = Math.hypot(dx, dy) || 1;
        if (d < this.h.x * 2.2) {
          const v = 150 * (this.h.x / d) * L;
          o.ox.v += (dx / d) * v;
          o.oy.v += (dy / d) * v;
          o.r.v += (dx / d) * 3;
          o.sq.v -= 1.5;
        }
      }
    if (l.i < 2) this.puff(x + (l.i ? 22 : -22), -4, l.i ? 60 : -60, -10, 20);
  }
  _off(l, k) {
    if (!l.down && l.t < 0) return;
    const [x, y] = this._pos(l),
      u = (x - this.W / 2) / (this.W / 2);
    this.toss(
      l.g,
      x,
      y + this.h.x / 2,
      this.h.x,
      (u * 330 + rnd(-120, 120)) * k,
      (-430 - rnd(0, 330) - Math.abs(y) * 1.2) * k,
      u * 7 + rnd(-5, 5),
      { life: rnd(0.75, 1.1) },
    );
  }
  clear(user) {
    const was = this.n + this.q,
      many = clamp(this.L.length / HEAP),
      W = this.W;
    this.q = 0;
    this.n = 0;
    for (const l of this.L) this._off(l, lerp(0.75, 1.15, many));
    this.L = [];
    this.sag.to = 0;
    this.lean.to = 0;
    this.badge.to = 0;
    this._label();
    clearTimeout(this.tm);
    this.say.textContent = '';
    if (was) {
      play('pop', 0.5, lerp(1.2, 0.8, many));
      play('whoosh', lerp(0.25, 0.7, many), lerp(1.3, 0.95, many));
      if (!calm.matches) {
        this.rope.kick(W / 2, -lerp(200, 620, many), 50);
        this.sag.v -= 160 * many;
        this.sink.v -= 150 * many;
        this.a.v += this.side * lerp(5, 11, many);
        this.c.v -= this.side * 7;
        if (many > 0.7) {
          play('boom', 0.55, 1.15);
          this.burst(W / 2 + 26, -70, 0.56, 0.07);
        } else
          this.mark('ticks', {
            x: W / 2,
            y: 10,
            r: 50,
            len: 16,
            set: [
              [-2.3, 0.9, 4.5],
              [-1.9, 1.1, 5],
              [-1.24, 1.1, 5],
              [-0.84, 0.9, 4.5],
            ],
          });
        for (const s of [-1, 1]) this.puff(W / 2 + s * 46, -6, s * 130, -40, lerp(22, 46, many));
      }
    } else if (user) {
      play('switch', 0.3, 1.2);
      if (!calm.matches) {
        this.a.v += this.side * 3;
        this.c.v -= this.side * 2;
      }
    }
    if (user) this.emit('open', { count: was });
    go(this);
  }
  _top(x) {
    const k = clamp(x / this.W);
    return this.rope.at(clamp(x, 0, this.W)) + this.sag.x * Math.sin(k * Math.PI);
  }
  // where a letter is now: in flight along an arc, or in its place, moved by whatever is shaking the heap
  _pos(l) {
    const lx = l.x.x,
      ly = l.y.x;
    if (!l.down) {
      const u = clamp(l.t / l.dur),
        x0 = this.W / 2 + (l.i & 1 ? 10 : -10),
        y0 = 40,
        A = 74 + this._tall() * 0.75;
      return [lerp(x0, lx, u), lerp(y0, ly, u) - 4 * A * u * (1 - u), u];
    }
    const q = Math.max(0, -ly) / 100;
    return [lx + l.ox.x + this.lean.x * q ** 1.5, ly + l.oy.x + this._top(lx) * 0.85, 1];
  }
  step(dt) {
    let busy = this.rope.step(dt);
    if (this.q > 0) {
      busy = true;
      if ((this.next -= dt) <= 0) {
        const k = Math.ceil(this.q / 10);
        this.q -= k;
        this._ding(k);
        this.next = T.gap;
      }
    }
    for (const l of this.L) {
      if (!l.down) {
        busy = true;
        l.t += dt;
        if (l.t >= l.dur) this._land(l);
      }
      for (const s of [l.x, l.y, l.ox, l.oy, l.r, l.sq]) {
        s.step(dt);
        if (!s.still) busy = true;
      }
      if (l.down) l.r.to = l.tilt;
    }
    return busy;
  }
  paint(g) {
    const W = this.W,
      H = BH,
      o = this.off.x,
      dy = this.sink.x * 0.3 + (4.8 - o);
    this.marks('puff');
    g.save();
    g.translate(W / 2 + (4.8 - o), H + dy);
    g.scale(1 + (1 - this.z.x) * 0.6, this.z.x);
    g.translate(-W / 2, -H);
    const top = (x) => this._top(x),
      p = slab(0, 0, W, H, 30, top, (x) => this._top(x) * 0.15);
    if (this.boom) {
      g.strokeStyle = PAPER;
      g.lineWidth = 13;
      g.stroke(p);
    }
    box(g, p, Math.max(0, o));
    g.save();
    g.clip(p);
    dots(g, 0, 0, W, H + 20, (x, y) => clamp((y / H + (x / W) * 0.22 - 0.86) * 3));
    g.restore();
    edge(g, p);
    const a = clamp(this.a.x, -0.75, 0.75),
      c = clamp(this.c.x, -0.6, 0.6);
    g.translate(W / 2, 20 + this._top(W / 2) * 0.6);
    g.rotate(a);
    g.scale(1.2, 1.2);
    g.translate(0, 34);
    g.save();
    g.translate(0, -30);
    g.rotate(c * 0.8);
    g.beginPath();
    g.arc(0, 50, 7, 0, TAU);
    g.fillStyle = INK;
    g.fill();
    g.restore();
    g.beginPath();
    g.arc(0, -32, 4.6, 0, TAU);
    g.fill();
    box(g, BELL, 3, 3.2);
    g.save();
    g.clip(BELL);
    dots(g, -30, -34, 30, 18, (x, y) => clamp((x * 0.8 + y * 0.4) / 18 - 0.15) * 1.1, 4.4, 2.1);
    g.restore();
    edge(g, BELL, 3.4);
    g.restore();
    this.marks('arcs');
    const M = [],
      h = this.h.x;
    for (const l of this.L) {
      if (l.t < 0) continue;
      const [x, y, u] = this._pos(l),
        z = l.down ? 1 : lerp(0.35, 1, out(clamp(u * 2.4))),
        spin = l.down ? l.r.x + (this.lean.x * 0.006 * Math.max(0, -l.y.x)) / 60 : (l.i & 1 ? 1 : -1) * (1 - u) * 2.2;
      put(M, l.g, x, y + dy * 0.8 + (l.down ? (1 - l.sq.x) * h * 0.4 : 0), h * z, {
        r: spin,
        sy: l.sq.x,
        sx: 1 + (1 - l.sq.x) * 0.5,
        y: 0.7,
      });
    }
    if (M.length) letters(g, M, 4.5);
    const b = this.badge.x;
    if (b > 0.05) {
      const s = this.n > 99 ? '99+' : String((this.shown = this.n || this.shown || '')),
        w = Math.max(28, 15 + s.length * 9.5);
      g.save();
      g.translate(W - 5, 21 + dy);
      g.scale(b, b);
      const r = slab(-w / 2, -14, w, 28, 14);
      g.strokeStyle = PAPER;
      g.lineWidth = 7;
      g.stroke(r);
      g.fillStyle = INK;
      g.fill(r);
      g.fillStyle = T.flat;
      g.font = `800 16px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(s, 0, 1);
      g.restore();
    }
    this.loose();
    this.marks('ticks');
  }
}
define('loud-bell', LoudBell);
