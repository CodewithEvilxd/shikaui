// uses: art=do,da1,da2,n1,n2,e1,o1,e2,o2,dash,burst,q,chip snd=don,boom,drop
// ───────── loud-slider ─────────
// A plain volume slider until you grab it. Then its track spells ドーン!! : ド is stamped on the left end,
// the long-vowel dash ー is the filled part and stretches as you drag, and ン!! slams in past the end at full.
knobs({
  crescendo: { value: 0.6, min: 0, max: 1.4, step: 0.02, group: 'Word', label: 'Grows with volume' },
  dash: { value: 28, min: 16, max: 44, step: 1, group: 'Word', label: 'Dash thickness' },
  tremble: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Tremble' },
  bend: { value: 1, min: 0, max: 2.5, step: 0.05, group: 'Motion', label: 'Track bend' },
  burst: { value: 1, min: 0, max: 1.5, step: 0.02, group: 'Motion', label: 'Burst at full' },
});
const DASH = ART.dash,
  DW = ART.dashBox[0],
  CAP_L = 190,
  CAP_R = 300,
  DO = { w: ART.doBox[0], arm: 722, mid: 528 };
const R = 14,
  TH = 19; // thumb radius, track height
class LoudSlider extends Stage {
  static observedAttributes = ['value', 'label', 'min', 'max', 'step', 'disabled'];
  static css = `:host{width:340px}label{position:relative;z-index:1;display:flex;gap:.5em;margin:0 2px 6px;width:max-content;paint-order:stroke;-webkit-text-stroke:7px var(--loud-page,#FEF9F5);will-change:transform}
output{font-weight:500;font-variant-numeric:tabular-nums;color:#6d6862;-webkit-text-stroke:inherit}
.hit{position:relative;z-index:1;height:44px;touch-action:pan-y;cursor:grab}.hit:active{cursor:grabbing}
input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}
.ring{position:absolute;z-index:1;width:44px;height:44px;left:-22px;top:-22px;border-radius:50%;border:3px solid ${INK};opacity:0;pointer-events:none}
input:focus-visible~.ring{opacity:1}`;
  bleed = [240, 360, 480, 250];
  origin() {
    return this.hit.offsetTop + 22;
  }
  html() {
    const a = (k, d) => this.safe(k, d);
    return `<label for="r"><span></span><output for="r"></output></label><div class="hit"><input id="r" type="range" min="${a('min', 0)}" max="${a('max', 100)}" step="${a('step', 1)}" value="${a('value', 0)}"><div class="ring"></div></div>`;
  }
  setup() {
    this.lab = this.$('label');
    this.outp = this.$('output');
    this.input = this.$('input');
    this.hit = this.$('.hit');
    this.ring = this.$('.ring');
    this.$('span').textContent = this.attr('label', 'Volume');
    this.pos = new Spring(this._k(), 900, 46);
    this.vel = 0;
    this.held = false;
    this.keyT = 0;
    this.H = this.spring(this._H(), 260, 20);
    this.squash = this.spring(1, 620, 17);
    this.punch = this.spring(0, 520, 15);
    this.hop = this.spring(0, 420, 21);
    this.thick = this.spring(TH, 420, 15);
    this.smear = this.spring(0, 700, 38);
    this.word = null;
    this.tail = null;
    this.quiet = null;
    this.lastTick = 0;
    this.rope = new Rope(-20, 360, 44);
    this.lastStep = Math.floor(this._k() * 10);
    this._show();
    this._events();
  }
  sized() {
    this.rope.span(-20, this.W + 20);
  }
  attributeChangedCallback(k, _, v) {
    if (!this.input) return;
    if (k === 'label') this.$('span').textContent = v;
    else if (k === 'value') this.value = v;
    else if (k === 'disabled') this.input.disabled = v !== null;
    else this.input[k] = v;
  }
  start0() {
    this.value = this.attr('value', 0);
  }
  get value() {
    return +this.input.value;
  }
  set value(v) {
    this.input.value = v;
    this.pos.to = this._k();
    this._show();
    go(this);
  }
  _k() {
    const { min, max, value } = this.input;
    return (value - min) / (max - min || 1);
  }
  _show() {
    this.outp.textContent = this.input.value;
    this.internals?.setFormValue?.(this.input.value);
  }

