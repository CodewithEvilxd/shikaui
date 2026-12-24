// uses: art=go,go1,go2,puff,chip snd=don,boom,drop,rumble
// ───────── loud-progress ─────────
// ゴゴゴ is the rumble of something big on its way. Each ゴ breaks out of the bar as the fill reaches it, and each is bigger.
// At 100 the rumble stops: solid ink runs through the bar and knocks them all off.
knobs({
  grow: { value: 1, min: 0.5, max: 1.25, step: 0.01, group: 'Word', label: 'How big it gets' },
  tremble: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Tremble' },
  quake: { value: 1, min: 0, max: 3, step: 0.05, group: 'Motion', label: 'Bar shake' },
  rumble: { value: 1, min: 0, max: 1.5, step: 0.05, group: 'Sound', label: 'Rumble' },
});
const PH = 38,
  GO = [27, 32, 39, 49, 65, 91];
class LoudProgress extends Stage {
  static observedAttributes = ['value', 'label'];
  static css = `:host{width:340px}.bar{height:${PH}px}.cap{display:flex;justify-content:space-between;margin:14px 5px 0;font-size:16px}output{font-weight:500;font-variant-numeric:tabular-nums;color:#6d6862}`;
  bleed = [120, 170, 150, 190];
  html() {
    return `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div><div class="cap" aria-hidden="true"><span class="t"></span><output class="t">0%</output></div>`;
  }
  setup() {
    this.bar = this.$('.bar');
    this.val = clamp(+this.attr('value', 0), 0, 100);
    this.pos = this.spring(this.val / 100, 130, 23);
    this.rope = new Rope(0, 340, 44, 2600, 15, 1900);
    this.up = [];
    this.act = 0;
    this.wipe = this.val >= 100 ? 1 : 0;
    this.clear = 0;
    this.beat = 0;
    this._show();
    this.hide = () => {
      if (document.hidden) hum('rumble', 0);
    };
  }
  _in() {
    document.addEventListener('visibilitychange', this.hide);
  }
  _out() {
    hum('rumble', 0);
    document.removeEventListener('visibilitychange', this.hide);
  }
  attributeChangedCallback(k, _, v) {
    if (!this.bar) return;
    k === 'value' ? (this.value = +v) : this._show();
  }
  get value() {
    return this.val;
  }
  set value(v) {
    v = clamp(+v || 0, 0, 100);
    if (v === this.val) return;
    const was = this.val;
    this.val = v;
    this.pos.to = v / 100;
    this.act = 1;
    if (v < was) {
      this.lead = false;
      if (this.wipe) this.clear = 0.001;
      if (!v) {
        this.pos.x = calm.matches ? 0 : this.pos.x;
      }
    }
    this._show();
    go(this);
  }
  _show() {
    const l = this.attr('label', 'Downloading'),
      n = Math.round(this.val);
    this.$('span').textContent = l;
    this.$('output').textContent = n + '%';
    this.bar.setAttribute('aria-valuenow', n);
    this.bar.setAttribute('aria-label', l);
  }
  sized() {
    this.rope.span(0, this.W);
    const z = Math.min(1, (this.W - 24) / 300) * T.word,
      s = GO.map((h, i) => h * z * (1 + ((T.grow - 1) * i) / 5)),
      w = s.map((h) => (h * GLYPH.go.w) / 1000),
      gap = (this.W - 26 - w.reduce((a, b) => a + b, 0)) / 5;
    let x = 12;
    this.lay = s.map((h, i) => {
      const q = { h, x: x + w[i] / 2, at: (x + w[i] * (i === 5 ? 0.42 : 0.6)) / this.W };
      x += w[i] + gap;
      return q;
    });
    for (const s of this.st) {
      const q = this.lay[s.i];
      s.x = q.x;
      s.s = q.h / 1000;
    }
  }
  _pop(i) {
    const q = this.lay[i],
      k = i / 5;
    this.up[i] = true;
    this.stand('go', q.x, PH - 6, q.h, {
      dur: 0.001,
      from: [0, 0],
      size: 0.25,
      kick: 1.25,
      d: 17,
      bend: (x) => this.rope.at(x),
      is: { i },
      land: () => {
        this.rope.kick(q.x, -(260 + 460 * k) * T.quake, 18 + 22 * k);
        play('don', 0.2 + 0.4 * k, 0.62 + 0.03 * (5 - i));
        if (i > 2)
          this.mark('ticks', {
            x: q.x,
            y: PH - 6 - q.h * 0.55,
            r: q.h * 0.62,
            w: 0.7 + 0.3 * k,
            set: [
              [-1.15, 0.8, 4.5],
              [-0.82, 1.1, 5],
              [-0.46, 1.1, 5],
              [-0.12, 0.8, 4.5],
            ],
          });
      },
    });
  }
  step(dt, real) {
    const v = this.pos.x,
      W = this.W,
      done = this.val >= 100;
    this.act = done && this.wipe ? 0 : Math.max(0, this.act - real * 0.8);
    if (this.clear) {
      this.clear += dt / 0.2;
      if (this.clear >= 1) this.clear = this.wipe = 0;
    }
    if (!this.wipe)
      this.lay.forEach((q, i) => {
        if (v >= q.at && this.pos.to >= q.at && !this.up[i]) this._pop(i);
        else if (this.pos.to < q.at && this.up[i]) {
          this.up[i] = false;
          const s = this.st.find((s) => s.i === i);
          if (s) this.throw(s, rnd(-60, 60), -260, rnd(-3, 3), { life: 0.7 });
        }
      });
    if (done && !this.wipe && v > 0.985) {
      this.wipe = 0.001;
      play('boom', 0.6, 1.25);
      play('drop', 0.5, 1);
      this.emit('done');
    }
    if (this.wipe && this.wipe < 1 && !this.clear) {
      this.wipe = calm.matches ? 1 : Math.min(1, this.wipe + dt / 0.26);
      for (const s of [...this.st])
        if (this.wipe * W > s.x - 8) {
          this.up[s.i] = false;
          this.rope.kick(s.x, 420 * T.quake, 26);
          this.throw(s, 150 + 40 * s.i, -430 - 34 * s.i, 2.4 + rnd(0, 3), { life: 0.9 });
        }
      if (this.wipe >= 1) {
        this.up = [];
        this.puff(W + 4, PH - 6, 74, -12, 34);
        this.puff(W, PH + 4, 100, 10, 22);
        this.mark('star', { x: W - 6, y: -16, t: -0.4, life: 0.62, s: 18 });
      }
    }
    const loud = this.act * v ** 1.4;
    this.tremble = calm.matches ? 0 : T.tremble * loud * 1.5;
    hum('rumble', this.wipe ? 0 : 0.75 * T.rumble * this.act * v ** 1.2, 0.8 + 0.4 * v);
    if (this.act > 0 && !this.wipe && dt) {
      this.beat -= dt;
      if (this.beat <= 0 && this.st.length) {
        this.beat = 0.055;
        const s = this.st[Math.floor(rnd(0, this.st.length - 0.01))];
        this.rope.kick(s.x + rnd(-20, 20), rnd(-1, 1) * 190 * loud * T.quake, 20);
      }
    }
    return this.rope.step(dt) || this.act > 0 || !!this.clear || (this.wipe > 0 && this.wipe < 1) || this.fx.length > 0;
  }
  paint(g) {
    const W = this.W,
      y = (x) => this.rope.at(x),
      p = slab(0, 0, W, PH, PH / 2, y, (x) => y(x) * 0.55),
      x1 = clamp(this.pos.x) * W;
    this.marks('puff');
    box(g, p);
    g.save();
    g.clip(p);
    if (x1 > 1 && this.wipe < 1)
      dots(g, 0, -6, x1 + 2, PH + 8, (x, b) => clamp((x1 - x) / 30) * (0.5 + (0.62 * b) / PH), 5.2, 2.7);
    if (this.wipe) {
      const a = this.clear * W,
        b = this.wipe * W;
      g.fillStyle = INK;
      g.fillRect(a, -30, Math.max(0, b - a), PH + 60);
      if (this.wipe < 1) spikes(g, b, 0, PH, 40);
    }
    g.restore();
    edge(g, p);
    this.standing();
    this.loose();
    this.marks('ticks', 'star');
  }
}
define('loud-progress', LoudProgress);
