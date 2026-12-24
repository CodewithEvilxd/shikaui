// uses: art=shA,shB,shC,yu,tuA,tuB,tuC snd=swish,switch,drop
// ───────── loud-tabs ─────────
// シュッ is a quick dash. The black pill shoots to the tab you picked and drags the word along behind it, smeared by the speed.
// The pill stops dead. The word does not: it slides up over it, hangs on for a moment and flies off in the same direction.
knobs({
  dash: { value: 1, min: 0.4, max: 2.5, step: 0.05, group: 'Motion', label: 'How fast it dashes' },
  smear: { value: 1, min: 0, max: 2, step: 0.05, group: 'Motion', label: 'Smear' },
  tall: { value: 66, min: 36, max: 96, step: 1, group: 'Word', label: 'Letter height' },
  stay: { value: 0.46, min: 0.1, max: 1.4, step: 0.02, group: 'Word', label: 'How long the word hangs on' },
});
const TH = 54,
  IN = 5,
  SHU = ['shi', ['yu', 0.7], ['tu', 0.78]];
class LoudTabs extends Stage {
  static observedAttributes = ['value'];
  bleed = [150, 170, 150, 190];
  static css = `:host{width:348px;height:${TH}px}.row{position:absolute;inset:0;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;padding:0 ${IN}px;z-index:1;border-radius:99px;will-change:transform}.row>*{line-height:${TH}px;text-align:center;white-space:nowrap}.w{color:#fff;pointer-events:none}.row:has(:focus-visible){outline:3px solid ${INK};outline-offset:7px}`;
  html() {
    const n = this.attr('tabs', 'Day,Week,Month')
      .split(',')
      .map((s) => s.trim());
    this.n = n.length;
    return `<div class="row b" role="tablist" aria-label="${this.safe('label', 'View')}">${n.map((s, i) => `<button type="button" role="tab" data-i="${i}">${esc(s)}</button>`).join('')}</div><div class="row w" aria-hidden="true">${n.map((s) => `<span>${esc(s)}</span>`).join('')}</div>`;
  }
  setup() {
    this.rows = [this.$('.b'), this.$('.w')];
    this.tabs = [...this.root.querySelectorAll('button')];
    this.i = clamp(+this.attr('value', 0) || 0, 0, this.n - 1);
    this.a = this.spring(this.i, 900, 50);
    this.b2 = this.spring(this.i + 1, 900, 50);
    this.nud = this.spring(0, 560, 17);
    this.w = null;
    this.met = true;
    this._aria();
    this.rows[0].addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) this._pick(+b.dataset.i);
    });
    this.rows[0].addEventListener('keydown', (e) => {
      const k = { ArrowRight: this.i + 1, ArrowLeft: this.i - 1, Home: 0, End: this.n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      this._pick((k + this.n) % this.n);
      this.tabs[this.i].focus();
    });
  }
  start0() {
    this.value = this.attr('value', 0);
  }
  get value() {
    return this.i;
  }
  set value(v) {
    this.select(+v);
  }
  attributeChangedCallback(k, a, v) {
    if (this.cv) this.select(+v || 0);
  }
  _aria() {
    this.tabs.forEach((b, i) => {
      b.setAttribute('aria-selected', i === this.i);
      b.tabIndex = i === this.i ? 0 : -1;
    });
    this.internals?.setFormValue?.(String(this.i));
  }
  _pick(i) {
    wake();
    if (i === this.i) {
      this.nud.v += 40;
      go(this);
      return;
    }
    this.select(i);
    this.emit('input');
    this.emit('change');
  }
  sized() {
    this.tw = (this.W - IN * 2) / this.n;
  }
  _px(u) {
    return IN + u * this.tw;
  }
  select(i) {
    i = clamp(i, 0, this.n - 1);
    if (i === this.i) return;
    const dir = Math.sign(i - this.i),
      far = Math.abs(i - this.i);
    this.i = i;
    this._aria();
    this._off();
    this.way = dir;
    this.met = false;
    const lead = dir > 0 ? this.b2 : this.a,
      trail = dir > 0 ? this.a : this.b2,
      q = T.dash;
    this.lead = lead;
    this.a.to = i;
    this.b2.to = i + 1;
    lead.k = 1150 * q * q;
    lead.d = 52 * q;
    trail.k = lerp(1150, 330, clamp(T.smear)) * q * q;
    trail.d = lerp(52, 33, clamp(T.smear)) * q;
    const h = T.tall * T.word,
      r = row(SHU, h, -0.02),
      c = (this._px(this.a.x) + this._px(this.b2.x)) / 2 - dir * this.tw * 0.45;
    this.w = {
      t: 0,
      dir,
      r,
      h,
      x: r.map((l, j) => {
        const back = dir > 0 ? 2 - j : j,
          s = new Spring(c + (l.x - r.w / 2) * 0.55, (460 - back * 105) * q * q, (33 - back * 3.4) * q);
        return s;
      }),
    };
    play('swish', 0.75, lerp(1.25, 0.95, clamp((far - 1) / 2)));
    go(this);
  }
  _off() {
    const w = this.w;
    if (!w) return;
    this.w = null;
    w.r.forEach((l, j) =>
      this.toss(
        l.g,
        w.x[j].x,
        this._base(l, j),
        l.h,
        w.dir * (640 + 90 * (w.dir > 0 ? j : 2 - j)),
        -250 - 70 * j,
        w.dir * (2.5 + j),
        { life: 0.62, g: 1700 },
      ),
    );
  }
  _base(l, j) {
    return 13 - ([0, 1, 7][j] * l.h) / 60;
  }
  step(dt) {
    const at = Math.abs(this.lead ? this.lead.to - this.lead.x : 0);
    if (!this.met && at < 0.025) {
      this.met = true;
      const end = this.i === 0 || this.i === this.n - 1;
      this.nud.v += this.way * (end ? 210 : 90) * (calm.matches ? 0 : 1);
      play('switch', 0.42, 1.1);
      const x = this._px(this.way > 0 ? this.i + 1 : this.i);
      this.mark('ticks', {
        x: x - this.way * 24,
        y: TH / 2,
        r: 38,
        len: 15,
        w: 0.8,
        set: (this.way > 0 ? [-1.25, -0.95, -0.65] : [-1.89, -2.19, -2.49]).map((a, i) => [a, [0.9, 1.25, 0.9][i], 5]),
      });
    }
    const w = this.w;
    if (w) {
      w.t += dt;
      const c = (this._px(this.a.x) + this._px(this.b2.x)) / 2 - w.dir * Math.min(24, this.tw * 0.22);
      w.r.forEach((l, j) => {
        const s = w.x[j];
        s.to = c + l.x - w.r.w / 2;
        if (calm.matches) {
          s.x = s.to;
          s.v = 0;
        } else s.step(dt);
      });
      if (w.t > 0.17 / T.dash + T.stay) {
        if (!calm.matches) play('drop', 0.22, 1.35);
        this._off();
      }
    }
    const xa = this._px(this.a.x),
      xb = this._px(this.b2.x),
      m = Math.abs(this.nud.x) > 0.05 ? `translateX(${this.nud.x.toFixed(2)}px)` : '';
    for (const q of this.rows) q.style.transform = m;
    this.rows[1].style.clipPath = `inset(${IN}px ${(this.W - xb).toFixed(2)}px ${IN}px ${xa.toFixed(2)}px round 99px)`;
    return !!w;
  }
  paint(g) {
    const W = this.W,
      xa = this._px(this.a.x),
      xb = this._px(this.b2.x),
      dir = this.way || 1,
      v = (dir > 0 ? this.a.v : this.b2.v) * this.tw,
      sp = clamp(Math.abs(v) / 900) * T.smear * (calm.matches ? 0 : 1);
    g.save();
    g.translate(this.nud.x, 0);
    const p = slab(0, 0, W, TH, TH / 2);
    box(g, p, 4.4);
    g.save();
    g.clip(p);
    if (sp > 0.05) {
      const tail = dir > 0 ? xa + 18 : xb - 18;
      g.save();
      g.translate(tail, 0);
      g.scale(-dir, 1);
      spikes(g, 0, IN + 3, TH - IN - 3, 74 * sp, 5);
      g.restore();
      dots(
        g,
        dir > 0 ? tail - 90 : tail,
        0,
        dir > 0 ? tail : tail + 90,
        TH,
        (a, b) => sp * 1.1 * (1 - Math.abs(a - tail) / 90) * clamp((b / TH) * 1.4 - 0.3),
      );
    }
    // the pill thins a little while it is stretched out
    const thin = clamp((xb - xa - this.tw) / this.tw) * 5;
    g.fillStyle = INK;
    g.fill(slab(xa, IN + thin / 2, Math.max(20, xb - xa), TH - IN * 2 - thin, 99));
    g.restore();
    edge(g, p);
    g.restore();
    const w = this.w;
    if (w) {
      const l = [],
        pop = calm.matches ? 1 : w.t < 0.05 ? lerp(0.55, 1.14, w.t / 0.05) : 1 + 0.14 * Math.exp(-(w.t - 0.05) * 22);
      let mv = 0;
      w.r.forEach((q, j) => {
        const s = w.x[j],
          u = s.v * T.smear,
          sx = 1 + clamp(Math.abs(u) / 1150) * 0.85,
          sy = 1 / Math.sqrt(sx);
        mv += s.v / 3;
        put(l, q.g, s.x + this.nud.x * 0.6, this._base(q, j) - (q.h * sy * pop) / 2, q.h, {
          sx: sx * pop,
          sy: sy * pop,
          z: pop,
          k: clamp(-u / 2200, -0.55, 0.55),
        });
      });
      const f = clamp(Math.abs(mv) / 420);
      if (f > 0.04 && !calm.matches) {
        g.fillStyle = INK;
        const rear = w.dir > 0 ? w.x[0].x - w.r[0].w * 0.62 : w.x[2].x + w.r[2].w * 0.62;
        for (const [y, len, t] of [
          [-47, 46, 2],
          [-36, 88, 2.8],
          [-24, 66, 2.4],
          [-13, 112, 3],
          [-3, 58, 2],
        ])
          lens(g, rear + w.dir * 8, y, rear - w.dir * len * f, y, t);
      }
      letters(g, l);
    }
    this.loose();
    this.marks('ticks');
  }
}
define('loud-tabs', LoudTabs);
