// uses: art=po,poL,poR,poO,go1,go2,soL,soR,he,raA,raB,waL,waR,dash,tuA,tuB,tuC,e1,o1,puff,chip snd=switch,pop,don,drop
// ───────── loud-voice ─────────
// The word is as loud as you are. ボソボソ is mumbling, ペラペラ is talking, ワーーッ! is shouting, and the long dash lasts as long as the shout does.
// Tap to start, tap to stop (start(), end()). It reads the microphone's loudness and nothing else: no recording, no words. voice.level = 0..1 feeds it from somewhere else.
knobs({
  ear: { value: 1, min: 0.6, max: 1.6, step: 0.02, group: 'Voice', label: 'Microphone sensitivity' },
  yell: { value: 0.72, min: 0.5, max: 0.95, step: 0.01, group: 'Voice', label: 'How loud counts as a shout' },
  mutter: { value: 0.36, min: 0.15, max: 0.5, step: 0.01, group: 'Voice', label: 'How quiet counts as a mumble' },
  tall: { value: 92, min: 60, max: 120, step: 2, group: 'Word', label: 'Shout size' },
});
const VW = 350,
  VH = 324,
  VR = 52,
  VX = VW / 2,
  VY = 226;
class LoudVoice extends Stage {
  static css = `:host{width:${VW}px;height:${VH}px}button{position:absolute;left:calc(50% - ${VR}px);top:${VY - VR}px;width:${VR * 2}px;height:${VR * 2}px;border-radius:50%;z-index:2}button:focus-visible{outline:3px solid ${INK};outline-offset:8px}.t{position:absolute;left:-10px;right:-10px;bottom:0;text-align:center;-webkit-text-stroke:0;min-height:1.2em}`;
  bleed = [120, 120, 120, 100];
  html() {
    return `<button type="button" aria-pressed="false" aria-label="${this.safe('label', 'Voice')}"></button><span class="t" role="status">Tap to talk</span>`;
  }
  setup() {
    this.btn = this.$('button');
    this.txt = this.$('.t');
    this.off = this.spring(4.6, 900, 34);
    this.pop = this.spring(1, 520, 14);
    this.dark = 0;
    this.on = false;
    this.lev = 0;
    this.slow = 0;
    this.said = [];
    this.n = 0;
    this.gap = 0;
    this.yell = null;
    this.over = 0;
    this.given = null;
    this.t = 0;
    this.reg = 0;
    this.btn.addEventListener('pointerdown', () => {
      wake();
      this.off.to = 1;
      go(this);
    });
    for (const k of ['pointerup', 'pointerleave', 'pointercancel'])
      this.btn.addEventListener(k, () => {
        this.off.to = this.on ? 1.6 : 4.6;
        go(this);
      });
    this.btn.addEventListener('click', () => {
      wake();
      this.on ? this.end() : this.start();
    });
    this.hid = () => {
      if (document.hidden) this.end();
    };
  }
  _in() {
    document.addEventListener('visibilitychange', this.hid);
  }
  get listening() {
    return this.on;
  }
  get loudness() {
    return this.lev;
  }
  get level() {
    return this.given;
  }
  set level(v) {
    this.given = v === null ? null : clamp(+v);
    go(this);
  }
  async start() {
    if (this.on) return;
    this.on = true;
    this.fake = false;
    this.t = 0;
    this.off.to = 1.6;
    this.pop.v -= 2;
    this.btn.setAttribute('aria-pressed', 'true');
    this.txt.textContent = 'Tap to stop';
    play('switch', 0.5, 1.1);
    this.emit('start');
    go(this);
    const run = (this.run = {});
    if (this.given !== null || this.hasAttribute('demo')) {
      this.fake = this.given === null;
      if (this.fake) this._say();
      return;
    }
    try {
      if (!navigator.mediaDevices) throw { name: 'NotSupportedError' }; // the page is not on https
      const s = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, autoGainControl: false, noiseSuppression: true },
      });
      if (run !== this.run || !this.on) {
        s.getTracks().forEach((q) => q.stop());
        return;
      }
      wake();
      this.mic = s;
      this.src = ac.createMediaStreamSource(s);
      this.an = ac.createAnalyser();
      this.an.fftSize = 1024;
      this.buf = new Float32Array(1024);
      this.src.connect(this.an);
    } catch (e) {
      if (run !== this.run || !this.on) return;
      this.end();
      this.txt.textContent = e?.name === 'NotAllowedError' ? 'No permission to use the microphone' : 'No microphone here';
      this.emit('error', { name: e?.name || 'NotFoundError' });
    }
  }
  _say() {
    this.txt.textContent = 'Demo: this voice is made up';
  }
  end() {
    if (!this.on) return;
    this.on = false;
    this.run = null;
    this.mic?.getTracks().forEach((q) => q.stop());
    this.src?.disconnect();
    this.mic = this.src = this.an = null;
    this.off.to = 4.6;
    this.pop.v += 2.4;
    this.btn.setAttribute('aria-pressed', 'false');
    this.txt.textContent = 'Tap to talk';
    play('switch', 0.5, 0.9);
    this.emit('stop');
    go(this);
  }
  _out() {
    this.end();
    document.removeEventListener('visibilitychange', this.hid);
  }
  // loudness now, 0 to 1
  _hear() {
    if (!this.on) return 0;
    if (this.given !== null) return this.given;
    if (this.an) {
      this.an.getFloatTimeDomainData(this.buf);
      let e = 0;
      for (const v of this.buf) e += v * v;
      return clamp(((20 * Math.log10(Math.sqrt(e / 1024) + 1e-7) + 54) / 42) * T.ear);
    }
    if (!this.fake) return 0;
    const t = this.t % 8.6,
      w = (f, p = 0) => Math.max(0, Math.sin(t * f + p)) ** 0.6;
    return t < 0.5
      ? 0
      : t < 2.6
        ? 0.12 + 0.17 * w(15)
        : t < 3
          ? 0
          : t < 5.6
            ? 0.42 + 0.27 * w(17, 1) * (0.75 + 0.25 * Math.sin(t * 5))
            : t < 6
              ? 0
              : t < 7.5
                ? 0.9 + 0.08 * Math.sin(t * 9)
                : 0;
  }
  _letter(l) {
    const loud = l > (this.was ? T.mutter - 0.05 : T.mutter);
    if (loud !== this.was) this.n += this.n & 1;
    this.was = loud;
    const g = (loud ? ['pe', 'ra'] : ['bo', 'so'])[this.n & 1],
      k = loud ? clamp((l - T.mutter) / (T.yell - T.mutter)) : clamp(l / T.mutter),
      h = (loud ? lerp(38, 66, k) : lerp(16, 30, k)) * T.word,
      a = [-0.95, 0.3, -0.35, 0.95, -0.05, 0.62][this.n % 6] + rnd(-0.1, 0.1),
      v = loud ? lerp(190, 290, k) : 74,
      r = VR + 8 + h * 0.4;
    this.n++;
    this.said.push({
      g,
      h,
      x: VX + Math.sin(a) * r,
      y: VY - Math.cos(a) * r,
      vx: Math.sin(a) * v,
      vy: -Math.cos(a) * v,
      r: a * 0.22,
      t: 0,
      life: loud ? 0.72 : 1.05,
      d: loud ? 2.6 : 1.1,
    });
    if (loud) {
      this.pop.v += 0.9 * k + 0.4;
    }
    if (this.said.length > 14) this.said.shift();
    if (this.fake) play('pop', loud ? 0.2 + 0.2 * k : 0.08, (loud ? 1.1 : 0.8) + (this.n & 1 ? 0.16 : 0));
  }
  // ワ, then a dash for as long as the shout lasts, then ッ!
  _word(y) {
    const room = Math.min(VW + Math.min(this.bl, this.br) * 2 - 20, 470),
      h = Math.min(T.tall * T.word, 118),
      s = h / 1000,
      wa = GLYPH.wa.w * s,
      end = y.end ? (GLYPH.tu.w * 0.95 + GLYPH.e.w * 0.92) * s : 0,
      bar0 = 500 * s,
      most = Math.max(bar0, room - wa - (GLYPH.tu.w + GLYPH.e.w) * s),
      len = Math.min(bar0 + y.len, most);
    return { h, s, wa, len, w: wa + len + end, y: 96 };
  }
  step(dt, real) {
    const still = calm.matches;
    if (this.on) this.t += dt;
    const now = this._hear();
    this.lev += (now - this.lev) * (1 - Math.exp(-real * (now > this.lev ? 38 : 13)));
    this.slow += (now - this.slow) * (1 - Math.exp(-real * 5));
    this.dark = clamp(this.dark + ((this.on ? 1 : -1) * real) / 0.13);
    const l = this.lev;
    this.gap += dt;
    if (l > T.yell) this.over = Math.min(0.2, this.over + dt);
    else if (l < T.yell - 0.16) this.over = Math.max(0, this.over - dt * 1.6);
    if (!this.yell && this.over > 0.07) {
      this.yell = { t: 0, len: 0, end: 0 };
      if (!still) {
        this.shake = Math.max(this.shake, 0.7 * LV(0, 1.5));
        this.pop.v += 3;
        this.mark('ticks', {
          x: VX,
          y: VY,
          r: VR + 8,
          len: 26,
          set: [
            [-1.2, 0.8, 5],
            [-0.95, 1.1, 5.5],
            [-0.7, 0.9, 5],
            [0.7, 0.9, 5],
            [0.95, 1.1, 5.5],
            [1.2, 0.8, 5],
          ],
        });
      }
      if (this.fake) play('don', 0.6, 0.95);
      this.said = this.said.filter((q) => q.t > 0.4);
    }
    const y = this.yell;
    if (y) {
      y.t += dt;
      if (!y.end) {
        y.len += dt * (still ? 0 : 230);
        if ((this.over <= 0 && y.t > 0.16) || !this.on) {
          y.end = 0.001;
          if (this.fake) play('don', 0.7, 1.2);
          if (!still) this.shake = Math.max(this.shake, 0.5 * LV(0, 1.5));
        }
      } else if ((y.end += dt) > 0.5) {
        const w = this._word(y);
        let x = VX - w.w / 2;
        const top = w.y + w.h / 2;
        this.toss('wa', x + w.wa / 2, top, w.h, -230, -330, -3);
        x += w.wa;
        this.toss('bar', x + w.len / 2, w.y + w.h * 0.1, w.h, 0, -420, 1.4);
        x += w.len;
        this.toss('tu', x + GLYPH.tu.w * w.s * 0.5, top - 6, w.h * 0.95, 150, -350, 3);
        x += GLYPH.tu.w * w.s * 0.95;
        this.toss('e', x + GLYPH.e.w * w.s * 0.5, top, w.h, 270, -330, 4);
        this.yell = null;
        this.gap = 0;
        if (this.fake) play('drop', 0.4, 1);
      }
    } else if (l > 0.075 && this.over <= 0) {
      const hit = now > this.slow * 1.12 + 0.03;
      if ((hit && this.gap > 0.12) || this.gap > 0.26) {
        this.gap = 0;
        if (!still) this._letter(Math.max(l, now * 0.94));
      }
    }
    this.reg = y ? 3 : l > T.mutter ? 2 : l > 0.075 ? 1 : still && this.reg && this.gap < 0.4 ? this.reg : 0;
    for (const q of this.said) {
      q.t += dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      const f = Math.exp(-dt * q.d);
      q.vx *= f;
      q.vy *= f;
    }
    this.said = this.said.filter((q) => q.t < q.life);
    this.tremble = 0;
    return this.on || !!y || this.said.length || this.lev > 0.004 || (this.dark > 0 && this.dark < 1);
  }
  paint(g) {
    const t = Loud.clock,
      still = calm.matches,
      l = this.lev,
      off = this.off.x,
      y = this.yell,
      j = still ? 0 : (y && !y.end ? 2.4 : 0) * LV(0, 1.5),
      z = this.pop.x * (1 + (still ? 0 : 0.07 * l)),
      dx = 4.6 - off + Math.sin(t * 83) * j,
      dy = 4.6 - off + Math.cos(t * 71) * j;
    if (l > 0.03)
      dots(g, VX - 150, VY - 150, VX + 150, VY + 150, (a, b) => {
        const r = Math.hypot(a - VX, b - VY);
        return r < VR ? 0 : clamp(1.15 * (1 - (r - VR) / (10 + 84 * l))) * clamp((VY + VR + 22 - b) / 26);
      });
    this.marks('puff');
    g.save();
    g.translate(VX + dx, VY + dy);
    g.scale(z, z);
    const c = new Path2D();
    c.arc(0, 0, VR, 0, TAU);
    box(g, c, off);
    g.save();
    g.clip(c);
    dots(g, -VR, -VR, VR, VR, (a, b) => clamp((b * 0.92 + a * 0.3) / VR - 0.22) * 1.25);
    if (this.dark > 0) {
      g.fillStyle = INK;
      g.beginPath();
      g.arc(0, 0, VR * 1.02 * out(this.dark), 0, TAU);
      g.fill();
    }
    g.restore();
    edge(g, c);
    // the microphone: the capsule fills up with how loud you are
    const ink = this.dark > 0.5 ? PAPER : INK;
    g.lineWidth = 4.6;
    g.lineCap = 'round';
    g.strokeStyle = ink;
    g.beginPath();
    g.arc(0, -5, 18.5, 0.12, Math.PI - 0.12);
    g.moveTo(0, 14);
    g.lineTo(0, 23);
    g.moveTo(-10, 24);
    g.lineTo(10, 24);
    g.stroke();
    const cap = new Path2D();
    cap.roundRect(-11, -33, 22, 38, 11);
    g.fillStyle = ink;
    g.fill(cap);
    if (this.dark > 0.5 && l > 0.02) {
      g.save();
      g.clip(cap);
      g.fillStyle = T.flat;
      g.fillRect(-12, 6 - 40 * l, 24, 42 * l);
      g.restore();
    }
    g.restore();
    const L = [];
    for (const q of this.said) {
      const k = q.t / q.life;
      const z2 = (k < 0.12 ? lerp(0.4, 1, k / 0.12) : 1) * (1 - inn(clamp((k - 0.62) / 0.38)));
      if (z2 > 0.05) put(L, q.g, q.x, q.y, q.h * z2, { r: q.r, y: clamp(1.4 - k * 2.2) });
    }
    if (y) {
      const w = this._word(y),
        up = still ? 1 : clamp(y.t / 0.07),
        b = still ? 0 : y.end ? 0 : 1.8 * LV(0, 1.6),
        q = (p) => (Math.sin(t * 71 + p * 3) + Math.sin(t * 113 + p)) * b * 0.6;
      let x = VX - w.w / 2;
      put(L, 'wa', x + w.wa / 2 + q(1), w.y + q(2), w.h * lerp(1.7, 1, out(up)));
      x += w.wa;
      PIECE.long = { p: toPath(ART.dash, bar(w.len / w.s)) };
      L.push({
        k: 'long',
        s: w.s,
        m: (o) => {
          o.translate(x + q(3), w.y - w.h * 0.02 + q(4));
          o.scale(w.s, w.s);
          o.translate(0, -100);
        },
      });
      const x2 = x + w.len;
      if (y.end) {
        const e = clamp(y.end / 0.06),
          f = clamp((y.end - 0.05) / 0.06);
        put(L, 'tu', x2 + GLYPH.tu.w * w.s * 0.45, w.y + 6, w.h * 0.95 * (still ? 1 : lerp(1.7, 1, out(e))));
        if (f > 0)
          put(L, 'e', x2 + (GLYPH.tu.w * 0.9 + GLYPH.e.w * 0.5) * w.s, w.y, w.h * (still ? 1 : lerp(1.7, 1, out(f))), {
            r: 0.05,
          });
      }
    } else if (still && this.reg) {
      const two = this.reg === 2,
        gs = two ? ['pe', 'ra', 'pe', 'ra'] : ['bo', 'so', 'bo', 'so'],
        h = (two ? 56 : 30) * T.word,
        r = row(gs, h, 0.06);
      r.forEach((c2) => put(L, c2.g, VX - r.w / 2 + c2.x, 110, h, { y: 0 }));
    }
    if (L.length) letters(g, L);
    this.loose();
    this.marks('ticks');
  }
}
define('loud-voice', LoudVoice);