  // ───────── input ─────────
  _events() {
    const at = (e) => {
      const r = this.hit.getBoundingClientRect();
      return (e.clientX - r.left - R) / (r.width - R * 2);
    };
    let off = 0,
      id = null,
      from = 0;
    this.hit.addEventListener('pointerdown', (e) => {
      if (e.button || this.input.disabled) return;
      wake();
      id = e.pointerId;
      try {
        this.hit.setPointerCapture(id);
      } catch {}
      const k = at(e),
        grab = Math.abs(k - this.pos.x) * (this.W - R * 2) < R + 6;
      off = grab ? this.pos.x - k : 0;
      from = this.value;
      this.input.focus({ preventScroll: true, focusVisible: false });
      this.dragging = true;
      this._set(k + off);
      this._grab();
    });
    this.hit.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) this._set(at(e) + off);
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      this.dragging = false;
      this.pos.to = this._k();
      this._release();
      if (this.value !== from) this.emit('change');
    };
    this.hit.addEventListener('pointerup', end);
    this.hit.addEventListener('pointercancel', end);
    this.input.addEventListener('input', () => {
      wake();
      this._show();
      this.pos.to = this._k();
      if (!this.held) this._grab(true);
      this.keyT = 0.75;
      go(this);
    });
  }
  _set(k) {
    k = clamp(k);
    const i = this.input,
      was = i.value,
      lo = +i.min,
      hi = +i.max;
    i.value = lo + k * (hi - lo);
    this.pos.to = k;
    this.jump = true;
    if (i.value !== was) {
      this._show();
      this.emit('input');
    }
    go(this);
  }

  // ───────── the word ─────────
  _loud() {
    return 0.12 + 0.88 * this.pos.x ** 1.4;
  }
  _grab() {
    this.held = true;
    this.keyT = 0;
    if (this.word) return;
    this.word = { t: 0, down: false };
    this.H.x = this.H.to = this._H();
    this.quiet && (this.quiet.end = true);
    go(this);
  }
  _H() {
    return 112 * T.word * (1 + T.crescendo * this.pos.x);
  }
  _land() {
    this.word.down = true;
    this.squash.x = calm.matches ? 1 : 0.62;
    this.squash.v = 0;
    this.thick.v += 240;
    this._thump(0, 1250);
    play('don', this._loud(), 0.94);
    this.lastTick = Loud.clock + 0.07;
    this.lastStep = Math.floor(this.pos.x * 10 + 1e-3);
    if (calm.matches) return;
    const f = this._do();
    this.fx.push(
      { k: 'ticks', t: 0, life: 0.34, x: f.x + f.w * 0.3, y: f.y + f.h * 0.5, r: f.h * 0.62 },
      { k: 'tone', t: 0, life: 0.55, x: f.x + f.w * 0.95, y: f.y + f.h * 0.62, r: f.h * 0.62 },
    );
  }
  _release() {
    if (!this.held) return;
    this.held = false;
    if (this.tail) this._dropTail();
    if (this.word) {
      if (this.word.down) {
        this._dropDo();
        play('drop', 0.75 * this._loud());
      }
      this.word = null;
    }
    this.thick.to = TH;
    if (!calm.matches && this.pos.x > 0.03) this.fx.push({ k: 'star', t: -0.42, life: 0.6, x: () => this._tx() + 25, y: -34 });
    if (this._k() < 0.004) this._hush();
    go(this);
  }
  _hush() {
    if (!this.quiet) this.quiet = { t: 0, end: false };
  }
  _max() {
    const fast = clamp(Math.abs(this.vel) / 1600);
    this.tail = { t: 0 };
    this._thump(this.W, 1500);
    play('boom', 1);
    if (T.burst > 0.02) this.burst(this.W - R, 0, ((this.W + 175) / 640) * (0.86 + 0.14 * fast) * T.burst);
    this.chips(this.W - R, 0);
  }
  _thump(x, v) {
    this.rope.kick(x, v * T.bend);
  }
  _bend(x) {
    return this.rope.at(x);
  }
  _tx() {
    return R + this.pos.x * (this.W - R * 2);
  }
  // where ド stands: its arm runs into the start of the dash; pushed right when the page has no room on the left
  _do() {
    const h = this.H.x * (1 + this.punch.x),
      s = h / 1000,
      x = Math.max(6 - this.bl, 13 - DO.arm * s);
    return { x, y: -DO.mid * s, w: DO.w * s, h, s, arm: x + DO.arm * s };
  }
  _tailBox() {
    const f = this._do(),
      U = ART.nBox[0] - 70 + ART.eBox[0],
      edge = this.W + this.br - 10,
      s = Math.min((this.H.x * 1.12) / 1000, (edge - f.x - f.w - 10) / U),
      w = U * s,
      x = Math.min(this.W + 8, edge - w),
      up = clamp((this.W + 8 - x) / 90);
    return { s, x, y: -ART.nBox[1] * s * lerp(0.74, 1, up) - up * 26 };
  }
  _pieces() {
    const b = this._tailBox(),
      s = b.s,
      ex = b.x + (ART.nBox[0] - 70) * s,
      ey = b.y - 235 * s;
    return [
      ['n1', b.x, b.y, 0],
      ['n2', b.x, b.y, 0],
      ['e1', ex, ey, 0.05],
      ['o1', ex, ey, 0.05],
      ['e2', ex, ey, 0.09],
      ['o2', ex, ey, 0.09],
    ].map(([k, x, y, d]) => ({ k, x, y, s, d }));
  }
  _fall(k, x, y, s, vx, vy, w) {
    if (calm.matches) return;
    const P = PIECE[k];
    this.deb.push({ piece: k, x: x + P.cx * s, y: y + P.cy * s, vx, vy, r: 0, w, s, t: 0, life: 0.78 });
  }
  _dropDo() {
    const f = this._do();
    this._fall('do', f.x, f.y, f.s, -26, -150, -1.5);
    this._fall('da1', f.x, f.y, f.s, 40, -290, 3.4);
    this._fall('da2', f.x, f.y, f.s, 110, -240, 5.2);
  }
  _dropTail() {
    for (const p of this._pieces()) {
      if (this.tail.t < p.d + 0.05) continue;
      const i = 'n1n2e1o1e2o2'.indexOf(p.k) / 2;
      this._fall(p.k, p.x, p.y, p.s, 60 + i * 30, -120 - rnd(0, 150), p.k === 'n2' ? 1.6 : rnd(-3, 4));
    }
    this.tail = null;
  }

  step(dt, real) {
    const x0 = this._tx();
    if (this.dragging && this.word) {
      const p = this.pos;
      if (dt) {
        p.x += (p.to - p.x) * (1 - Math.exp(-dt * 55));
        p.v = 0;
      }
    } else if (dt) this.pos.step(dt);
    this.pos.x = clamp(this.pos.x, -0.02, 1.02);
    if (dt) this.vel = lerp(this.vel, (this._tx() - x0) / dt, 0.5);
    const v = this.pos.x,
      sp = Math.abs(this.vel),
      W = this.W;
    if (this.keyT > 0 && !this.dragging) {
      this.keyT -= real;
      if (this.keyT <= 0) this._release();
    }
    if (this.word) {
      this.word.t += real;
      if (!this.word.down && (this.word.t > 0.075 || calm.matches)) this._land();
      if (this.word.down) {
        this.thick.to = T.dash * (1 + 0.32 * T.crescendo * v) * (1 - 0.3 * clamp(sp / 2400));
        const st = Math.floor(v * 10 + 1e-3);
        if (st !== this.lastStep) {
          if (Loud.clock - this.lastTick > 0.05 && st > 0 && st < 10) {
            this.punch.v += 1.5;
            this._thump(0, 330 + 330 * v);
            play('don', 0.42 * this._loud(), 0.95 + 0.07 * st);
            this.lastTick = Loud.clock;
          }
          this.lastStep = st;
        }
        if (v > 0.992 && !this.tail) this._max();
        else if (v < 0.965 && this.tail) {
          this._dropTail();
          play('drop', 0.6 * this._loud(), 1.12);
        }
        if (v < 0.004 && this.word.t > 0.35 && this.moved) {
          this._dropDo();
          this.word = null;
          this.thick.to = TH;
          this._hush();
        }
      }
      if (v > 0.03) this.moved = true;
    } else {
      this.lastStep = Math.floor(v * 10 + 1e-3);
      if (this.held && v > 0.012) {
        this.word = { t: 0, down: false };
        this.quiet && (this.quiet.end = true);
      }
      if (!this.held) this.moved = false;
    }
    if (this.tail) this.tail.t += dt;
    this.H.to = this._H();
    this.smear.to = calm.matches ? 0 : clamp(this.vel / 52, -34, 34);
    if (sp > 620 && this.held && dt && !calm.matches && (this.lineT = (this.lineT || 0) + dt * clamp(sp / 700, 1, 4)) > 0.03) {
      this.lineT = 0;
      const dir = Math.sign(this.vel);
      for (const side of [-1, 1])
        this.fx.push({
          k: 'line',
          t: 0,
          life: rnd(0.16, 0.28),
          x: this._tx() - dir * rnd(-14, 46),
          y: side * rnd(24, 54),
          len: clamp(sp / 8, 60, 190) * rnd(0.55, 1),
          dir,
          w: rnd(2, 4.2),
        });
    }
    const ring = this.rope.step(dt);
    if (this.quiet) {
      const q = this.quiet;
      q.t += dt;
      if (!q.end && !this.held && q.t > 2.2) q.end = true;
      if (q.end) {
        q.o = (q.o || 0) + dt;
        if (q.o > 0.22) this.quiet = null;
      }
    }
    // the label hops out of the way of ド
    const f = this._do(),
      top = this.word ? Math.min(0, f.y + 28 - 9) : 0;
    this.hop.to = top;
    this.lab.style.transform = Math.abs(this.hop.x) > 0.1 ? `translateY(${this.hop.x.toFixed(2)}px)` : '';
    this.ring.style.transform = `translate(${this._tx()}px,22px)`;
    return this.held || this.word || this.quiet || ring || this.dragging || !this.pos.still;
  }

  // ───────── drawing: second ink first, then white edges, then black ─────────
  _rope(g, a, b) {
    g.beginPath();
    g.moveTo(a, this._bend(a));
    for (let x = a + 5; x < b; x += 5) g.lineTo(x, this._bend(x));
    g.lineTo(b, this._bend(b));
  }
  _pill(g, a, b, w, col) {
    this._rope(g, a, Math.max(b, a + 0.01));
    g.lineWidth = w;
    g.strokeStyle = col;
    g.stroke();
  }
  _dashPath(x0, x1, th) {
    const L = x1 - x0;
    if (L < 6) return null;
    const s = th / 200;
    let cl = CAP_L * s,
      cr = CAP_R * s;
    const f = Math.min(1, L / (cl + cr));
    cl *= f;
    cr *= f;
    const grow = 0.34 * T.crescendo * this.pos.x;
    return toPath(DASH, (x, y, o) => {
      const px =
        x < CAP_L
          ? (x / CAP_L) * cl
          : x > DW - CAP_R
            ? L - ((DW - x) / CAP_R) * cr
            : cl + ((x - CAP_L) / (DW - CAP_L - CAP_R)) * (L - cl - cr);
      o[0] = x0 + px;
      o[1] = this._bend(x0 + px) + y * s * (1 - grow * 0.4 + grow * (px / L));
    });
  }
  paint(g) {
    const W = this.W,
      t = Loud.clock,
      v = this.pos.x;
    const tx = this._tx(),
      sm = this.smear.x,
      loud = calm.matches ? 0 : T.tremble * (this.held ? v * v : 0) * (this.tail ? 1.7 : 1),
      jit = (p, a = 1) => (Math.sin(t * 61 + p * 5.1) * 0.6 + Math.sin(t * 103 + p * 2.3) * 0.4) * loud * a;
    const burst = this.boom,
      f = this._do(),
      down = this.word && this.word.down;
    // dash: the filled part of the track
    const th = this.thick.x,
      rough = down || Math.abs(th - TH) > 1.2,
      start = down ? Math.max(4, f.arm + 2) : 1,
      dash = rough ? this._dashPath(start, tx + 5 - Math.max(0, sm) * 0.2, th) : null;
    // second ink
    const o = 4.2;
    g.save();
    g.translate(o, o);
    this._pill(g, TH / 2, W - TH / 2, TH, T.flat);
    if (dash) {
      g.fillStyle = T.flat;
      g.fill(dash);
    }
    this._thumb(g, tx, sm, T.flat);
    g.restore();
    if (burst) {
      this._pill(g, TH / 2, W - TH / 2, TH + 11, PAPER);
      if (dash) {
        g.strokeStyle = PAPER;
        g.lineWidth = 10;
        g.stroke(dash);
      }
      this._thumb(g, tx, sm, PAPER, 10);
    }
    // track, fill, dash, thumb
    this._pill(g, TH / 2, W - TH / 2, TH, INK);
    this._pill(g, TH / 2, W - TH / 2, TH - LINE * 2, PAPER);
    if (tx > R + 1) this._pill(g, TH / 2, tx, TH - 1, INK);
    this.marks('line');
    if (dash) {
      g.save();
      g.translate(0, jit(3, 0.5));
      g.fillStyle = INK;
      g.fill(dash);
      g.restore();
    }
    // letters that stand
    const list = [];
    if (this.word) {
      const k = clamp(this.word.t / 0.075),
        sy = down ? this.squash.x : lerp(1.75, 1.35, k),
        sx = down ? 1 + (1 - sy) * 0.55 : 0.72,
        dy = down ? 0 : -170 * (1 - k * k),
        base = f.y + f.h,
        mx = f.x + f.w * 0.36;
      if (this.word.t > 0.012 || down)
        for (const [i, k2] of ['do', 'da1', 'da2'].entries())
          list.push({
            k: k2,
            s: f.s,
            m: (c) => {
              c.translate(mx + jit(i, 1.5), base + dy + this._bend(4) * 0.8 + jit(i + 7, 1.5));
              c.scale(sx, sy);
              c.rotate(i ? jit(i + 11, 0.012) : 0);
              c.translate(f.x - mx, -f.h);
              c.scale(f.s, f.s);
            },
          });
    }
    if (this.tail)
      for (const p of this._pieces()) {
        const k = (this.tail.t - p.d) / 0.09;
        if (k <= 0) continue;
        const P = PIECE[p.k],
          z = k < 1 ? lerp(2.1, 0.9, out(k)) : 1 - 0.1 * Math.exp(-(k - 1) * 1.6) * Math.cos((k - 1) * 2.4),
          cx = p.x + P.cx * p.s,
          cy = p.y + P.cy * p.s,
          far = k < 1 ? 1 - out(k) : 0;
        list.push({
          k: p.k,
          s: p.s * z,
          m: (c) => {
            c.translate(cx + far * 60 + jit(P.cx, 1.7), cy - far * 40 + jit(P.cy, 1.7));
            c.rotate(jit(P.cx + 1, 0.016));
            c.scale(z * p.s, z * p.s);
            c.translate(-P.cx, -P.cy);
          },
        });
      }
    if (list.length) letters(g, list);
    // the thumb rides on top of the word, so you can always see what you are holding
    this._thumb(g, tx, sm, INK);
    this._thumb(g, tx, sm, PAPER, -LINE * 2);
    this.loose();
    this.marks('ticks', 'star');
    if (this.quiet) this._shhh(this.quiet);
  }
  _thumb(g, x, sm, col, grow = 0) {
    const a = x - Math.max(0, sm),
      b = x - Math.min(0, sm),
      w = R * 2 * (1 - Math.abs(sm) / 260) + grow;
    this._pill(g, a, b, w, col);
  }
  _shhh(q) {
    const lx = this.lab.offsetLeft + this.lab.offsetWidth + 12,
      w = Math.min(150, this.W - lx - 48);
    hush(this.g, this.W - w - 32, w, -37, 0.105, out(clamp(q.t / 0.75)), q.end ? 1 - clamp((q.o || 0) / 0.22) : 1);
  }
}
define('loud-slider', LoudSlider);
