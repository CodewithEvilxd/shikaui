// uses: art=q,haL,haR,go1,go2,ki,tuA,tuB,tuC,e1,o1,po,poL,poR,burst,chip,puff snd=snap,boom,don,key,poko,switch,drop
// ───────── loud-delete ─────────
// Ask first: everything goes quiet. The yellow drains out, halftone closes in round the card and シーン writes itself in the air.
// Keep is a sigh, ホッ. Delete is バキッ!, and the card really breaks: it is cut along jagged cracks and the pieces fall. Undo runs the fall backwards.
// Keep sits where the first Delete was, so a double tap lands on the safe one. Fires `delete`, `undo` and `keep`.
knobs({
  tall: { value: 118, min: 70, max: 150, step: 2, group: 'Word', label: 'Break word size' },
  smash: { value: 1, min: 0.3, max: 1.8, step: 0.05, group: 'Motion', label: 'How hard it breaks' },
  stay: { value: 0.55, min: 0.1, max: 1.6, step: 0.05, group: 'Motion', label: 'How long the word stays' },
  hushed: { value: 1, min: 0, max: 1.5, step: 0.05, group: 'Look', label: 'How deep the quiet is' },
});
const DW2 = 360,
  DHH = 92,
  BW = 78,
  BHH = 46,
  BY = (DHH - BHH) / 2,
  FALL = 0.95;
