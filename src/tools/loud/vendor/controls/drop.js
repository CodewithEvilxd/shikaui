// uses: art=po,poL,poR,poO,do,da1,da2,sa,tuA,tuB,tuC,su,go1,go2,shA,shB,shC,dash,n1,n2,burst,chip,puff snd=thud,boom,poko,drop,pop,key
// ───────── loud-drop ─────────
// A file weighs what it weighs. A small one lands with ポトッ, a photo with ドサッ, and a film comes down with ズシーン, sags the tray and shakes the page.
// Drop real files, tap to browse, or call tray.take({ name, size }, clientX, clientY). Fires `add` and `remove`. It only reads the name and the size.
knobs({
  sag: { value: 30, min: 0, max: 50, step: 1, group: 'Motion', label: 'How far the tray sags' },
  fall: { value: 1, min: 0.5, max: 2, step: 0.05, group: 'Motion', label: 'Fall speed' },
  tall: { value: 122, min: 70, max: 150, step: 2, group: 'Word', label: 'Heaviest word size' },
  stay: { value: 0.5, min: 0.1, max: 1.6, step: 0.02, group: 'Word', label: 'How long the word stays' },
});
const TW = 360,
  TH = 156,
  SLOTS = 3;
const weigh = (b) => clamp((Math.log10(Math.max(1, b)) - 3) / 6.3),
  bytes = (b) => {
    const u = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    while (b >= 1000 && i < 4) {
      b /= 1000;
      i++;
    }
    return `${b < 10 && i > 1 && b % 1 >= 0.05 ? b.toFixed(1) : Math.round(b)} ${u[i]}`;
  };
