// uses: art=haL,haR,poO,ka,tuA,tuB,tuC,ta,n1,n2,re,puff snd=paka,don,switch,key,drop
// ───────── loud-dropdown ─────────
// パカッ is a lid coming open. The button is the lid: it is hinged at the left, flips up, and the list drops out from under it.
// It stays ajar while the list is open. Pick something and it falls shut with パタン and a puff of dust.
knobs({
  tilt: { value: 5.5, min: 0, max: 14, step: 0.5, group: 'Motion', label: 'How far the lid stays open' },
  flip: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'Flip' },
  tall: { value: 62, min: 36, max: 90, step: 1, group: 'Word', label: 'Letter height' },
  stay: { value: 0.5, min: 0.1, max: 1.6, step: 0.02, group: 'Word', label: 'How long the word hangs on' },
});
const LH2 = 52,
  RW = 46,
  RAD = 14,
  HGX = 9;
class LoudDropdown extends Stage {
  static observedAttributes = ['value'];
  static css = `:host{width:236px;height:${LH2}px}button{position:relative;z-index:2;width:100%;height:100%;padding:0 44px 0 20px;text-align:left;transform-origin:${HGX}px ${LH2}px;border-radius:${RAD}px;white-space:nowrap;overflow:hidden}button:focus-visible{outline:3px solid ${INK};outline-offset:7px}button small{font:inherit;font-weight:500;color:#6d6862;margin-right:.5em}
ul{position:absolute;z-index:1;left:0;right:0;top:${LH2}px;margin:0;padding:4px 0 0;list-style:none;outline:none;visibility:hidden}li{height:${RW}px;line-height:${RW}px;padding:0 20px;cursor:pointer;font-weight:600}li.a{color:#fff}`;
  html() {
    this.opts = this.attr('options', 'Newest,Oldest,Price,Name')
      .split(',')
      .map((s) => s.trim());
    const l = this.safe('label', 'Sort by');
    this.bleed = [110, 205, 120, this.opts.length * RW + 70];
    return `<button type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="l"><small>${l}</small><span class="v"></span></button><ul id="l" role="listbox" tabindex="-1" aria-label="${l}">${this.opts.map((o, i) => `<li id="o${i}" role="option">${esc(o)}</li>`).join('')}</ul>`;
  }
  setup() {
    this.btn = this.$('button');
    this.ul = this.$('ul');
    this.li = [...this.root.querySelectorAll('li')];
    this.val = this.$('.v');
    this.i = Math.max(0, this.opts.indexOf(this.attr('value', this.opts[0])));
    this.act = this.i;
    this.open = false;
    this.lid = this.spring(0, 420, 15);
    this.drop = this.spring(0, 620, 30);
    this.dip = this.spring(0, 700, 18);
    this.tick = this.spring(1, 420, 15);
    this.gone = 0;
    this.slam = 0;
    this.pick = 0;
    this._aria();
    this.btn.addEventListener('click', () => {
      wake();
      this.open ? this.hide() : this.show();
    });
    this.btn.addEventListener('keydown', (e) => {
      if (!this.open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        wake();
        this.show();
      }
    });
    this.li.forEach((l, i) => {
      l.addEventListener('pointermove', () => this._act(i));
      l.addEventListener('click', () => {
        wake();
        this._choose(i);
      });
    });
    this.ul.addEventListener('keydown', (e) => {
      const n = this.opts.length,
        k = e.key,
        to = { ArrowDown: Math.min(n - 1, this.act + 1), ArrowUp: Math.max(0, this.act - 1), Home: 0, End: n - 1 }[k];
      if (to !== undefined) {
        e.preventDefault();
        this._act(to);
      } else if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        this._choose(this.act);
      } else if (k === 'Escape') {
        e.preventDefault();
        this.hide();
      } else if (k === 'Tab') this.hide(false);
      else if (k.length === 1) {
        const j = this.opts.findIndex((o, q) => q > this.act && o.toLowerCase().startsWith(k.toLowerCase())),
          f = j < 0 ? this.opts.findIndex((o) => o.toLowerCase().startsWith(k.toLowerCase())) : j;
        if (f >= 0) this._act(f);
      }
    });
    this.away = (e) => {
      if (this.open && !e.composedPath().includes(this)) this.hide(false);
    };
  }
  _in() {
    document.addEventListener('pointerdown', this.away, true);
  }
  _out() {
    document.removeEventListener('pointerdown', this.away, true);
  }
  start0() {
    this.value = this.attr('value', this.opts[0]);
  }
  get value() {
    return this.opts[this.i];
  }
  set value(v) {
    const i = this.opts.indexOf(v);
    if (i >= 0) {
      this.i = i;
      this._aria();
      go(this);
    }
  }
  attributeChangedCallback(k, a, v) {
    if (this.cv) this.value = v;
  }
  _aria() {
    this.val.textContent = this.opts[this.i];
    this.btn.setAttribute('aria-expanded', this.open);
    this.li.forEach((l, i) => {
      l.setAttribute('aria-selected', i === this.i);
      l.classList.toggle('a', this.open && i === this.act);
    });
    this.open ? this.ul.setAttribute('aria-activedescendant', 'o' + this.act) : this.ul.removeAttribute('aria-activedescendant');
    this.internals?.setFormValue?.(this.opts[this.i]);
  }
  _act(i) {
    if (!this.open || this.pick > 0 || i === this.act) return;
    this.act = i;
    play('key', 0.28, 0.9 + i * 0.06);
    this._aria();
    go(this);
  }
  // the top edge of the lid, wherever it has swung to
  _top(x) {
    const a = this.lid.x;
    return LH2 - LH2 * Math.cos(a) - (x - HGX) * Math.tan(a) + (LH2 - LH2 / Math.cos(a)) * 0.5;
  }
  show() {
    if (this.open) return;
    this.open = true;
    this.act = this.i;
    this._aria();
    this.style.zIndex = 10;
    this.ul.style.visibility = 'visible';
    this.ul.focus({ preventScroll: true });
    this._off();
    this.slam = 0;
    const a = (T.tilt * Math.PI) / 180,
      still = calm.matches;
    this.lid.k = 420;
    this.lid.d = 15;
    this.lid.to = a;
    if (still) this.lid.x = a;
    else this.lid.v = 6.4 * T.flip;
    this.drop.to = 1;
    this.drop.k = 620;
    this.drop.d = 27;
    if (still) this.drop.x = 1;
    else this.drop.v = 2.4;
    play('paka', 0.85, 1);
    const h = T.tall * T.word,
      r = row(['pa', 'ka', ['tu', 0.78]], h, -0.02),
      x0 = this.W / 2 - 12 - r.w / 2;
    r.forEach((q, i) =>
      this.stand(q.g, x0 + q.x, -5, q.h, {
        delay: 0.02 + i * 0.045,
        dur: 0.06,
        from: [-14, 52],
        size: 1.42,
        d: 17,
        kick: 0.72,
        tilt: -a - 0.04 + i * 0.05,
        bend: (x) => this._top(x),
        is: { i },
      }),
    );
    this.gone = T.stay + 0.14;
    this.mark('ticks', {
      x: this.W - 14,
      y: 0,
      r: 26,
      len: 17,
      w: 0.9,
      set: [
        [-1.3, 0.85, 5],
        [-0.9, 1.25, 5.5],
        [-0.5, 1, 5],
      ],
    });
    this.mark('ticks', {
      x: HGX,
      y: LH2,
      r: 15,
      len: 13,
      w: 0.75,
      set: [
        [2.75, 0.9, 5],
        [3.15, 1.2, 5.5],
        [3.55, 0.9, 5],
      ],
    });
    go(this);
  }
  // the tick stamps on the row you picked, and only then does the lid fall
  _choose(i) {
    if (this.pick > 0) return;
    const was = this.i;
    this.i = this.act = i;
    this._aria();
    if (i === was || calm.matches) this.hide();
    else {
      this.tick.x = 2.2;
      this.tick.v = 0;
      this.pick = 0.15;
      play('switch', 0.6, 1.25);
      go(this);
    }
    if (i !== was) {
      this.emit('input');
      this.emit('change');
    }
  }
  hide(back = true) {
    if (!this.open) return;
    this.open = false;
    this.pick = 0;
    this._aria();
    if (back) this.btn.focus({ preventScroll: true, focusVisible: false });
    this._off();
    this.drop.to = 0;
    this.drop.k = 1500;
    this.drop.d = 74;
    if (calm.matches) {
      this.drop.x = 0;
      this.lid.x = 0;
    }
    this.lid.to = 0;
    this.lid.k = 60;
    this.lid.d = 4;
    this.lid.v = Math.max(this.lid.v, 1.1);
    this.slam = 1;
    play('switch', 0.35, 0.8);
    go(this);
  }
  _hit() {
    this.slam = 0;
    this.lid.x = this.lid.v = 0;
    this.lid.k = 420;
    const still = calm.matches;
    if (!still) this.dip.v += 330 * T.flip;
    play('don', 0.6, 0.95);
    play('paka', 0.35, 0.72);
    for (const s of [-1, 1])
      for (let i = 0; i < 2; i++) this.puff(s < 0 ? 2 : this.W - 2, LH2 - 4 - i * 9, s * rnd(70, 130), -14 - i * 16, 30 - i * 8);
    const h = T.tall * 0.92 * T.word,
      r = row(['pa', 'ta', 'n'], h, -0.02),
      x0 = this.W / 2 - r.w / 2;
    r.forEach((q, i) =>
      this.stand(q.g, x0 + q.x, -4, q.h, {
        delay: i * 0.045,
        dur: 0.06,
        from: [0, -70],
        size: 1.28,
        d: 21,
        tilt: [-0.05, 0, 0.05][i],
        bend: () => this.dip.x,
        is: { i },
        land: () => {
          if (i) play('drop', 0.22, 0.9 + i * 0.1);
        },
      }),
    );
    this.gone = T.stay;
  }
  _off() {
    for (const s of [...this.st]) this.throw(s, [-90, 60, 230][s.i], -600 - 60 * s.i, [-2.5, 2, 4][s.i], { life: 0.42 });
    this.st = [];
    this.gone = 0;
  }
  step(dt) {
    if (this.pick > 0 && (this.pick -= dt) <= 0) this.hide();
    if (this.slam && (this.lid.x <= 0.004 || calm.matches) && this.drop.x < 0.1) this._hit();
    else if (this.slam && dt) this.lid.v -= 95 * dt;
    if (this.slam && this.lid.x < 0) {
      this.lid.x = 0;
      this.lid.v = 0;
    }
    if (this.gone > 0 && (this.gone -= dt) <= 0) {
      if (!calm.matches) play('drop', 0.2, 1.4);
      this._off();
    }
    if (!this.open && this.drop.x < 0.01 && this.ul.style.visibility === 'visible') {
      this.ul.style.visibility = 'hidden';
      this.style.zIndex = '';
    }
    const mh = this._mh();
    this.ul.style.clipPath = `inset(0 0 ${Math.max(0, this.opts.length * RW + 4 - mh + 3).toFixed(1)}px 0)`;
    this.btn.style.transform = `translateY(${this.dip.x.toFixed(2)}px) rotate(${(-this.lid.x).toFixed(4)}rad)`;
    return this.slam > 0 || this.gone > 0 || this.pick > 0;
  }
  _mh() {
    return Math.max(0, this.drop.x) * (this.opts.length * RW + 6);
  }
  paint(g) {
    const W = this.W,
      mh = this._mh(),
      a = this.lid.x,
      y = this.dip.x,
      lid = slab(0, 0, W, LH2, RAD),
      sw = (f) => {
        g.save();
        g.translate(HGX, LH2 + y);
        g.rotate(-a);
        g.translate(-HGX, -LH2);
        f();
        g.restore();
      };
    const menu =
      mh > 6
        ? (() => {
            const p = new Path2D(),
              r = Math.min(RAD, mh / 2);
            p.moveTo(0, LH2);
            p.lineTo(W, LH2);
            p.lineTo(W, LH2 + mh - r);
            p.arcTo(W, LH2 + mh, W - r, LH2 + mh, r);
            p.lineTo(r, LH2 + mh);
            p.arcTo(0, LH2 + mh, 0, LH2 + mh - r, r);
            p.closePath();
            return p;
          })()
        : null;
    if (menu) {
      box(g, menu, 4.4);
      g.save();
      g.clip(menu);
      const top = LH2 + 4;
      if (this.open || this.drop.x > 0.4) {
        const ay = top + this.act * RW;
        g.fillStyle = INK;
        if (this.open) g.fillRect(0, this.act ? ay : LH2, W, this.act ? RW : RW + 4);
      }
      g.strokeStyle = INK;
      g.lineWidth = 2;
      for (let i = 1; i < this.opts.length; i++) {
        g.beginPath();
        g.moveTo(0, top + i * RW);
        g.lineTo(W, top + i * RW);
        g.stroke();
      }
      const tz = this.tick.x,
        P = PIECE.re,
        s = (21 / P.h) * tz,
        on = this.open && this.act === this.i;
      g.save();
      g.translate(W - 27, top + (this.i + 0.5) * RW);
      g.scale(s, s);
      g.translate(-P.cx, -P.cy);
      g.fillStyle = on ? PAPER : INK;
      g.fill(P.p);
      g.restore();
      // the shade the lid throws on the list
      if (a > 0.01)
        dots(g, 0, LH2, W, LH2 + 15, (x, q) => clamp(a * 9) * (1 - (q - LH2) / 15) * (this.open && this.act === 0 ? 0 : 1));
      g.restore();
      edge(g, menu);
    }
    sw(() => {
      box(g, lid, 4.4 * (menu ? 0.8 : 1));
      edge(g, lid);
      const o = this.open ? -1 : 1,
        cx = W - 27,
        cy = LH2 / 2 + 1;
      g.fillStyle = INK;
      g.beginPath();
      g.moveTo(cx - 8, cy - 4.5 * o);
      g.lineTo(cx + 8, cy - 4.5 * o);
      g.lineTo(cx, cy + 6 * o);
      g.closePath();
      g.lineWidth = 2;
      g.strokeStyle = INK;
      g.fill();
      g.stroke();
    });
    if (menu) {
      g.beginPath();
      g.arc(HGX - 5, LH2 + y, 6, 0, TAU);
      g.fillStyle = PAPER;
      g.fill();
      g.lineWidth = 2.8;
      g.strokeStyle = INK;
      g.stroke();
    }
    this.marks('puff', 'ticks');
    this.standing();
    this.loose();
  }
}
define('loud-dropdown', LoudDropdown);
