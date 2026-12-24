// uses: art=su,go1,go2,ka,shA,shB,shC,ya,n1,n2,e1,o1,re,burst,puff,chip snd=drag,don,clang,boom,drop,key
// ───────── loud-approve ─────────
// Something heavy has to be pushed all the way across. ズ ズ ズ is the scrape: one is stamped behind the knob at every quarter, each bigger.
// At the end it locks: ガシャン! comes down like a gate and black ink runs back down the track. Let go early and the knob rolls home and knocks the letters out.
knobs({
  weight: { value: 1, min: 0.2, max: 2.5, step: 0.05, group: 'Motion', label: 'How heavy the knob is' },
  shudder: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Shudder' },
  gate: { value: 104, min: 60, max: 140, step: 2, group: 'Word', label: 'Lock word size' },
  stay: { value: 1, min: 0.3, max: 2.5, step: 0.05, group: 'Motion', label: 'How long the lock word stays' },
});
const AH = 64,
  KR = 25,
  PAD = 7,
  ZU = [46, 52, 59];
class LoudApprove extends Stage {
  static css = `:host{width:330px;height:${AH}px}.hit{position:absolute;inset:0;z-index:2;touch-action:pan-y;cursor:grab}.hit:active{cursor:grabbing}input{position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none}.ring{position:absolute;inset:0;border-radius:${AH / 2}px;outline:3px solid ${INK};outline-offset:7px;opacity:0;pointer-events:none}input:focus-visible~.ring{opacity:1}
.t{position:absolute;z-index:1;inset:0;line-height:${AH}px;text-align:center;padding-left:34px;-webkit-text-stroke:0;pointer-events:none}.y{color:#fff;padding:0 34px 0 0;opacity:0}`;
  bleed = [270, 510, 270, 220];
  html() {
    return `<span class="t n"><slot>Slide to approve</slot></span><span class="t y" role="status"></span><div class="hit"><input type="range" min="0" max="100" value="0" step="5"><i class="ring"></i></div>`;
  }
  setup() {
    this.hit = this.$('.hit');
    this.input = this.$('input');
    this.no = this.$('.n');
    this.yes = this.$('.y');
    this.input.setAttribute('aria-label', this.textContent.trim() || 'Slide to approve');
    this.k = this.spring(0, 380, 36);
    this.sh = this.spring(0, 700, 17);
    this.dip = this.spring(0, 700, 16);
    this.push = this.spring(0, 420, 15);
    this.arrow = this.spring(1, 500, 24);
    this.want = 0;
    this.drag = false;
    this.ok = false;
    this.ink = 0;
    this.out = 0;
    this.vel = 0;
    this.keyT = 0;
    this.leave = 0;
    this.dust = 0;
    this.un = 0;
    this._events();
  }
  get checked() {
    return this.ok;
  }
  _span() {
    return this.W - PAD * 2 - KR * 2;
  }
  _x() {
    return PAD + KR + clamp(this.k.x, 0, 1.015) * this._span();
  }
  _events() {
    let id = null,
      off = 0;
    const at = (e) => {
      const r = this.hit.getBoundingClientRect();
      return (e.clientX - r.left - PAD - KR) / this._span();
    };
    this.hit.addEventListener('pointerdown', (e) => {
      if (e.button || this.ok || id !== null) return;
      wake();
      const k = at(e);
      if (Math.abs(k - this.k.x) * this._span() > KR + 14) {
        this.push.v += 60;
        go(this);
        return;
      }
      id = e.pointerId;
      try {
        this.hit.setPointerCapture(id);
      } catch {}
      off = this.k.x - k;
      this.drag = true;
      this.keyT = 0;
      this.input.focus({ preventScroll: true, focusVisible: false });
      go(this);
    });
    this.hit.addEventListener('pointermove', (e) => {
      if (e.pointerId === id) {
        this.want = clamp(at(e) + off);
        go(this);
      }
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      this._free();
    };
    this.hit.addEventListener('pointerup', end);
    this.hit.addEventListener('pointercancel', end);
    this.input.addEventListener('input', () => {
      if (this.ok) {
        this.input.value = 100;
        return;
      }
      wake();
      this.want = this.input.value / 100;
      this.drag = true;
      this.keyT = 1.1;
      go(this);
    });
  }
  _free() {
    this.drag = false;
    this.keyT = 0;
    if (!this.ok) {
      this.want = 0;
      this.home = true;
    }
    go(this);
  }
  start0() {
    this.reset();
  }
  reset() {
    if (!this.ok) return;
    this.ok = false;
    this.internals?.setFormValue?.(null);
    this.un = 0.001;
    this.want = 0;
    this.home = true;
    this.input.value = 0;
    this.yes.textContent = '';
    for (const s of [...this.st]) this.throw(s, rnd(-160, 160), -420, rnd(-4, 4), { life: 0.8 });
    play('drop', 0.4, 1);
    go(this);
  }
  _zu(i) {
    const h = ZU[i] * T.word,
      xs = [0.17, 0.42, 0.68].map((q) => PAD + KR + q * this._span() - 4);
    this.stand('zu', xs[i], AH / 2 + h * 0.47, h, {
      from: [70, 0],
      dur: 0.05,
      kick: 0.7,
      size: 1.25,
      is: { i, y: 0.8 },
      land: () => {
        play('don', 0.24 + 0.12 * i, 0.72 + 0.06 * i);
        this.sh.v += 130 * T.shudder * (calm.matches ? 0 : 1);
      },
    });
  }
  _lock() {
    this.ok = true;
    this.internals?.setFormValue?.(this.attr('value', 'on'));
    this.drag = false;
    this.want = 1;
    this.home = false;
    this.input.value = 100;
    this.yes.textContent = this.attr('done', 'Approved');
    this.ink = calm.matches ? 1 : 0.001;
    this.leave = T.stay + 0.35;
    hum('drag', 0);
    play('clang', 1);
    play('boom', 0.55, 1.2);
    this.push.v += 420;
    for (const s of [...this.st]) this.throw(s, -300 + 60 * s.i, -60 - 30 * s.i, -4 + s.i, { life: 0.6 });
    const gs = ['ga', 'shi', ['ya', 0.68], 'n', 'e'],
      room = this.W + this.bl + this.br - 24;
    let h = T.gate * T.word,
      r = row(gs, h, -0.06);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.06);
    }
    this.burst(this._x(), AH / 2, (this.W + 190) / 1000);
    this.chips(this.W - 10, AH / 2, 7, 1, 0.9);
    r.forEach((q, i) =>
      this.stand(q.g, this.W / 2 + q.x - r.w / 2, 13, q.h, {
        delay: 0.03 + i * 0.05,
        from: [0, -280],
        size: 1.3,
        tilt: [-0.05, 0, 0.02, 0.03, 0.07][i],
        is: { gate: true, i },
        land: () => {
          play('don', 0.4 + 0.08 * i, 0.85 + 0.05 * i);
          this.dip.v += 150;
          if (i === 4) {
            this.puff(-6, AH - 8, -70, -16, 38);
            this.puff(this.W + 6, AH - 8, 70, -16, 38);
          }
        },
      }),
    );
    this.emit('input');
    this.emit('change');
    this.emit('approve');
  }
  step(dt, real) {
    const still = calm.matches,
      x0 = this.k.x;
    if (dt) {
      this.k.k = this.home ? 210 : 1500 / T.weight;
      this.k.d = this.home ? 19 : 2 * Math.sqrt(this.k.k);
      this.k.to = this.want;
    }
    if (this.home && this.k.x < 0) {
      this.k.x = 0;
      if (this.k.v < -0.6) {
        this.push.v -= 200;
        play('don', 0.3, 1.2);
      }
      this.k.v = Math.max(0, -this.k.v * 0.24);
      if (this.k.v < 0.15) {
        this.home = false;
        this.k.v = 0;
      }
    }
    if (dt) this.vel = lerp(this.vel, (this.k.x - x0) / dt, 0.5);
    const sp = Math.abs(this.vel) * this._span(),
      x = this._x();
    if (this.keyT > 0 && (this.keyT -= real) <= 0) {
      this.input.value = 0;
      this._free();
    }
    if (!this.ok) {
      for (let i = 0; i < 3; i++) {
        const has = this.st.some((s) => s.i === i),
          at = [0.3, 0.55, 0.81][i];
        if (!has && !this.home && this.k.x > at) this._zu(i);
        if (has && this.k.x < at - 0.06) {
          const s = this.st.find((q) => q.i === i);
          this.throw(s, this.home ? -170 : 60, -400, this.home ? -4 : 3, { life: 0.8 });
          play('drop', 0.3, 1.1 + 0.1 * i);
        }
      }
      if (this.drag && this.want > 0.985 && this.k.x > 0.965) this._lock();
    }
    const grind = this.drag && !this.ok ? clamp(sp / 240) : 0;
    this.grind = lerp(this.grind || 0, grind, 1 - Math.exp(-real * 16));
    hum('drag', this.grind * 0.75 * (0.55 + 0.45 * this.k.x), 0.8 + 0.3 * this.k.x);
    this.tremble = still ? 0 : this.grind * 1.1 * T.shudder;
    if (grind > 0.2 && dt && !still && (this.dust += dt * grind) > 0.075) {
      this.dust = 0;
      const d = Math.sign(this.vel);
      this.puff(x - d * KR * 0.7, AH - 7, -d * rnd(60, 120), rnd(-26, -6), rnd(15, 28));
      if (rnd() < 0.5) this.chips(x - d * KR * 0.5, AH - 8, 1, 0.45, 0.45);
    }
    if (this.ink && this.ink < 1) this.ink = Math.min(1, this.ink + dt / 0.17);
    if (this.un) {
      this.un += dt / 0.2;
      if (this.un >= 1) this.un = this.ink = 0;
    }
    if (this.leave > 0 && (this.leave -= dt) <= 0) {
      for (const s of [...this.st])
        if (s.gate) this.throw(s, [-190, -90, 10, 110, 210][s.i], -600, [-4, -2, 1, 3, 5][s.i], { life: 0.9 });
      play('drop', 0.45, 1);
    }
    this.no.style.clipPath = `inset(0 0 0 ${clamp(x + KR + 2, 0, this.W)}px)`;
    this.no.style.opacity = this.ink ? 0 : 1;
    this.yes.style.opacity = this.ink >= 1 && !this.un ? 1 : 0;
    const m = `translate(${this.push.x.toFixed(2)}px,${this.dip.x.toFixed(2)}px)`;
    this.no.style.transform = this.yes.style.transform = m;
    return this.drag || this.home || this.leave > 0 || (this.ink > 0 && this.ink < 1) || this.un > 0 || this.grind > 0.01;
  }
  _out() {
    hum('drag', 0);
  }
  paint(g) {
    const W = this.W,
      t = Loud.clock,
      j = this.tremble,
      x = this._x(),
      jx = Math.sin(t * 71) * j,
      jy = Math.cos(t * 93) * j * 1.3;
    g.save();
    g.translate(this.push.x + jx * 0.5, this.dip.x + this.sh.x * 0.25 + jy * 0.4);
    const p = slab(0, 0, W, AH, AH / 2);
    if (this.boom) {
      g.strokeStyle = PAPER;
      g.lineWidth = 13;
      g.stroke(p);
    }
    box(g, p, 4.6);
    g.save();
    g.clip(p);
    if (x > PAD + KR + 3) {
      dots(g, 0, 0, x, AH + 4, (a, b) => clamp((x - a) / 46) * clamp((b / AH - 0.3) * 1.5) * clamp(this.k.x * 6));
      g.fillStyle = INK;
      const L = x - PAD - KR;
      for (const [y, f, w] of [
        [13, 0.5, 2.2],
        [22, 0.86, 2.6],
        [40, 0.95, 3],
        [50, 0.62, 2.4],
        [56, 0.34, 1.8],
      ])
        lens(g, x - 8, y, x - 8 - L * f * clamp(this.grind * 0.5 + 0.62), y + Math.sin(y) * 1.5, w);
    }
    if (this.ink) {
      const a = this.un ? W * (1 - clamp(this.un)) : W,
        b = W - this.ink * W;
      g.fillStyle = INK;
      g.fillRect(b, -4, Math.max(0, a - b), AH + 8);
      if (this.ink < 1) {
        g.save();
        g.translate(b * 2, 0);
        g.scale(-1, 1);
        spikes(g, b, 0, AH, 54);
        g.restore();
      }
    }
    g.restore();
    edge(g, p);
    const zu = this.st.filter((s) => !s.gate);
    g.restore();
    this.standing(zu);
    g.save();
    g.translate(this.push.x + jx, this.dip.x + jy);
    const kx = x,
      ky = AH / 2;
    g.beginPath();
    g.arc(kx + 3, ky + 3, KR, 0, TAU);
    g.fillStyle = T.flat;
    if (!this.ink) g.fill();
    g.beginPath();
    g.arc(kx, ky, KR, 0, TAU);
    g.fillStyle = PAPER;
    g.fill();
    g.lineWidth = LINE;
    g.strokeStyle = INK;
    g.stroke();
    // the arrow turns into the painted tick when it locks
    if (this.ink) {
      const l = [];
      put(l, 're', kx + 1, ky, 33 * (this.ink < 1 ? lerp(1.7, 1, this.ink) : 1), { e: 0 });
      letters(g, l);
    } else {
      const n = 1 + 0.12 * Math.min(1, this.grind);
      g.lineWidth = 4.4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(kx - 9 * n, ky);
      g.lineTo(kx + 9 * n, ky);
      g.moveTo(kx + 1, ky - 8);
      g.lineTo(kx + 9 * n, ky);
      g.lineTo(kx + 1, ky + 8);
      g.stroke();
    }
    g.restore();
    this.marks('puff');
    this.standing(this.st.filter((s) => s.gate));
    this.loose();
    this.marks('ticks');
  }
}
define('loud-approve', LoudApprove);