class LoudDrop extends Stage {
  static css = `:host{width:${TW}px;height:${TH}px}.pick{position:absolute;inset:0;z-index:1;width:100%;height:100%;opacity:0;cursor:pointer;font-size:0}.pick::file-selector-button{cursor:pointer}.ring{position:absolute;inset:0;border-radius:24px;outline:3px solid ${INK};outline-offset:7px;opacity:0;pointer-events:none}.pick:focus-visible~.ring{opacity:1}.f{position:absolute;z-index:2;top:14px;bottom:12px;width:${100 / SLOTS}%;border-radius:14px}.f:focus-visible{outline:3px solid ${INK};outline-offset:-6px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [320, 535, 320, 200];
  html() {
    return `<input class="pick" type="file" multiple aria-label="${this.safe('label', 'Drop a file here')}, or browse"><i class="ring"></i><div class="fs"></div><span class="vh" role="status"></span>`;
  }
  setup() {
    this.pick = this.$('.pick');
    this.fs = this.$('.fs');
    this.say = this.$('[role=status]');
    this.list = [];
    this.out = [];
    this.q = [];
    this.hov = this.spring(0, 420, 24);
    this.sink = this.spring(0, 300, 13);
    this.rope = new Rope(0, TW, 46, 2600, 17, 1500);
    this.dents = [];
    this.leave = 0;
    this.march = 0;
    let depth = 0;
    this.pick.addEventListener('change', () => {
      wake();
      [...this.pick.files].forEach((f) => this.take(f));
      this.pick.value = '';
    });
    const files = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
    this.addEventListener('dragenter', (e) => {
      if (files(e)) {
        e.preventDefault();
        depth++;
        this.hover = true;
      }
    });
    this.addEventListener('dragover', (e) => {
      if (files(e)) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }
    });
    this.addEventListener('dragleave', () => {
      depth = Math.max(0, depth - 1);
      if (!depth) this.hover = false;
    });
    this.addEventListener('drop', (e) => {
      if (!files(e)) return;
      e.preventDefault();
      depth = 0;
      this.hover = false;
      [...e.dataTransfer.files].forEach((f) => this.take(f, e.clientX, e.clientY));
    });
  }
  sized() {
    this.rope.span(0, this.W);
  }
  get files() {
    return this.list.map((f) => f.file);
  }
  get hover() {
    return !!this.hov.to;
  }
  set hover(v) {
    this.hov.to = v ? 1 : 0;
    go(this);
  }
  _x(i) {
    return 14 + ((this.W - 28) * (i + 0.5)) / SLOTS;
  }
  take(file, cx, cy) {
    const p = weigh(file.size),
      n = file.name || 'file',
      r = this.getBoundingClientRect(),
      f = {
        file,
        n,
        p,
        s: bytes(file.size),
        ext: (n.match(/\.(\w{1,4})$/)?.[1] || '').toUpperCase(),
        rest: lerp(36, 66, p),
        h: new Spring(lerp(40, 112, p), 300, 19),
        j: new Spring(0, 420, 15),
        sq: new Spring(1, 520, 15),
        t: 0,
        down: false,
      };
    if (cx === undefined || (cx === 0 && cy === 0)) {
      f.x0 = null;
      f.y0 = -150 - 40 * p;
    } else {
      f.x0 = clamp(cx - r.left, 20, this.W - 20);
      f.y0 = clamp(cy - r.top, -200, TH / 2 - 6);
    }
    f.dur = (calm.matches ? 0.001 : lerp(0.3, 0.2, p) * Math.sqrt(clamp((TH / 2 - 10 - f.y0) / 200, 0.12, 1.2))) / T.fall;
    this.q.push(f);
    go(this);
    return f;
  }
  _start(f) {
    if (this.list.length === SLOTS) this._remove(this.list[0], true);
    f.i = this.list.length;
    this.list.push(f);
    f.x0 ??= this._x(f.i);
    f.t = 0;
  }
  _slots() {
    this.list.forEach((f, i) => {
      f.i = i;
      f.mx ??= new Spring(this._x(i), 340, 28);
      f.mx.to = this._x(i);
    });
    const had = this.root.activeElement?.className === 'f';
    this.fs.replaceChildren(
      ...this.list
        .filter((f) => f.down)
        .map((f) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'f';
          b.style.left = `${(f.i * 100) / SLOTS}%`;
          b.setAttribute('aria-label', `Remove ${f.n}, ${f.s}`);
          b.onclick = () => {
            wake();
            this._remove(f);
          };
          return b;
        }),
    );
    if (had) (this.fs.lastChild || this.pick).focus({ preventScroll: true });
  }
  _remove(f, quiet) {
    this.list = this.list.filter((q) => q !== f);
    if (!calm.matches)
      this.out.push({
        f,
        x: f.mx?.x ?? f.x0,
        y: 58,
        vx: quiet ? -240 : rnd(-70, 70),
        vy: quiet ? -300 : -520,
        r: 0,
        w: quiet ? -5 : rnd(-6, 6),
        t: 0,
      });
    this._slots();
    if (!quiet) {
      play('pop', 0.4, 1.3 - 0.5 * f.p);
      this.rope.kick(this._x(f.i), -260, 40);
      this.say.textContent = `${f.n} removed`;
    }
    this.emit('remove', { name: f.n, size: f.file.size });
    go(this);
  }
  _land(f) {
    const p = f.p,
      still = calm.matches,
      x = f.x0,
      big = p > 0.84,
      mid = p > 0.32;
    f.down = true;
    f.mx = new Spring(x, 340, 28);
    this._slots();
    f.h.to = f.rest;
    f.sq.x = still ? 1 : lerp(0.8, 0.5, p);
    if (still) {
      f.h.x = f.rest;
      f.mx.x = f.mx.to;
    }
    this.say.textContent = `${f.n}, ${f.s}, added`;
    this.emit('add', { name: f.n, size: f.file.size, file: f.file });
    const L = LV(0.35, 1.15),
      d = new Spring(0, lerp(620, 300, p), lerp(21, 13, p));
    d.to = still ? 0 : T.sag * (0.12 + 0.88 * p * p) * L;
    d.v = still ? 0 : 240 + 260 * p;
    this.dents.push({ x, d, t: lerp(0.12, 0.5, p), w: lerp(30, 74, p) });
    this.rope.kick(x, lerp(160, 900, p * p), lerp(24, 60, p));
    if (!still) this.sink.v += lerp(20, 460, p * p) * L;
    for (const o of this.list) if (o !== f && o.down && !still) o.j.v -= lerp(20, 520, p * p) * L;
    if (big) {
      play('boom', 1.1, 0.82);
      play('thud', 1, 0.75);
      this.burst(this.W / 2 + 26, TH * 0.5, (this.W + 260) / 1000, 0.09);
      this.chips(24, 10, 6, 1.1, 0.9);
      this.chips(this.W - 24, 10, 6, 1.1, 0.9);
    } else if (mid) {
      play('thud', 0.55 + 0.6 * p, 1.35 - 0.5 * p);
      this.chips(x, 20, 4, 0.7, 0.7);
      if (!still) this.shake = Math.max(this.shake, 0.4 * LV(0, 1.6));
    } else {
      play('poko', 0.3, 1.35);
      play('key', 0.3, 1.2);
    }
    if (mid)
      for (const s of [-1, 1]) {
        this.puff(this.W / 2 + s * (this.W / 2 + 8), TH - 16, s * lerp(50, 120, p), -20, lerp(28, 60, p));
        if (big) this.puff(this.W / 2 + s * (this.W / 2 - 10), TH + 6, s * 150, 6, 34);
      }
    this.mark('ticks', {
      x,
      y: 52,
      r: f.rest * 0.62,
      len: lerp(12, 34, p),
      set: [
        [-2.6, 0.8, 4.5],
        [-2.2, 1.1, 5],
        [-0.94, 1.1, 5],
        [-0.54, 0.8, 4.5],
      ],
    });
    this._fling(true);
    const gs = big ? ['zu', 'shi', 'bar', 'n'] : mid ? ['do', 'sa', ['tu', 0.84]] : ['po', 'to', ['tu', 0.8]],
      room = this.W + Math.min(this.bl, this.br) * 2 - 16;
    let h = lerp(38, T.tall, big ? 1 : p) * T.word,
      r = row(gs, h, -0.03);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.03);
    }
    const cx = big ? this.W / 2 : clamp(x, r.w / 2 - Math.min(this.bl, 60), this.W - r.w / 2 + Math.min(this.br, 60));
    r.forEach((c, i) =>
      this.stand(c.g, cx + c.x - r.w / 2, (big ? 22 : 8) - c.lift, c.h, {
        delay: i * lerp(0.045, 0.07, p),
        from: still ? [0, 0] : [0, -lerp(60, 240, p)],
        size: still ? 1 : 1.25,
        tilt: [-0.05, 0.02, 0.03, 0.05][i],
        bend: (q) => this._top(q) * 0.7,
        is: { i, n: r.length, p },
        land: () => {
          if (i) play(big ? 'thud' : mid ? 'thud' : 'key', lerp(0.2, 0.7, p), lerp(1.5, 0.9, p) + i * 0.06);
          if (big && !still) {
            this.sink.v += 60 * L;
          }
          if (i === r.length - 1) this.leave = T.stay + 0.4 * p;
        },
      }),
    );
  }
  _fling(fast) {
    if (!this.st.length) return;
    this.leave = 0;
    for (const s of [...this.st]) {
      const u = s.i - (s.n - 1) / 2;
      this.throw(s, u * lerp(60, 170, s.p), -lerp(240, 560, s.p), u * 2.4, { life: 0.5 + 0.35 * s.p });
    }
    if (!fast) play('drop', lerp(0.15, 0.5, this.list.at(-1)?.p || 0), 1.1);
  }
  _top(x) {
    let y = this.rope.at(x);
    for (const { x: q, d, w } of this.dents) y += d.x * Math.exp(-(((x - q) / w) ** 2));
    return y + this.hov.x * 5 * Math.sin(clamp(x / this.W) * Math.PI);
  }
  step(dt) {
    let busy = this.rope.step(dt);
    if (this.q.length && !this.list.some((f) => !f.down)) {
      this._start(this.q.shift());
      busy = true;
    }
    for (const f of [...this.list]) {
      if (!f.down) {
        busy = true;
        f.t += dt;
        if (f.t >= f.dur) this._land(f);
        continue;
      }
      for (const s of [f.h, f.j, f.sq, f.mx]) {
        s.step(dt);
        if (!s.still) busy = true;
      }
    }
    for (const d of this.dents) {
      d.t -= dt;
      if (d.t < 0) d.d.to = 0;
      d.d.step(dt);
      busy = true;
    }
    this.dents = this.dents.filter((d) => d.t > 0 || !d.d.still);
    for (const o of this.out) {
      o.t += dt;
      o.vy += 1700 * dt;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.r += o.w * dt;
    }
    this.out = this.out.filter((o) => o.t < 0.75);
    if (this.leave > 0) {
      busy = true;
      if ((this.leave -= dt) <= 0) this._fling();
    }
    if (this.hov.to && !calm.matches) {
      this.march += dt * 60;
      busy = true;
    }
    return busy || this.out.length > 0 || this.q.length > 0;
  }
  // a sheet of paper with its corner folded; bottom middle at x, y
  _file(g, f, x, y, h, sq = 1, r = 0) {
    const w = h * 0.78,
      c = h * 0.26;
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.scale(1 + (1 - sq) * 0.6, sq);
    g.translate(-w / 2, -h);
    const p = new Path2D();
    p.moveTo(3, 0);
    p.lineTo(w - c, 0);
    p.lineTo(w, c);
    p.lineTo(w, h - 3);
    p.quadraticCurveTo(w, h, w - 3, h);
    p.lineTo(3, h);
    p.quadraticCurveTo(0, h, 0, h - 3);
    p.lineTo(0, 3);
    p.quadraticCurveTo(0, 0, 3, 0);
    p.closePath();
    box(g, p, lerp(2, 4, f.p), 2.6);
    g.save();
    g.clip(p);
    dots(g, 0, 0, w, h, (a, b) => clamp((b / h + (a / w) * 0.35 - 0.78) * 1.9), 4.4, 2);
    g.restore();
    edge(g, p, 2.6);
    g.beginPath();
    g.moveTo(w - c, 0);
    g.lineTo(w - c, c);
    g.lineTo(w, c);
    g.stroke();
    if (h > 44 && f.ext) {
      g.font = `800 ${Math.round(h * 0.2)}px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = INK;
      g.fillText(f.ext, w / 2, h * 0.62);
    } else {
      g.lineWidth = 2;
      for (const k of [0.46, 0.62, 0.78]) {
        g.beginPath();
        g.moveTo(w * 0.22, h * k);
        g.lineTo(w * (k > 0.7 ? 0.56 : 0.78), h * k);
        g.stroke();
      }
    }
    g.restore();
  }
  _fit(g, s, max) {
    if (g.measureText(s).width <= max) return s;
    const e = s.match(/\.\w{1,4}$/)?.[0] || '';
    let n = s.length - e.length;
    while (n > 1 && g.measureText(s.slice(0, n) + '\u2026' + e).width > max) n--;
    return s.slice(0, n) + '\u2026' + e;
  }
  paint(g) {
    const W = this.W,
      H = TH,
      hv = this.hov.x,
      dy = this.sink.x * 0.4;
    this.marks('puff');
    g.save();
    g.translate(0, dy);
    const top = (x) => this._top(x),
      bot = (x) => this._top(x) * 0.72,
      p = slab(0, 0, W, H, 24, top, bot);
    if (this.boom) {
      g.strokeStyle = PAPER;
      g.lineWidth = 13;
      g.stroke(p);
    }
    box(g, p, 4.8 + hv * 2.4);
    g.save();
    g.clip(p);
    const amt = clamp(this.dents.reduce((a, d) => a + d.d.x, 0) / 30);
    dots(g, 0, 0, W, H + 40, (x, y) =>
      Math.max(
        0.9 * clamp((y / H - 0.72) * 2.6) * Math.abs(x / W - 0.5) * 2,
        hv * 0.55,
        amt * clamp(1.2 - Math.abs(y / H - 0.5) * 1.4) * 0.9,
      ),
    );
    g.restore();
    edge(g, p);
    const i = 11,
      q = slab(i, i, W - i * 2, H - i * 2, 15, top, bot);
    g.save();
    g.setLineDash([9, 8]);
    g.lineDashOffset = -this.march;
    g.lineWidth = 2.4;
    g.strokeStyle = hv > 0.5 ? INK : '#8c867e';
    g.stroke(q);
    g.restore();
    const none = 1 - clamp(this.list.length + this.q.length);
    if (none) {
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = INK;
      g.font = `700 17px ${FONT}`;
      g.fillText(this.attr('label', 'Drop a file here'), W / 2, H / 2 - 11 + top(W / 2) * 0.8);
      g.font = `500 15px ${FONT}`;
      g.fillStyle = '#6d6862';
      g.fillText('or tap to browse', W / 2, H / 2 + 14 + top(W / 2) * 0.8);
    }
    for (const f of this.list)
      if (f.down) {
        const x = f.mx.x,
          s = top(x) * 0.85,
          base = 94 + s + f.j.x;
        this._file(g, f, x, base, f.h.x, f.sq.x);
        const k = clamp(1 - Math.abs(f.h.x - f.rest) / 14);
        if (k > 0) {
          g.globalAlpha = k;
          g.textAlign = 'center';
          g.textBaseline = 'alphabetic';
          g.fillStyle = INK;
          g.font = `600 14px ${FONT}`;
          g.strokeStyle = PAPER;
          g.lineWidth = 5;
          const n = this._fit(g, f.n, W / SLOTS - 20);
          g.strokeText(n, x, 115 + s * 0.9);
          g.fillText(n, x, 115 + s * 0.9);
          g.font = `500 13px ${FONT}`;
          g.fillStyle = '#6d6862';
          g.strokeText(f.s, x, 132 + s * 0.9);
          g.fillText(f.s, x, 132 + s * 0.9);
          g.globalAlpha = 1;
        }
      }
    g.restore();
    for (const o of this.out) {
      g.globalAlpha = 1;
      this._file(g, o.f, o.x, o.y + o.f.rest / 2, o.f.rest * (1 - inn(clamp((o.t - 0.45) / 0.3))) || 0.1, 1, o.r);
    }
    for (const f of this.list)
      if (!f.down) {
        const k = clamp(f.t / f.dur),
          y = lerp(f.y0, 94, k * k),
          h = f.h.x;
        g.fillStyle = INK;
        if (!calm.matches)
          for (const u of [-0.32, 0, 0.32])
            lens(g, f.x0 + u * h * 0.7, y - h - 10, f.x0 + u * h * 0.7, y - h - 10 - (30 + 90 * k) * (1 - Math.abs(u)), 2.6);
        this._file(g, f, f.x0, y, h, 1 + 0.12 * k, 0.1 * (1 - k));
      }
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-drop', LoudDrop);