class LoudDelete extends Stage {
  static observedAttributes = ['name', 'detail'];
  static css = `:host{width:${DW2}px;height:${DHH}px}p{position:absolute;margin:0;color:transparent;white-space:nowrap;font-size:17px}p.b{font-size:14px;font-weight:500}button{position:absolute;z-index:1;top:${BY}px;width:${BW}px;height:${BHH}px;border-radius:13px;color:transparent}button:focus-visible{outline:3px solid ${INK};outline-offset:4px}button[hidden]{display:none}.del,.keep,.undo{right:16px}.yes{right:${16 + BW + 10}px}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  bleed = [300, 365, 300, 360];
  html() {
    return `<div role="group" aria-label="${this.safe('name', 'File')}"><p class="a" style="left:88px;top:24px">${this.safe('name', 'File')}</p><p class="b" style="left:88px;top:48px">${this.safe('detail', '')}</p><button type="button" class="del">Delete</button><button type="button" class="yes" hidden>Delete</button><button type="button" class="keep" hidden>Keep</button><button type="button" class="undo" hidden>Undo</button></div><span class="vh" role="status"></span>`;
  }
  setup() {
    this.bs = Object.fromEntries(['del', 'yes', 'keep', 'undo'].map((k) => [k, this.$('.' + k)]));
    this.say = this.$('[role=status]');
    this.off = this.spring(4.8, 700, 32);
    this.ask = this.spring(0, 420, 32);
    this.dip = this.spring(0, 620, 17);
    this.pop = this.spring(1, 480, 14);
    this.mode = 'rest';
    this.q = 0;
    this.pt = -1;
    this.back = 0;
    this.leave = 0;
    this.down = null;
    this.crack = 0;
    for (const [k, b] of Object.entries(this.bs)) {
      b.addEventListener('pointerdown', () => {
        wake();
        this.down = k;
        go(this);
      });
      for (const e of ['pointerup', 'pointerleave', 'pointercancel'])
        b.addEventListener(e, () => {
          this.down = null;
          go(this);
        });
      b.addEventListener('click', () => {
        wake();
        this['_' + k]();
        go(this);
      });
    }
    this.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.mode === 'ask') {
        e.preventDefault();
        this._keep();
      }
    });
  }
  attributeChangedCallback(k, _, v) {
    if (!this.bs) return;
    this.$(k === 'name' ? '.a' : '.b').textContent = v ?? '';
    if (k === 'name') this.$('[role=group]').setAttribute('aria-label', v ?? 'File');
    go(this);
  }
  _show(mode, focus) {
    this.mode = mode;
    const on = { rest: ['del'], ask: ['yes', 'keep'], gone: ['undo'] }[mode],
      had = this.root.activeElement;
    for (const k in this.bs) this.bs[k].hidden = !on.includes(k);
    if (had && focus) this.bs[focus].focus({ preventScroll: true, focusVisible: had.matches?.(':focus-visible') });
  }
  _del() {
    const key = this.bs.del.matches(':focus-visible');
    this._show('ask');
    this.bs.keep.focus({ preventScroll: true, focusVisible: key });
    this.say.textContent = `Delete ${this.attr('name', 'this')}, ${this.attr('detail', '')}?`;
    this.ask.to = 1;
    this.off.to = 0;
    this.q = 0;
    play('key', 0.35, 0.7);
  }
  _keep() {
    this._show('rest', 'del');
    this.say.textContent = 'Kept';
    this.ask.to = 0;
    this.off.to = 4.8;
    this.pop.v += calm.matches ? 0 : 1.6;
    play('poko', 0.4, 0.82);
    this.emit('keep');
    go(this);
    const h = 50 * T.word,
      r = row(['ho', ['tu', 0.8]], h, 0.02);
    this.sigh = r.map((c, i) => ({
      g: c.g,
      h: c.h,
      x: this.W / 2 + c.x - r.w / 2,
      y: -26 - (h - c.h) / 2 + (h - c.h),
      t: -i * 0.09,
    }));
    this.puff(this.W / 2 + r.w / 2 + 14, -18, 46, -10, 24);
  }
  _yes() {
    this._show('gone', 'undo');
    this.say.textContent = `${this.attr('name', 'File')} deleted`;
    this.ask.to = 0;
    this.emit('delete');
    const h0 = T.tall * T.word,
      gs = ['ba', 'ki', ['tu', 0.86], 'e'],
      room = this.W + this.bl + this.br - 20;
    let h = h0,
      r = row(gs, h, -0.05);
    if (r.w > room) {
      h *= room / r.w;
      r = row(gs, h, -0.05);
    }
    this._cut();
    this.pt = -1;
    this.crack = calm.matches ? 0 : 0.001;
    if (calm.matches) {
      this.pt = FALL;
      play('snap', 1);
      play('boom', 0.5, 1.1);
    }
    r.forEach((c, i) =>
      this.stand(c.g, this.W / 2 + c.x - r.w / 2, DHH / 2 + h * 0.3, c.h, {
        delay: 0.02 + i * 0.055,
        dur: 0.06,
        from: calm.matches ? [0, 0] : [0, -240],
        size: calm.matches ? 1 : 1.35,
        tilt: [-0.07, 0.02, 0.04, 0.09][i],
        is: { i },
        land: () => {
          if (i === 0) {
            play('don', 0.7, 0.9);
            this.dip.v += 260;
            this.crack = 1;
          }
          if (i === 1 && !calm.matches) {
            this.pt = 0;
            play('snap', 1.2);
            play('boom', 0.9, 1.1);
            this.burst(this.W / 2 + 26, DHH / 2, (this.W + 210) / 1000, 0.085);
            this.chips(this.W * 0.4, DHH / 2, 6, 1.1, 0.8);
            this.chips(this.W * 0.62, DHH / 2, 6, 1.1, 0.8);
          }
          if (i > 1) play('don', 0.45, 1.05 + 0.1 * i);
          if (i === 3) this.leave = T.stay;
        },
      }),
    );
  }
  _undo() {
    this._show('rest', 'del');
    this.say.textContent = `${this.attr('name', 'File')} is back`;
    this.off.to = 4.8;
    this.emit('undo');
    this._fling();
    if (calm.matches) {
      this.pt = -1;
      play('switch', 0.5, 1);
      return;
    }
    this._cut(0, this.lines);
    this.back = 1;
    play('drop', 0.35, 0.7);
  }
  _fling() {
    this.leave = 0;
    for (const s of [...this.st]) this.throw(s, [-240, -70, 90, 250][s.i], -520, [-4, -1.5, 2, 5][s.i], { life: 0.85 });
  }
  // five zigzag columns, the middle three split again: eight pieces, each cut out of a picture of the card
  _cut(a = 1, cut = null) {
    const W = this.W,
      H = DHH,
      d = this.d,
      old = this.bits,
      ys = [0, 0.2, 0.42, 0.6, 0.8, 1],
      xs = [0.2, 0.4, 0.59, 0.8],
      fresh = () => [
        ys.map((y) => [-9, y * H]),
        ...xs.map((x, i) => ys.map((y, j) => [W * x + (j & 1 ? 1 : -1) * rnd(5, 13) + (y - 0.5) * (i & 1 ? 26 : -22), y * H])),
        ys.map((y) => [W + 9, y * H]),
      ];
    cut = this.lines = cut || fresh();
    for (const c of cut) {
      c[0][1] = -9;
      c[5][1] = H + 9;
    }
    const src = document.createElement('canvas');
    src.width = (W + 20) * d;
    src.height = (H + 20) * d;
    const s = src.getContext('2d');
    s.setTransform(d, 0, 0, d, 10 * d, 10 * d);
    this._card(s, a, 0);
    this.bits = [];
    for (let i = 0; i < 5; i++) {
      const L = cut[i],
        R = cut[i + 1],
        parts =
          i > 0 && i < 4
            ? (() => {
                const j = i === 2 ? 3 : 2,
                  mid = [(L[j][0] + R[j][0]) / 2, L[j][1] + (i === 2 ? 11 : -11)];
                return [
                  [...L.slice(0, j + 1), mid, ...R.slice(0, j + 1).reverse()],
                  [mid, L[j], ...L.slice(j + 1), ...R.slice(j).reverse()],
                ];
              })()
            : [[...L, ...R.slice().reverse()]];
      parts.forEach((p, n) => {
        const x0 = Math.min(...p.map((q) => q[0])) - 3,
          y0 = Math.min(...p.map((q) => q[1])) - 3,
          w = Math.max(...p.map((q) => q[0])) - x0 + 3,
          h = Math.max(...p.map((q) => q[1])) - y0 + 3,
          c = document.createElement('canvas');
        c.width = w * d;
        c.height = h * d;
        const g = c.getContext('2d');
        g.setTransform(d, 0, 0, d, -x0 * d, -y0 * d);
        const path = new Path2D();
        p.forEach(([x, y]) => path.lineTo(x, y));
        path.closePath();
        g.save();
        g.clip(path);
        g.drawImage(src, -10, -10, W + 20, H + 20);
        g.restore();
        g.globalCompositeOperation = 'source-atop';
        g.lineWidth = 6;
        g.lineJoin = 'round';
        g.strokeStyle = INK;
        g.stroke(path);
        const y2 = document.createElement('canvas');
        y2.width = c.width;
        y2.height = c.height;
        const f = y2.getContext('2d');
        f.drawImage(c, 0, 0);
        f.globalCompositeOperation = 'source-in';
        f.fillStyle = T.flat;
        f.fillRect(0, 0, c.width, c.height);
        const cx = x0 + w / 2,
          cy = y0 + h / 2,
          u = (cx - W / 2) / (W / 2);
        this.bits.push({
          c,
          y: y2,
          w,
          h,
          cx,
          cy,
          vx: u * 330 * T.smash + rnd(-40, 40),
          vy: (n || parts.length === 1 ? -170 : -400) * T.smash - rnd(0, 110),
          r: u * 3.4 + rnd(-1.6, 1.6),
        });
      });
    }
    if (a === 0 && old)
      this.bits.forEach((b, i) => {
        const { vx, vy, r } = old[i];
        Object.assign(b, { vx, vy, r });
      });
  }
  step(dt, real) {
    let busy = false;
    if (this.mode === 'ask') {
      if (this.ask.x > 0.5) this.q = Math.min(1, this.q + dt / 0.85);
      busy = this.q < 1;
    } else if (this.q > 0) {
      this.q = Math.max(0, this.q - real / 0.12);
      busy = true;
    }
    if (this.pt >= 0 && !this.back && this.pt < FALL) {
      this.pt += dt;
      busy = true;
    }
    if (this.back) {
      this.back = Math.max(0, this.back - dt / 0.42);
      this.pt = FALL * this.back ** 1.35;
      busy = true;
      if (!this.back) {
        this.pt = -1;
        this.crack = 0;
        this.pop.v += 2.4;
        this.dip.v += 120;
        play('switch', 0.6, 0.95);
        this.mark('ticks', {
          x: 10,
          y: 6,
          r: 10,
          len: 15,
          set: [
            [-2.9, 0.8, 4.5],
            [-2.4, 1.1, 5],
            [-1.9, 0.8, 4.5],
          ],
        });
        this.mark('ticks', {
          x: this.W - 10,
          y: 6,
          r: 10,
          len: 15,
          set: [
            [-1.24, 0.8, 4.5],
            [-0.75, 1.1, 5],
            [-0.25, 0.8, 4.5],
          ],
        });
      }
    }
    if (this.leave > 0) {
      busy = true;
      if ((this.leave -= dt) <= 0) this._fling();
    }
    if (this.sigh) {
      busy = true;
      for (const s of this.sigh) s.t += dt;
      if (this.sigh.at(-1).t > 0.95) this.sigh = null;
    }
    return busy;
  }
  _btn(g, k, x, label, dark, a = 1) {
    if (a < 0.02) return;
    const p = slab(0, 0, BW, BHH, 13),
      dn = this.down === k ? 2 : 0;
    g.save();
    g.globalAlpha *= a;
    g.translate(x, BY + dn);
    g.fillStyle = dark ? INK : PAPER;
    g.fill(p);
    edge(g, p, 2.6);
    g.fillStyle = dark ? PAPER : INK;
    g.font = `700 16px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, BW / 2, BHH / 2 + 1);
    g.restore();
  }
  _card(g, a, off) {
    const W = this.W,
      H = DHH,
      p = slab(0, 0, W, H, 22),
      n = this.attr('name', 'File'),
      x = lerp(88, 22, a),
      end = W - 16 - BW;
    box(g, p, off);
    g.save();
    g.clip(p);
    dots(g, 0, 0, W, H + 4, (u, v) => 0.95 * clamp((u / W + (v / H) * 0.5 - 1.05) * 2.4));
    g.restore();
    edge(g, p);
    if (a < 0.98) {
      g.save();
      g.globalAlpha = 1 - a;
      g.translate(22, 24);
      g.scale(1 - 0.3 * a, 1 - 0.3 * a);
      const f = slab(0, 0, 50, 44, 9);
      g.fillStyle = PAPER;
      g.fill(f);
      g.save();
      g.clip(f);
      g.fillStyle = INK;
      g.beginPath();
      g.moveTo(-2, 46);
      g.lineTo(16, 22);
      g.lineTo(26, 34);
      g.lineTo(35, 25);
      g.lineTo(54, 46);
      g.fill();
      g.fillStyle = T.flat;
      g.beginPath();
      g.arc(36, 13, 5, 0, TAU);
      g.fill();
      g.restore();
      edge(g, f, 2.6);
      g.restore();
    }
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    g.fillStyle = INK;
    g.font = `700 17px ${FONT}`;
    g.fillText(n, x, 42);
    g.font = `500 14px ${FONT}`;
    g.fillStyle = '#6d6862';
    const s = this.attr('detail', '');
    if (a < 0.5) {
      g.globalAlpha = 1 - a * 2;
      g.fillText(s, x, 63);
    } else {
      g.globalAlpha = a * 2 - 1;
      g.fillStyle = INK;
      g.fillText(`Delete ${s}?`, x, 63);
    }
    g.globalAlpha = 1;
    if (a > 0.02) {
      this._btn(g, 'yes', lerp(end, end - BW - 10, a), 'Delete', true, 1);
    }
    this._btn(g, a > 0.5 ? 'keep' : 'del', end, a > 0.5 ? 'Keep' : 'Delete', false);
  }
  paint(g) {
    const W = this.W,
      H = DHH,
      a = clamp(this.ask.x),
      z = this.pop.x;
    const deep = a * T.hushed * (this.mode === 'ask' ? 1 : this.q);
    if (deep > 0.02)
      dots(g, -84, -92, W + 84, H + 84, (x, y) => {
        const dx = Math.max(-x, x - W, 0),
          dy = Math.max(-y, y - H, 0),
          r = Math.hypot(dx, dy);
        return deep * 0.85 * clamp(1 - r / (18 + 62 * this.q));
      });
    if (this.q > 0.01) hush(g, W / 2 - 96, 192, -44, 0.062, this.q);
    this.marks('puff');
    if (this.pt >= 0) {
      const k = clamp((this.pt - FALL * 0.45) / (FALL * 0.3)) * (this.back ? this.back : 1);
      if (k > 0.02) {
        g.save();
        g.globalAlpha = k;
        const p = slab(1, 1, W - 2, H - 2, 22);
        g.setLineDash([9, 8]);
        g.lineWidth = 2.4;
        g.strokeStyle = '#a49d95';
        g.stroke(p);
        g.setLineDash([]);
        g.font = `600 16px ${FONT}`;
        g.textBaseline = 'middle';
        g.fillStyle = '#6d6862';
        g.fillText('Deleted', 24, H / 2 + 1);
        if (this.mode === 'gone') this._btn(g, 'undo', W - 16 - BW, 'Undo', false);
        g.restore();
      }
    }
    if (this.pt < 0) {
      g.save();
      g.translate(W / 2, H / 2 + this.dip.x * 0.6);
      g.scale(z, z);
      g.translate(-W / 2 + 4.8 - this.off.x, -H / 2 + 4.8 - this.off.x);
      if (this.crack === 1 && this.bits) {
        this._bits(g, 0.012);
      } else this._card(g, this.mode === 'gone' ? 1 : a, this.off.x);
      g.restore();
    } else if (this.pt < FALL) this._bits(g, this.pt);
    this.standing();
    if (this.sigh) {
      const L = [];
      for (const s of this.sigh)
        if (s.t > 0) {
          const k = s.t / 0.95,
            up = calm.matches ? 0 : out(clamp(k)) * 24;
          put(
            L,
            s.g,
            s.x,
            s.y - up,
            s.h * (calm.matches ? 1 : out(clamp(s.t / 0.12)) * (1 - inn(clamp((k - 0.62) / 0.38)))) || 0.1,
            { y: 0 },
          );
        }
      if (L.length)
        letters(
          g,
          L.filter((l) => l.s > 0.004),
        );
    }
    this.loose();
    this.marks('ticks');
  }
  _bits(g, t) {
    for (const pass of [0, 1])
      for (const b of this.bits) {
        const y = b.cy + b.vy * t + 1150 * t * t,
          z = clamp((this.ch - this.bt - this.oy - y) / (Math.hypot(b.w, b.h) * 0.5 + 90)); // gone before the canvas ends
        if (z < 0.02) continue;
        g.save();
        g.translate(b.cx + b.vx * t, y);
        g.rotate(b.r * t);
        g.scale(z, z);
        if (!pass) g.translate(3.4, 3.4);
        g.drawImage(pass ? b.c : b.y, -b.w / 2, -b.h / 2, b.w, b.h);
        g.restore();
      }
  }
}
define('loud-delete', LoudDelete);
