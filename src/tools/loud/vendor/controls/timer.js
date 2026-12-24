// uses: art=go,go1,go2,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,shA,shB,shC,riL,riR,e1,o1,burst,chip,puff snd=tick,rumble,ring,don,boom,thud,drop,switch
// ───────── loud-timer ─────────
// Dread, then noise. ゴゴゴゴ climbs out from behind the panel as the time runs down, 3, 2 and 1 slam onto it, and at zero ジリリリリ! rings until you stop it.
// seconds="10". Methods start(), pause(), reset(), add(10), quiet(). Fires start, pause, reset and done. It keeps real time, also in a hidden tab.
knobs({
  build: { value: 30, min: 5, max: 120, step: 5, group: 'Motion', label: 'Seconds it builds over' },
  shudder: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Shudder' },
  tall: { value: 122, min: 60, max: 160, step: 2, group: 'Word', label: 'Letter size at the end' },
  ringFor: { value: 20, min: 3, max: 60, step: 1, group: 'Sound', label: 'Seconds it rings' },
});
const PW = 340,
  PH = 190,
  DY = 66,
  DIG = 84,
  clock = () => (Loud.paused ? Loud.clock : Date.now() / 1000);
const mss = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
class LoudTimer extends Stage {
  static observedAttributes = ['seconds'];
  static css = `:host{width:${PW}px;height:${PH}px}.row{position:absolute;inset:0;z-index:1;display:flex;align-items:flex-end;gap:9px;padding:0 16px 17px;pointer-events:none}.row button{pointer-events:auto;flex:1;height:46px;border:2.8px solid ${INK};border-radius:14px;background:${PAPER};box-shadow:3px 3px 0 var(--flat,#FFD900);white-space:nowrap;font-size:16px;transition:transform .08s,box-shadow .08s}.row .go{flex:1.5}.row button:active{transform:translate(2.4px,2.4px);box-shadow:.6px .6px 0 var(--flat,#FFD900)}.row button:focus-visible{outline:3px solid ${INK};outline-offset:3px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [260, 390, 260, 230];
  html() {
    return `<div class="row"><button type="button" class="go">Start</button><button type="button" class="add">+10 sec</button><button type="button" class="re">Reset</button></div><span class="vh" role="timer"></span><span class="vh" role="status"></span>`;
  }
  setup() {
    this.row = this.$('.row');
    this.btn = this.$('.go');
    this.time = this.$('[role=timer]');
    this.say = this.$('[role=status]');
    this.total = this._left = this._secs();
    this.mode = 'idle';
    this.n = this.total;
    this.cells = [];
    this.bd = this.spring(0, 46, 13);
    this.beat = this.spring(0, 420, 13);
    this.rope = new Rope(0, PW, 46, 2600, 17, 1500);
    this.wave = 0;
    this._show();
    this.btn.onclick = (e) => {
      e.stopPropagation();
      wake();
      this.mode === 'ring' ? this.quiet() : this.mode === 'run' ? this.pause() : this.start();
    };
    this.$('.add').onclick = (e) => {
      e.stopPropagation();
      wake();
      this.add(10);
    };
    this.$('.re').onclick = (e) => {
      e.stopPropagation();
      wake();
      this.reset();
    };
    this.addEventListener('click', () => {
      if (this.mode === 'ring') this.quiet();
    });
  }
  _secs() {
    return Math.max(1, Math.round(+this.attr('seconds', 10)) || 10);
  }
  // a new length shows at once when it is waiting, and at the next Reset when it is not
  attributeChangedCallback() {
    if (!this.cv) return;
    this.total = this._secs();
    if (this.mode !== 'idle') return;
    this._left = this.n = this.total;
    this._show();
    go(this);
  }
  sized() {
    this.rope.span(0, this.W);
  }
  _out() {
    if (this.mode === 'run') this.pause();
    else if (this.mode === 'ring') this.quiet();
    clearTimeout(this.tm);
    clearTimeout(this.tk);
  }
  get left() {
    return this.mode === 'run' ? Math.max(0, this.end - clock()) : this._left;
  }
  get running() {
    return this.mode === 'run';
  }
  _mode(m) {
    this.mode = m;
    this.btn.textContent = { idle: 'Start', run: 'Pause', pause: 'Resume', ring: 'Stop' }[m];
  }
  // the numbers, one cell each; a cell that changes takes a hit
  _show(hit = 1) {
    const s = mss(this.n),
      o = this.cells;
    this.time.textContent = s;
    this.cells = [...s].map((c, i) => {
      const p = o[i + o.length - s.length],
        q = p || { z: new Spring(1, 560, 15) };
      if (p && p.c !== c && !calm.matches) q.z.x = lerp(1, 0.66, hit);
      q.c = c;
      return q;
    });
  }
  start() {
    if (this.mode === 'run') return;
    if (this.mode === 'ring') this.quiet(true);
    this.end = clock() + this._left;
    this._mode('run');
    this.n = Math.ceil(this._left - 1e-6);
    this._show();
    play('switch', 0.4, 1);
    this.rope.kick(this.W * 0.3, 160, 40);
    this._alarm();
    this.emit('start');
    go(this);
  }
  pause() {
    if (this.mode !== 'run') return;
    this._left = this.left;
    this._mode('pause');
    hum('rumble', 0);
    clearTimeout(this.tm);
    play('switch', 0.35, 0.8);
    this.emit('pause');
    go(this);
  }
  reset() {
    if (this.mode === 'ring') return this.quiet();
    hum('rumble', 0);
    clearTimeout(this.tm);
    this._drop();
    this._mode('idle');
    this._left = this.total;
    this.n = this.total;
    this._show();
    play('switch', 0.35, 0.7);
    this.emit('reset');
    go(this);
  }
  add(s) {
    const ring = this.mode === 'ring';
    if (ring) {
      this.quiet(true);
      this._left = 0;
    }
    if (this.mode === 'idle' && !ring) {
      this.total = this._left = this._left + s;
    } else if (this.mode === 'run') {
      this.end += s;
      this._alarm();
    } else this._left += s;
    if (this.n <= 3 && !ring) this._drop();
    if (ring) return this.start();
    this.n = Math.ceil(this.left - 1e-6);
    this._show();
    play('tick', 0.4, 1.2);
    this.rope.kick(this.W * 0.6, 130, 30);
    go(this);
  }
  // a real timer for the end, so it rings on time even when the page is not being drawn
  _alarm() {
    clearTimeout(this.tm);
    this.tm = setTimeout(
      () => {
        this._check();
        go(this);
      },
      this.left * 1000 + 30,
    );
  }
  _check() {
    if (this.mode !== 'run') return;
    const l = this.left,
      n = Math.ceil(l - 1e-6);
    if (l <= 0) return this._done();
    if (n !== this.n) {
      this.n = n;
      this._show(clamp(0.3 + this.bd.x));
      if (n <= 3) this._slam(n);
      else {
        const b = this.bd.x;
        play('tick', lerp(0.14, 0.6, b), lerp(1.05, 0.9, b));
        if (!calm.matches) {
          this.beat.v += 5 * b * LV(0.3, 1.3);
          this.rope.kick(this.W / 2, 260 * b * b, 90);
        }
      }
    }
  }
  _drop() {
    for (const s of [...this.st]) this.throw(s, rnd(-160, 160), -300, rnd(-5, 5));
  }
  _slam(n) {
    const u = 3 - n,
      W = this.W,
      h = (122 + u * 12) * lerp(1, T.word, 0.5),
      still = calm.matches;
    if (!this.st.some((s) => s.big3))
      this._cells((c, x, H) => {
        if (c !== ':') this.toss(c, x, DY + H / 2, H, (x - W / 2) * 4, -420, (x - W / 2) * 0.08, { life: 0.7 });
      });
    for (const s of [...this.st]) this.throw(s, u & 1 ? 330 : -330, -380, u & 1 ? 7 : -7);
    this.stand(n, W / 2, 56 + h / 2, h, {
      from: still ? [0, 0] : [0, -300],
      dur: 0.08,
      size: still ? 1 : 1.3,
      kick: 0.5,
      tilt: [-0.05, 0.05, -0.02][u],
      is: { big3: true },
      land: () => {
        play('don', 0.8 + u * 0.12, 1.12 - u * 0.1);
        play('boom', 0.35 + u * 0.2, 1.1 - u * 0.12);
        if (still) return;
        this.shake = Math.max(this.shake, (0.4 + u * 0.25) * LV(0, 1.6));
        this.rope.kick(W / 2, 520 + u * 200, 60);
        this.beat.v += 6 + u * 2;
        this.chips(W / 2, 20, 4 + u * 2, 0.8 + u * 0.15, 0.8);
        for (const s of [-1, 1]) this.puff(W / 2 + s * 74, 104, s * 120, -8, 30 + u * 6);
        this.mark('ticks', { x: W / 2, y: 54, r: h * 0.55, len: 26 + u * 6 });
      },
    });
  }
  _done() {
    clearTimeout(this.tm);
    hum('rumble', 0);
    const W = this.W,
      still = calm.matches;
    if (!still) this._gos((x, base, h, i) => this.toss('go', x, base, h, (x - W / 2) * 3.4, -560 - 60 * i, (i - 1.5) * 3));
    this._drop();
    this.bd.x = this.bd.v = 0;
    this._left = 0;
    this.n = 0;
    this._mode('ring');
    this._show();
    this.wave = 0;
    this.age = 0;
    this.say.textContent = 'Time is up';
    play('boom', 0.8, 1.1);
    this.burst(W / 2 + 26, 40, (W + 220) / 1000, 0.07);
    this.rope.kick(W / 2, 700, 80);
    const room = W + 2 * Math.min(this.bl, this.br, 66) - 14,
      gs = ['ji', 'ri', 'ri', 'ri', 'ri', ['e', 0.95]];
    let h = 112 * T.word,
      r = row(gs, h, -0.02);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.02);
    }
    r.forEach((c, i) =>
      this.stand(c.g, W / 2 + c.x - r.w / 2, 8 - 10 * Math.sin((i / 5) * Math.PI), c.h, {
        delay: still ? 0 : 0.05 + i * 0.05,
        from: still ? [0, 0] : [0, 90],
        size: still ? 1 : 1.25,
        tilt: lerp(-0.08, 0.08, i / 5),
        is: { i, ring: true },
        land: () => play('tick', 0.5, 1 + i * 0.08),
      }),
    );
    clearTimeout(this.tk);
    this.tk = setTimeout(() => this.quiet(), T.ringFor * 1000);
    this.emit('done');
    go(this);
  }
  quiet(on) {
    if (this.mode !== 'ring') return;
    clearTimeout(this.tk);
    hum('ring', 0);
    play('thud', 0.55, 1.2);
    for (const s of [...this.st]) {
      const u = (s.i ?? 2.5) - 2.5;
      this.throw(s, u * 120, -360 - 40 * rnd(0, 3), u * 2.2, { life: 0.75 });
    }
    this.tremble = 0;
    if (!calm.matches) {
      this.rope.kick(this.W / 2, 420, 70);
      this.puff(this.W / 2 - 60, 6, -120, -40, 30);
      this.puff(this.W / 2 + 60, 6, 120, -40, 30);
    }
    this.say.textContent = '';
    this._mode('idle');
    this._left = this.total;
    if (!on) {
      this.n = this.total;
      this._show();
      this.emit('reset');
    }
    go(this);
  }
  step(dt) {
    this._check();
    let busy = this.rope.step(dt);
    for (const c of this.cells) {
      c.z.step(dt);
      if (!c.z.still) busy = true;
    }
    const m = this.mode,
      l = this.left,
      live = m === 'run' || m === 'pause';
    clearTimeout(this.tn);
    this.bd.to = live ? Math.max(clamp(1 - l / Math.min(this.total, T.build)), 0.12 * clamp(1 - l / this.total)) : 0;
    const b = this.bd.x,
      still = calm.matches;
    if (m === 'run') hum('rumble', 0.7 * b * b, lerp(0.8, 1.2, b));
    this.jit = still || m === 'pause' ? 0 : clamp((b - 0.14) / 0.86) ** 1.4 * T.shudder * LV(0, 1.7);
    if (m === 'ring') {
      hum('ring', 0.5);
      this.age += dt;
      const k = 1;
      this.tremble = still ? 0 : 1.7 * T.shudder * k;
      if (!still) {
        busy = true;
        const w = this.age / 0.62;
        if (Math.floor(w) !== this.wave) {
          this.wave = Math.floor(w);
          this.mark('arcs', { x: this.W / 2, y: PH / 2, rx: this.W / 2 + 25, ry: PH * 0.62, life: 0.5 });
        }
        for (const s of this.st)
          if (s.down) {
            const p = (this.age * 1.6 - s.i * 0.11) % 1;
            if (p > 0 && p < 0.06) s.sq.v = -5.5;
          }
      }
    } else this.tremble = live && this.st.length ? 0.5 * T.shudder : 0;
    if (still) this.tremble = 0;
    if (m === 'run') {
      if (this.jit > 0 || this.st.length) busy = true;
      else this.tn = setTimeout(() => go(this), Math.max(8, (l - this.n + 1) * 1000 + 6));
    }
    return busy;
  }
  _cells(f) {
    const u = this.cells.reduce((a, c) => a + (c.c === ':' ? 0.36 : 0.8), 0),
      h = Math.min(DIG, (this.W - 40) / u);
    let x = this.W / 2 - (u * h) / 2;
    for (const c of this.cells) {
      const w = (c.c === ':' ? 0.36 : 0.8) * h;
      f(c.c, x + w / 2, h, c);
      x += w;
    }
  }
  // where the four ゴ stand: they start hidden behind the panel and climb
  _gos(f) {
    const b = this.bd.x;
    if (b < 0.02) return;
    const W = this.W,
      span = lerp(W - 30, W + 2 * Math.min(this.bl, this.br, 34) - 26, b);
    for (let i = 0; i < 4; i++) {
      const h = lerp(56, T.tall, b) * T.word * [0.9, 1.06, 0.98, 1.12][i],
        r = out(clamp(b * 1.45 - [0.12, 0, 0.2, 0.05][i]));
      f(W / 2 - 6 + ((i - 1.5) * span) / 4, lerp(h + 16, 3, r) - Math.max(-0.4, this.beat.x) * h * 0.16, h, i);
    }
  }
  _top(x) {
    return this.rope.at(x);
  }
  paint(g) {
    const W = this.W,
      t = Loud.clock,
      ring = this.mode === 'ring' && !calm.matches ? T.shudder * LV(0.2, 1.5) : 0,
      j = this.jit || 0,
      dx = Math.sin(t * 83) * (ring * 2.6 + j * 0.9),
      dy = Math.cos(t * 71) * (ring * 1.4 + j * 0.7),
      rot = Math.sin(t * 67) * ring * 0.012;
    this.row.style.setProperty('--flat', T.flat);
    this.row.style.translate = dx || dy ? `${dx}px ${dy + this._top(W / 2) * 0.5}px` : '';
    this.row.style.rotate = rot ? rot + 'rad' : '';
    const L = [];
    this._gos((x, base, h, i) =>
      put(L, 'go', x + Math.sin(t * 61 + i * 5) * j * 2.6, base - h / 2 + Math.cos(t * 53 + i * 3) * j * 2.6, h, {
        r: [-0.09, 0.04, -0.03, 0.08][i] + Math.sin(t * 47 + i * 2) * j * 0.012,
        y: clamp(this.bd.x * 1.6),
        sy: 1 + this.beat.x * 0.1,
      }),
    );
    if (L.length) letters(g, L);
    this.marks('puff', 'arcs');
    g.save();
    g.translate(W / 2 + dx, PH / 2 + dy);
    g.rotate(rot);
    g.translate(-W / 2, -PH / 2);
    const p = slab(
      0,
      0,
      W,
      PH,
      24,
      (x) => this._top(x),
      (x) => this._top(x) * 0.5,
    );
    g.strokeStyle = PAPER;
    g.lineWidth = 12;
    if (L.length || this.boom) g.stroke(p);
    box(g, p, 4.8);
    g.save();
    g.clip(p);
    const b = this.mode === 'ring' ? 0.8 : this.bd.x;
    dots(g, 0, 0, W, PH + 30, (x, y) => clamp((y / PH - lerp(0.8, 0.46, b)) * 2) * (0.55 + 0.45 * Math.abs(x / W - 0.5) * 2));
    g.restore();
    edge(g, p);
    if (!this.st.some((s) => s.big3) && !(this.mode === 'ring' && this.age < 0.09 && !calm.matches)) {
      const D = [];
      this._cells((c, x, h, q) => {
        const y = DY + this._top(x) * 0.8;
        if (c === ':') {
          g.fillStyle = INK;
          for (const s of [-1, 1]) {
            g.beginPath();
            g.ellipse(x, y + s * h * 0.2 + h * 0.03, Math.max(0, h * 0.075), Math.max(0, h * 0.085), 0.3, 0, TAU);
            g.fill();
          }
        } else put(D, c, x, y + (h * (1 - q.z.x)) / 2, h, { e: 0, sy: q.z.x, sx: 1 + (1 - q.z.x) * 0.3 });
      });
      letters(g, D);
    }
    g.restore();
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-timer', LoudTimer);
