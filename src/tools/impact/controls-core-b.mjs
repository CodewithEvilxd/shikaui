// ShikaUI Vol. 04 · Z-IMPACT — Original Core Manga Controls 13-24 by codewithevilxd.
// Crisp 5-star pill rating, solid-ink heartbeat Like, exponential dial spiral, zigzag Delete shatter, organic Bell heap.
export const CORE_B = [
  // 13 STEPPER — ポコ, ペコ
  {
    id: 'stepper', tag: 'impact-stepper', name: 'Poko Stepper', cat: 'Core Manga',
    word: 'ポコ / ペコ', says: 'POKO bulges up; PEKO dents down',
    sub: 'Plus bulges the elastic capsule upward popping ポコ above; minus dents downward squeezing ペコ underneath.',
    demoHtml: '<impact-stepper label="Guests" value="2" min="0" max="9"></impact-stepper>',
    code: String.raw`
class ImpactStepper extends CanvasStage {
  static css = ':host{width:224px;height:56px}button{position:absolute;z-index:2;top:4px;width:48px;height:48px;border-radius:50%}.m{left:5px}.p{right:5px}.n{position:absolute;z-index:1;left:60px;right:60px;top:0;height:56px;display:grid;place-items:center;pointer-events:none}.n span{font-size:28px;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}';
  bleed = [130, 130, 130, 135];
  html() { return '<button class="m" id="m" type="button" aria-label="Fewer"></button><div class="n"><span id="v" class="t">' + this.safe('value','2') + '</span></div><button class="p" id="p" type="button" aria-label="More"></button>'; }
  setup() {
    this._manualFx = true;
    this.v = +this.attr('value', 2); this.min = +this.attr('min', 0); this.max = +this.attr('max', 9);
    this.bump = this.spring(0, 520, 13); this.pop = this.spring(1, 340, 13); this.sq = this.spring(1, 480, 15);
    this.nud = this.spring(0, 900, 20); this.pr = [this.spring(0, 900, 36), this.spring(0, 900, 36)];
    this.$('#m').onpointerdown = () => { ensureAudio(); this.pr[0].to = 1; wake(this); };
    this.$('#p').onpointerdown = () => { ensureAudio(); this.pr[1].to = 1; wake(this); };
    for (const k of ['pointerup','pointerleave','pointercancel']) {
      this.$('#m').addEventListener(k, () => { this.pr[0].to = 0; wake(this); });
      this.$('#p').addEventListener(k, () => { this.pr[1].to = 0; wake(this); });
    }
    this.$('#p').onclick = () => this.bumpBy(1); this.$('#m').onclick = () => this.bumpBy(-1);
  }
  bumpBy(d) {
    ensureAudio(); const n = clamp(this.v + d, this.min, this.max);
    if (n === this.v) { this.nud.v += d * 260; sfx('don', 0.34, 0.9); wake(this); return; }
    this.v = n; this.$('#v').textContent = String(n);
    const up = d > 0; this.bump.v = 0; this.bump.x = up ? 5 : -5; this.bump.v += up ? 480 : -480;
    if (up) { this.pop.x = 0.5; this.pop.v = 44; this.sq.x = 1; }
    else { this.pop.x = 1; this.sq.x = 0.6; this.sq.v = -4; }
    sfx('poko', up ? 0.8 : 0.66, up ? 1 + 0.045 * (n - this.min) : 0.72);
    if (up) {
      this.puff(this.W / 2 - 36, -2, -52, -16, 19); this.puff(this.W / 2 + 36, -2, 52, -16, 19);
      this.mark('ticks', { x: this.W / 2, y: 10, r: 28, len: 14, w: 0.75, set: [[-2.62,0.8,5],[-2.25,1.2,5.5],[-1.88,1,5]] });
      this.mark('word', { g: ['po', 'ko'], x: this.W / 2 + 48, y: -14, h: 48 * ZImpact.scale, rot: 0.08, life: 0.58 });
    } else {
      this.mark('ticks', { x: this.W / 2, y: 44, r: 28, len: 13, w: 0.75, set: [[1.1,1,5],[0.75,1.2,5.5],[0.4,0.8,5]] });
      this.mark('word', { g: ['pe', 'ko'], x: this.W / 2 - 54, y: 92, h: 48 * ZImpact.scale, rot: 0.06, life: 0.58 });
    } this.emit('change', { value: this.v }); wake(this);
  }
  paint(g) {
    const W = this.W, SH = 56, b = this.bump.x;
    const hump = (x) => Math.exp(-(((x - W / 2) / 30) ** 2));
    g.save(); g.translate(this.nud.x, 0);
    const p = slab(0, 0, W, SH, SH / 2, (x) => -(b > 0 ? b : b * 0.55) * hump(x), (x) => -(b < 0 ? b : b * 0.3) * hump(x)); box(g, p, 4.4);
    const a = clamp(Math.abs(b) / 14);
    if (a > 0.04) { g.save(); g.clip(p); dots(g, W / 2 - 48, -16, W / 2 + 48, SH + 16, (x, y) => a * (1 - Math.hypot((x - W / 2) / 44, (y - (b > 0 ? SH : 0)) / 44))); g.restore(); }
    else { g.save(); g.clip(p); dots(g, 0, 32, W, SH, (x, y) => 0.3 * ((y - 32) / 24)); g.restore(); }
    edge(g, p);
    this.pr.forEach((s, i) => {
      const cx = i ? W - 29 : 29, cy = SH / 2, r = 17.5 * (1 - 0.1 * s.x), dead = i ? this.v >= this.max : this.v <= this.min;
      g.globalAlpha = dead ? 0.32 : 1; g.beginPath(); g.arc(cx, cy, r, 0, TAU);
      g.fillStyle = s.x > 0.5 ? INK : PAPER; g.fill(); g.lineWidth = 2.8; g.strokeStyle = INK; g.stroke();
      g.strokeStyle = s.x > 0.5 ? PAPER : INK; g.lineWidth = 3.8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - 7, cy); g.lineTo(cx + 7, cy); if (i) { g.moveTo(cx, cy - 7); g.lineTo(cx, cy + 7); } g.stroke(); g.globalAlpha = 1;
    }); g.restore();
    const sy = this.pop.x * this.sq.x, sx = this.pop.x * (1 + (1 - this.sq.x) * 0.72);
    this.$('#v').style.transform = 'translate(' + this.nud.x.toFixed(1) + 'px,' + (-b * 0.8).toFixed(1) + 'px) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
    this.marks('puff', 'ticks', 'word'); this.loose();
  }
}
define('impact-stepper', ImpactStepper);`,
  },

  // 14 RATING — キラッ, キラキラ (crisp white stadium pill + 5 ink 5-point stars — NO giant blocking burst!)
  {
    id: 'rating', tag: 'impact-rating', name: 'Kira Star Rating', cat: 'Core Manga',
    word: 'キラッ / キラキラ', says: 'Stars stamp in & glint; 5 sparkles キラキラ',
    sub: 'Crisp white pill with 5 hand-inked stars that stamp solid black & pop up. Hit all 5 for sweeping キラキラ & comic glints.',
    demoHtml: '<impact-rating value="3"></impact-rating>',
    code: String.raw`
class ImpactRating extends CanvasStage {
  static css = ':host{width:248px;height:54px}.stars{position:relative;z-index:2;display:grid;grid-template-columns:repeat(5,1fr);height:54px;padding:0 12px;align-items:center}button{height:100%}';
  bleed = [120, 125, 120, 100];
  html() { return '<div class="stars" role="radiogroup" aria-label="Rating">' + [1,2,3,4,5].map((i) => '<button type="button" data-i="' + i + '" aria-label="' + i + ' stars"></button>').join('') + '</div>'; }
  setup() {
    this._manualFx = true;
    this.v = clamp(+this.attr('value', 3), 0, 5);
    this.sz = [0,1,2,3,4].map(() => this.spring(1, 520, 14));
    this.STAR = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 === 0 ? 15.5 : 6.8;
      if (i === 0) this.STAR.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else this.STAR.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    this.STAR.closePath();
    this.$$('button').forEach((b) => b.onclick = () => {
      ensureAudio(); const n = +b.dataset.i; this.v = n;
      for (let i = 0; i < n; i++) { this.sz[i].x = 0.45; this.sz[i].v = 11 + i * 2; }
      const sx = 12 + ((n - 0.5) / 5) * (this.W - 24);
      sfx('kira', n === 5 ? 0.92 : 0.65, 0.88 + n * 0.08);
      if (n === 5) {
        this.chips(this.W / 2, 12, 5, 0.72, 0.68);
        this.star(24, -4, 18); this.star(this.W - 20, -2, 22); this.star(this.W / 2 + 26, -18, 14);
        this.mark('word', { g: ['ki', 'ra', 'ki', 'ra'], x: this.W / 2, y: -10, h: 48 * ZImpact.scale, life: 0.78 });
      } else {
        this.star(sx + 10, -4, 16);
        this.mark('word', { g: ['ki', 'ra', ['tu', 0.78]], x: sx, y: -8, h: 42 * ZImpact.scale, life: 0.56 });
      }
      this.emit('change', { value: n }); wake(this);
    });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 54, 27); box(g, p, 4.4);
    g.save(); g.clip(p); dots(g, 0, 32, W, 54, (x, y) => 0.34 * ((y - 32) / 22)); g.restore(); edge(g, p);
    for (let i = 0; i < 5; i++) {
      const cx = 12 + ((i + 0.5) / 5) * (W - 24), cy = 27.5, s = this.sz[i].x * (i < this.v ? 1.04 : 0.96);
      g.save(); g.translate(cx, cy); g.scale(s, s);
      if (i < this.v) { g.fillStyle = INK; g.fill(this.STAR); }
      else { g.fillStyle = PAPER; g.fill(this.STAR); }
      g.strokeStyle = INK; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(this.STAR);
      g.restore();
    }
    this.loose(); this.marks('word', 'star');
  }
}
define('impact-rating', ImpactRating);`,
  },

  // 15 LIKE — ドキッ, シュン (solid monochrome INK heart + bold heartbeat arcs + rolling count!)
  {
    id: 'like', tag: 'impact-like', name: 'Doki Like', cat: 'Core Manga',
    word: 'ドキッ / シュン', says: 'Lub-dub heartbeat swells capsule & rolls count',
    sub: 'One heartbeat lands ド on beat one, キッ on beat two with bold curved arcs and rolling digits. Unlike wilts シュン.',
    demoHtml: '<impact-like count="128"></impact-like>',
    code: String.raw`
class ImpactLike extends CanvasStage {
  bleed = [120, 145, 130, 130];
  static css = 'button{position:relative;z-index:1;display:flex;align-items:center;height:56px;padding:0 28px 0 88px;border-radius:99px;font-size:20px;font-weight:900;font-variant-numeric:tabular-nums;line-height:28px}.c{display:flex;height:28px;overflow:clip}.roll{display:grid}.roll i{font-style:normal;height:28px}';
  html() { return '<button type="button" aria-pressed="false"><span class="c"><span class="pre"></span><span class="roll"><i></i><i></i></span></span></button>'; }
  setup() {
    this._manualFx = true;
    this.HEART = new Path2D('M500 960 C380 850 20 610 14 318 C10 150 128 42 268 44 C372 46 452 108 500 208 C548 104 640 38 742 42 C884 48 994 160 986 326 C974 612 622 852 500 960Z');
    this.btn = this.$('button'); this.pre = this.$('.pre'); this.roll = this.$('.roll');
    this.n = +this.attr('count', 128) || 0; this.on = this.hasAttribute('pressed');
    this.z = this.spring(1, 460, 15); this.sq = this.spring(1, 420, 13); this.swell = this.spring(0, 480, 14);
    this.rl = this.spring(0, 680, 34); this.dot = this.spring(this.on ? 1 : 0, 110, 19);
    this.beat = 0; this.gone = 0; this.sag = null; this._num(this.n, this.n);
    this.btn.onclick = () => { ensureAudio(); this.toggle(!this.on); this.emit('change', { pressed: this.on, count: this.n }); };
  }
  _num(a0, b0) {
    const a = a0.toLocaleString('en-US'), b = b0.toLocaleString('en-US');
    let i = 0; while (i < a.length - 1 && a.length === b.length && a[i] === b[i]) i++;
    this.pre.textContent = b.slice(0, i);
    const [x, y] = this.roll.children, up = b0 >= a0;
    x.textContent = up ? a.slice(i) : b.slice(i); y.textContent = up ? b.slice(i) : a.slice(i);
    this.rl.x = up ? 0 : 1; this.rl.to = up ? 1 : 0; if (a0 === b0) this.rl.x = this.rl.to;
  }
  toggle(v) {
    if (v === this.on) return; this.on = v; const old = this.n; this.n += v ? 1 : -1;
    this.btn.setAttribute('aria-pressed', String(v)); this.st = []; this.sag = null; this.beat = 0;
    if (v) { this.late = old; this.beat = 0.001; this._thump(1); }
    else { this._num(old, this.n); this.dot.to = 0; this.z.to = 1; this.sq.x = 0.56; this.swell.v -= 180; sfx('drop', 0.5, 0.72); this.sag = { t: 0, h: 46 * ZImpact.scale, r: row(['shi', ['yu', 0.7], 'n'], 46 * ZImpact.scale, -0.02) }; }
    wake(this);
  }
  _thump(num) {
    const two = num === 2; sfx('heart', two ? 1 : 0.82, two ? 1.12 : 0.96);
    this.z.x = two ? 1.22 : 0.62; this.z.v = two ? 26 : 22; this.swell.v += two ? 420 : 290;
    this.mark('arcs', { x: 44, y: 28, rx: two ? 34 : 28, ry: two ? 36 : 30 }); this.dot.to = 1;
    const h = 56 * ZImpact.scale, r = row(['do', 'ki', ['tu', 0.8]], h, -0.05), x0 = this.W / 2 + 8 - r.w / 2;
    if (!two) this.stand(r[0].g, x0 + r[0].x, -6, r[0].h, { dur: 0.055, from: [-20, 48], size: 1.45, tilt: -0.07, is: { i: 0 } });
    else {
      this.stand(r[1].g, x0 + r[1].x, -9, r[1].h, { dur: 0.055, from: [-20, 48], size: 1.6, is: { i: 1 } });
      this.stand(r[2].g, x0 + r[2].x, -12, r[2].h, { delay: 0.08, dur: 0.055, from: [-20, 48], size: 1.3, tilt: 0.08, is: { i: 2 } });
      this._num(this.late, this.n); this.gone = 0.62;
    }
  }
  step(dt) {
    if (this.beat > 0 && (this.beat += dt) >= 0.17) { this.beat = 0; this._thump(2); }
    if (this.gone > 0 && (this.gone -= dt) <= 0) { for (const s of [...this.st]) this.throw(s, [-130, 20, 170][s.i], -380 - 40 * s.i, [-3, 1.4, 4][s.i], { life: 0.66 }); sfx('drop', 0.25, 1.35); }
    if (this.sag && (this.sag.t += dt) > 1.1) this.sag = null;
    this.roll.style.transform = 'translateY(' + (-28 * this.rl.x).toFixed(2) + 'px)';
    return this.beat > 0 || this.gone > 0 || !!this.sag;
  }
  paint(g) {
    const W = this.W, s = this.swell.x, hump = (x) => Math.exp(-(((x - 44) / 33) ** 2)) * s;
    if (this.sag) {
      const { t, h, r } = this.sag, x0 = W / 2 + 6 - r.w / 2, l = [];
      r.forEach((q, j) => { const up = easeOut(clamp((t - j * 0.03) / 0.1)), k = clamp((t - 0.34 - j * 0.1) / 0.46); if (k >= 1) return; put(l, q.g, x0 + q.x, -5 - q.h / 2 + (1 - up) * h + easeIn(k) * (h + 18), q.h, { r: 0.06 + easeOut(k) * 0.5, sy: lerp(1, 0.72, easeOut(k)) }); });
      if (l.length) letters(g, l, 4);
    }
    const p = slab(0, 0, W, 56, 28, (x) => -hump(x), hump); box(g, p, 4.4);
    if (this.dot.x > 0.03) { g.save(); g.clip(p); dots(g, 0, 0, W, 72, (a, b) => this.dot.x * 1.05 * (b / 56 - 0.42) * clamp((a - 76) / 36)); g.restore(); }
    edge(g, p); this.marks('arcs');
    const z = 0.028 * Math.max(0.2, this.z.x), sy = this.sq.x, sx = 1 + (1 - sy) * 0.55;
    g.save(); g.translate(44, 29 + 14 * (1 - sy)); g.scale(z * sx, z * sy); g.translate(-500, -500);
    if (this.on && this.z.x > 1.08) { g.strokeStyle = PAPER; g.lineWidth = 12 / z; g.stroke(this.HEART); }
    g.lineWidth = 3.2 / z; g.strokeStyle = INK; g.fillStyle = this.on ? INK : PAPER; g.fill(this.HEART); g.stroke(this.HEART); g.restore();
    this.standing(); this.loose();
  }
}
define('impact-like', ImpactLike);`,
  },

  // 16 DROPDOWN — パカッ, パタン
  {
    id: 'dropdown', tag: 'impact-dropdown', name: 'Lid Dropdown', cat: 'Core Manga',
    word: 'パカッ / パタン', says: 'Hinged lid flips up; pick slams it shut',
    sub: 'Button acts as a comic hinged lid opening a floating halftone list cleanly without overlapping neighbors.',
    demoHtml: '<impact-dropdown label="Sort" options="Newest,Oldest,Popular,Punchy"></impact-dropdown>',
    code: String.raw`
class ImpactDropdown extends CanvasStage {
  bleed = [100, 100, 100, 180];
  static css = ':host{width:236px;height:52px;z-index:20}:host([data-open]){z-index:99}.lid{position:relative;z-index:3;width:100%;height:52px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-weight:900;font-size:15px;transform-origin:9px 52px;transition:transform .24s cubic-bezier(.25,1.5,.4,1)}.lid.open{transform:rotate(-5.5deg)}.menu{position:absolute;left:0;right:0;top:52px;z-index:2;border:3px solid #0b0b0b;border-radius:0 0 14px 14px;background:#fff;box-shadow:5px 5px 0 #FFD900;padding:4px 0 0;display:flex;flex-direction:column;transform-origin:top center;transition:transform .22s cubic-bezier(.2,1.4,.3,1),opacity .16s;overflow:hidden}.menu.off{opacity:0;pointer-events:none;transform:scaleY(.6) translateY(-8px)}.menu button{height:44px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;text-align:left;font-weight:800;font-size:14.5px;border-top:2px solid #0b0b0b}.menu button:first-child{border-top:0}.menu button:hover,.menu button.on{background:#0b0b0b;color:#fff}.menu button.on::after{content:"\\2713";font-weight:900;font-size:15px}';
  html() {
    this.opts = this.attr('options', 'Newest,Oldest,Popular,Punchy').split(',').map((s) => s.trim());
    return '<button class="lid" type="button" id="lid" aria-expanded="false"><span><small style="color:#6d6862;font-weight:600;margin-right:6px">' + this.safe('label','Sort') + '</small><b id="val">' + esc(this.opts[0]) + '</b></span><span>▾</span></button><div class="menu off" id="menu">' + this.opts.map((o, i) => '<button type="button" data-i="' + i + '" class="' + (i ? '' : 'on') + '">' + esc(o) + '</button>').join('') + '</div>';
  }
  setup() {
    this._manualFx = true;
    this.open = false; this.sel = 0; this.lid = this.$('#lid'); this.menu = this.$('#menu'); this.ang = this.spring(0, 420, 15);
    this.lid.onclick = (e) => { e.stopPropagation(); ensureAudio(); this.toggle(!this.open); };
    this.$$('#menu button').forEach((b) => b.onclick = () => {
      ensureAudio(); this.sel = +b.dataset.i; this.$('#val').textContent = this.opts[this.sel];
      this.$$('#menu button').forEach((x, i) => x.classList.toggle('on', i === this.sel));
      this.toggle(false); sfx('don', 0.65, 1.15);
      this.puff(-6, 46, -48, -14, 24); this.puff(this.W + 6, 46, 48, -14, 24);
      this.mark('word', { g: ['pa', 'ta', 'n'], x: this.W / 2, y: -6, h: 46 * ZImpact.scale, life: 0.55 });
      this.emit('change', { value: this.opts[this.sel] }); wake(this);
    });
    this._close = (e) => { if (this.open && !e.composedPath().includes(this)) this.toggle(false); };
    document.addEventListener('click', this._close);
  }
  _out() { document.removeEventListener('click', this._close); }
  toggle(v) {
    this.open = v; this.toggleAttribute('data-open', v); this.ang.to = v ? -0.096 : 0;
    this.lid.classList.toggle('open', v); this.menu.classList.toggle('off', !v);
    this.lid.setAttribute('aria-expanded', String(v));
    if (v) { sfx('paka', 0.72, 1.05); this.mark('ticks', { x: 9, y: 52, r: 16, len: 10, set: [[-2.7,0.9,4],[-2.1,1.1,4.5],[2.4,0.9,4]] }); this.mark('word', { g: ['pa', 'ka', ['tu', 0.76]], x: this.W / 2 - 6, y: -12, h: 48 * ZImpact.scale, life: 0.56 }); }
    wake(this);
  }
  paint(g) {
    const p = slab(0, 0, this.W, 52, 14); this.marks('puff');
    g.save(); g.translate(9, 52); g.rotate(this.ang.x); g.translate(-9, -52);
    box(g, p, 4.4); g.save(); g.clip(p); dots(g, this.W * 0.65, 0, this.W, 52, (x) => 0.35 * ((x - this.W * 0.65) / (this.W * 0.35))); g.restore();
    edge(g, p); g.restore();
    if (Math.abs(this.ang.x) > 0.01) {
      g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 2.8;
      g.beginPath(); g.arc(9, 52, 5.2, 0, TAU); g.fill(); g.stroke();
    }
    this.loose(); this.marks('word', 'ticks');
  }
}
define('impact-dropdown', ImpactDropdown);`,
  },

  // 17 DIAL — ドドドド (exponentially growing ド spiral hugging top-left arc + tapered brush needle!)
  {
    id: 'dial', tag: 'impact-dial', name: 'Master Dial', cat: 'Core Manga',
    word: 'ドドドド', says: 'Scales SFX, words & shake across all 74 controls',
    sub: 'Rotary comic knob encircled by exponentially growing painted ド marks wrapping tight from whisper to shout.',
    demoHtml: '<impact-dial label="Impact" value="75" master></impact-dial>',
    code: String.raw`
class ImpactDial extends CanvasStage {
  static css = ':host{width:244px;height:198px}.hit{position:relative;z-index:2;width:244px;height:162px;touch-action:none;cursor:grab}.cap{display:block;text-align:center;font-size:13.5px;font-weight:900;position:relative;z-index:2}';
  bleed = [100, 100, 100, 80];
  html() { return '<div class="hit" id="hit" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + this.safe('value','75') + '"></div><span class="cap t" id="cp">' + this.safe('label','Impact') + ' &middot; ' + this.safe('value','75') + '%</span>'; }
  setup() {
    this.v = clamp(Number(this.attr('value', 75)), 0, 100); this.sv = this.spring(this.v, 480, 26);
    this.pop = this.spring(1, 560, 16); this.off = this.spring(4.6, 900, 34);
    this.master = this.hasAttribute('master'); this.drag = false; this.hushK = this.v ? 0 : 1;
    const apply = (val) => {
      const prev = this.v; this.v = clamp(Math.round(val), 0, 100); this.sv.to = this.v;
      this.$('#hit').setAttribute('aria-valuenow', String(this.v));
      this.$('#cp').textContent = this.attr('label','Impact') + ' · ' + this.v + '%';
      if (this.master) { ZImpact.vol = 0.06 + (this.v / 100) * 1.04; ZImpact.scale = 0.65 + (this.v / 100) * 0.55; }
      if (Math.floor(this.v / 12) !== Math.floor(prev / 12)) { this.pop.v += 1.4; sfx('don', lerp(0.18, 0.72, this.v / 100), lerp(1.6, 0.85, this.v / 100)); }
      wake(this);
    };
    const hit = this.$('#hit');
    const calc = (e) => {
      const r = hit.getBoundingClientRect();
      const raw = Math.atan2(e.clientX - (r.left + 122), -(e.clientY - (r.top + 98)));
      apply(clamp((raw + 2.25) / 3.5) * 100);
    };
    hit.addEventListener('pointerdown', (e) => { ensureAudio(); this.drag = true; this.off.to = 1.6; try { hit.setPointerCapture(e.pointerId); } catch {} calc(e); });
    hit.addEventListener('pointermove', (e) => { if (this.drag) calc(e); });
    hit.addEventListener('pointerup', () => { if (!this.drag) return; this.drag = false; this.off.to = 4.6; this.emit('change', { value: this.v }); sfx('pop', 0.45, 0.7 + this.v / 130); wake(this); });
    hit.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { apply(this.v + 5); this.emit('change', { value: this.v }); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { apply(this.v - 5); this.emit('change', { value: this.v }); }
    });
    if (this.master) { ZImpact.vol = 0.06 + (this.v / 100) * 1.04; ZImpact.scale = 0.65 + (this.v / 100) * 0.55; }
  }
  step(dt) { const z = this.v === 0 && this.sv.x < 2; this.hushK = z ? Math.min(1, this.hushK + dt / 0.65) : 0; return z && this.hushK < 1; }
  paint(g) {
    const cx = 122, cy = 98, r = 46, off = this.off.x, p = slab(cx - r, cy - r, r * 2, r * 2, r);
    const M = Array.from({ length: 8 }, (_, i) => {
      const f = i / 7, h = lerp(13, 46, f ** 1.5), rad = r + 13 + h * 0.34, ang = lerp(-2.22, 1.05, f);
      return { f, h, rad, ang, x: cx + Math.sin(ang) * rad, y: cy - Math.cos(ang) * rad };
    });
    const lit = Math.round((this.sv.x / 100) * 8), active = [];
    M.forEach((m, i) => {
      if (i < lit) put(active, 'do', m.x, m.y, m.h, { r: lerp(-0.18, 0.1, m.f) });
      else { g.fillStyle = '#b8b2ab'; g.beginPath(); g.arc(cx + Math.sin(m.ang) * (r + 14), cy - Math.cos(m.ang) * (r + 14), 2.4, 0, TAU); g.fill(); }
    });
    if (this.hushK > 0) hush(g, cx - 50, 100, cy - r - 24, 0.036, easeOut(this.hushK), 1);
    g.save(); g.translate(cx + (4.6 - off), cy + (4.6 - off)); g.scale(this.pop.x, this.pop.x); g.translate(-cx, -cy);
    box(g, p, off); g.save(); g.clip(p); dots(g, cx - r, cy - r, cx + r, cy + r, (x, y) => clamp(((y - cy) * 0.92 + (x - cx) * 0.3) / r - 0.16) * 1.25); g.restore();
    edge(g, p, 3.2);
    const na = lerp(-2.22, 1.05, clamp(this.sv.x / 100));
    g.save(); g.translate(cx, cy); g.rotate(na);
    const poly = new Path2D(); poly.moveTo(-4, -14); poly.lineTo(-5.5, -r + 8); poly.lineTo(5.5, -r + 8); poly.lineTo(4, -14); poly.closePath();
    g.fillStyle = INK; g.fill(poly); g.restore(); g.restore();
    if (active.length) letters(g, active, 3);
    if (this.sv.x >= 82) {
      const blast = [], k = clamp((this.sv.x - 82) / 18);
      put(blast, 'do', cx + r + 32, cy - 6, lerp(58, 92, k) * ZImpact.scale, { r: 0.08 });
      letters(g, blast, 4.5, -0.14);
      if (this.v >= 92 && Math.random() < 0.06) this.chips(cx + r + 42, cy + 16, 1, 0.5, 0.52);
    }
  }
}
define('impact-dial', ImpactDial);`,
  },

  // 18 VOICE — ボソボソ, ペラペラ, ワーーッ!
  {
    id: 'voice', tag: 'impact-voice', name: 'Pulse Voice', cat: 'Core Manga',
    word: 'ボソ → ペラ → ワーッ!', says: 'Live voice marks with vector mic icon',
    sub: 'Toggle to turn solid black ink & emit pulsing comic rings cycling mumble (ボソ), talk (ペラ), and shout (ワーーッ!).',
    demoHtml: '<impact-voice></impact-voice>',
    code: String.raw`
class ImpactVoice extends CanvasStage {
  static css = ':host{width:210px;height:176px}button{position:relative;z-index:2;display:grid;place-items:center;margin:24px auto 0;width:96px;height:96px;border-radius:50%;color:#0b0b0b}.cp{display:block;margin-top:18px;text-align:center;font-weight:800;font-size:13px}';
  bleed = [120, 110, 120, 90];
  html() { return '<button type="button" id="b" aria-pressed="false" aria-label="Voice toggle"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5M8 22h8"/></svg></button><span class="cp t" id="cp">Tap to talk</span>'; }
  setup() {
    this._manualFx = true; this.on = false; this.ph = 0; this.wt = 0; this.mode = 0;
    this.$('#b').onclick = (e) => {
      ensureAudio(); this.on = !this.on; this.wt = 0;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      e.currentTarget.style.color = this.on ? '#FFD900' : '#0b0b0b';
      this.$('#cp').textContent = this.on ? 'Tap to stop' : 'Tap to talk';
      sfx(this.on ? 'pop' : 'drop', 0.65, this.on ? 1.1 : 0.88);
      this.emit(this.on ? 'start' : 'stop'); wake(this);
    };
  }
  step(dt) {
    if (!this.on) return false; this.ph += dt * 4.2; this.wt += dt;
    if (this.wt > 0.55) {
      this.wt = 0; this.mode = (this.mode + 1) % 3;
      this.mark('word', { g: [['bo', 'so'], ['pe', 'ra'], ['wa', 'bar', 'tu', 'e']][this.mode], x: 105 + rnd(-34, 34), y: -6, h: [36, 48, 62][this.mode] * ZImpact.scale, vx: rnd(-20, 20), life: 0.68 });
      if (this.mode === 2) sfx('don', 0.45, 1.2);
    } return true;
  }
  paint(g) {
    const cx = 105, cy = 72, pulse = this.on ? 1 + 0.08 * Math.sin(this.ph * 2) : 1;
    if (this.on) {
      g.save();
      dots(g, cx - 102, cy - 84, cx + 102, cy + 62, (x, y) => {
        const d = Math.hypot(x - cx, (y - cy) * 1.15);
        return d > 48 && d < 104 ? (1 - (d - 48) / 56) * (0.62 + 0.25 * Math.sin(this.ph * 3 - d * 0.08)) : 0;
      }, 6.2, 3.1);
      g.restore();
    }
    const r = 48 * pulse, p = slab(cx - r, cy - r, r * 2, r * 2, r);
    box(g, p, 4.6, LINE, this.on ? INK : PAPER);
    if (!this.on) { g.save(); g.clip(p); dots(g, cx - r, cy - 6, cx + r, cy + r, (x, y) => 0.42 * ((y - cy + 6) / r)); g.restore(); }
    edge(g, p, 3.2); this.loose(); this.marks('word');
  }
}
define('impact-voice', ImpactVoice);`,
  },

  // 19 CHAT — ビュン
  {
    id: 'chat', tag: 'impact-chat', name: 'Slam Chat', cat: 'Core Manga',
    word: 'ビュン', says: 'Throws message upward; reply stamps word by word',
    sub: 'Hit Enter or Send to hurl your bubble upward with ビュン; canned agent reply stamps back word by word knocking ト off.',
    demoHtml: '<impact-chat></impact-chat>',
    code: String.raw`
class ImpactChat extends CanvasStage {
  static css = ':host{width:310px;display:block}.box{position:relative;z-index:2;border:3px solid #0b0b0b;border-radius:16px;background:#fff;box-shadow:5px 5px 0 #FFD900;overflow:hidden}.msgs{height:132px;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:7px}.b{max-width:85%;padding:7px 11px;border:2.4px solid #0b0b0b;border-radius:12px;font-size:12.5px;font-weight:700;animation:pop .24s cubic-bezier(.2,1.5,.3,1)}.it{align-self:flex-start;background:#FEF9F5}.me{align-self:flex-end;background:#FFD900}@keyframes pop{from{transform:translateY(14px) scale(.86);opacity:0}}.bar{display:flex;border-top:2.5px solid #0b0b0b}.bar input{flex:1;padding:9px 11px;font-size:13px;font-weight:700}.bar button{padding:0 14px;border-left:2.5px solid #0b0b0b;background:#0b0b0b;color:#fff;font-size:12px;font-weight:900}';
  bleed = [80, 90, 80, 60];
  html() { return '<div class="box"><div class="msgs" id="m"><div class="b it">Morning. What are we building?</div></div><form class="bar" id="f"><input id="i" placeholder="Say something..." autocomplete="off"><button type="submit">Send</button></form></div>'; }
  setup() {
    this._manualFx = true;
    this.linesList = ['Done. Also tightened every stroke.', 'On it — zero bloat, all impact.', 'Crisp. Feel the recoil on that?', 'Good idea. Shipped in 12ms.'];
    this.idx = 0;
    this.$('#f').onsubmit = (e) => {
      e.preventDefault(); ensureAudio();
      const inp = this.$('#i'), v = inp.value.trim(); if (!v) return; inp.value = '';
      this.add(v, 'me'); sfx('swish', 0.72, 1.15);
      this.mark('word', { g: ['bi', ['yu', 0.72], 'n'], x: this.W - 56, y: -6, h: 44 * ZImpact.scale, life: 0.5 });
      const reply = this.linesList[this.idx++ % this.linesList.length];
      setTimeout(() => {
        const el = this.add('', 'it'), words = reply.split(' '); let w = 0;
        const iv = setInterval(() => {
          el.textContent += (w ? ' ' : '') + words[w++]; this.$('#m').scrollTop = 9999;
          sfx('key', 0.3, 1 + w * 0.04); this.toss('to', 40 + w * 14, 10, 20, rnd(-30, 30), -120, rnd(-3, 3), { life: 0.38, pop: true });
          if (w >= words.length) { clearInterval(iv); this.emit('said', { text: reply }); }
        }, 120);
      }, 420); this.emit('send', { value: v }); wake(this);
    };
  }
  add(txt, who) { const d = document.createElement('div'); d.className = 'b ' + who; d.textContent = txt; const m = this.$('#m'); m.appendChild(d); m.scrollTop = 9999; return d; }
  paint() { this.loose(); this.marks('word'); }
}
define('impact-chat', ImpactChat);`,
  },

  // 20 DELETE — シーン, バキッ! (REAL jagged zigzag lightning-crack shards + mountain/sun thumb!)
  {
    id: 'delete', tag: 'impact-delete', name: 'Crack Delete', cat: 'Core Manga',
    word: 'シーン → バキッ!', says: 'Drains quiet, cracks into 8 jagged shards & rewinds',
    sub: 'First tap dims quiet with thin シーーン. Confirm shatters along jagged lightning cracks into 8 tumbling shards; Undo rewinds.',
    demoHtml: '<impact-delete name="Summer photos" detail="248 files"></impact-delete>',
    code: String.raw`
class ImpactDelete extends CanvasStage {
  static css = ':host{width:320px;height:90px}p{position:absolute;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:168px;font-weight:900;font-size:14.5px;z-index:2;pointer-events:none}p.b{font-size:12px;font-weight:600;color:#635d53}:host([data-ask]) p{max-width:110px}button{position:absolute;z-index:3;top:25px;width:62px;height:40px;border-radius:12px;border:2.8px solid #0b0b0b;font-size:11.5px;font-weight:900;background:#fff;box-shadow:3px 3px 0 #0b0b0b}button[hidden]{display:none}.del,.keep,.undo{right:12px}.yes{right:80px;background:#0b0b0b;color:#fff}.keep{background:#FFD900}';
  bleed = [160, 175, 160, 190];
  html() { return '<p class="a" style="left:66px;top:24px">' + this.safe('name','Summer photos') + '</p><p class="b" style="left:66px;top:46px">' + this.safe('detail','248 files') + '</p><button type="button" class="del">Delete</button><button type="button" class="yes" hidden>Delete</button><button type="button" class="keep" hidden>Keep</button><button type="button" class="undo" hidden>Undo</button>'; }
  setup() {
    this._manualFx = true;
    this.mode = 'rest'; this.q = 0; this.pt = -1; this.back = 0; this.bits = [];
    this.off = this.spring(4.6, 700, 32); this.dip = this.spring(0, 620, 17);
    this.$('.del').onclick = () => this._ask(); this.$('.keep').onclick = () => this._keep();
    this.$('.yes').onclick = () => this._break(); this.$('.undo').onclick = () => this._undo();
  }
  _show(mode) {
    this.mode = mode;
    this.toggleAttribute('data-ask', mode === 'ask');
    this.$('.del').hidden = mode !== 'rest'; this.$('.yes').hidden = mode !== 'ask';
    this.$('.keep').hidden = mode !== 'ask'; this.$('.undo').hidden = mode !== 'gone';
    this.$('.a').hidden = mode === 'gone'; this.$('.b').hidden = mode === 'gone';
  }
  _ask() { ensureAudio(); this._show('ask'); this.off.to = 0; this.q = 0; sfx('key', 0.35, 0.72); wake(this); }
  _keep() {
    ensureAudio(); this._show('rest'); this.off.to = 4.6; sfx('poko', 0.45, 0.85);
    this.puff(this.W / 2 + 40, -14, 46, -10, 22);
    this.mark('word', { g: ['ho', ['tu', 0.78]], x: this.W / 2, y: -6, h: 48 * ZImpact.scale, life: 0.62 });
    this.emit('keep'); wake(this);
  }
  _thumb(sg, dimmed) {
    const ic = slab(16, 23, 38, 44, 9); sg.fillStyle = dimmed ? '#e5dfd5' : ZImpact.accent; sg.fill(ic);
    sg.save(); sg.clip(ic);
    sg.fillStyle = INK; sg.beginPath(); sg.moveTo(14, 67); sg.lineTo(29, 44); sg.lineTo(39, 55); sg.lineTo(48, 42); sg.lineTo(56, 67); sg.closePath(); sg.fill();
    sg.beginPath(); sg.arc(43, 34, 4.5, 0, TAU); sg.fillStyle = PAPER; sg.fill(); sg.restore();
    edge(sg, ic, 2.8);
  }
  _cut() {
    const W = this.W, H = 90, d = this.dpr;
    const src = document.createElement('canvas'); src.width = W * d; src.height = H * d;
    const sg = src.getContext('2d'); sg.setTransform(d, 0, 0, d, 0, 0);
    const p = slab(0, 0, W, H, 18); sg.fillStyle = PAPER; sg.fill(p);
    sg.save(); sg.clip(p); dots(sg, 0, 44, W, H, (x, y) => 0.42 * ((y - 44) / 46)); sg.restore();
    this._thumb(sg, false); edge(sg, p, 3.2);
    sg.fillStyle = INK; sg.font = '900 15px ' + FONT; sg.fillText(this.attr('name','Summer photos'), 66, 39);
    // Jagged zigzag columns (real cracked-glass manga polygons!)
    const ys = [0, 0.25, 0.5, 0.75, 1];
    const cols = [0, 0.23, 0.48, 0.73, 1].map((t, i) => ys.map((y, j) => [i && i < 4 ? W * t + (j % 2 ? 14 : -14) + rnd(-6, 6) : W * t, y * H]));
    this.bits = [];
    for (let i = 0; i < 4; i++) for (let r = 0; r < 2; r++) {
      const s = r * 2, e = s + 2;
      const pts = [...cols[i].slice(s, e + 1), ...cols[i + 1].slice(s, e + 1).reverse()];
      const x0 = Math.min(...pts.map((q) => q[0])) - 3, y0 = Math.min(...pts.map((q) => q[1])) - 3;
      const bw = Math.max(...pts.map((q) => q[0])) - x0 + 6, bh = Math.max(...pts.map((q) => q[1])) - y0 + 6;
      const c = document.createElement('canvas'); c.width = Math.ceil(bw * d); c.height = Math.ceil(bh * d);
      const cg = c.getContext('2d'); cg.setTransform(d, 0, 0, d, -x0 * d, -y0 * d);
      const cp = new Path2D(); pts.forEach(([px, py], k) => k ? cp.lineTo(px, py) : cp.moveTo(px, py)); cp.closePath();
      cg.save(); cg.clip(cp); cg.drawImage(src, 0, 0, W, H); cg.restore();
      cg.strokeStyle = ZImpact.accent; cg.lineWidth = 4.5; cg.stroke(cp);
      cg.strokeStyle = INK; cg.lineWidth = 2.8; cg.stroke(cp);
      const cx = x0 + bw / 2, cy = y0 + bh / 2, u = (cx - W / 2) / (W / 2);
      this.bits.push({ c, bw, bh, cx, cy, vx: u * 290 + rnd(-40, 40), vy: (r ? -140 : -340) - rnd(0, 90), vr: u * 3.1 + rnd(-1.3, 1.3) });
    }
  }
  _break() {
    ensureAudio(); this._cut(); this._show('gone'); this.pt = 0; this.back = 0;
    sfx('snap', 1); sfx('boom', 0.85, 1.1);
    this.burst(this.W / 2, 42, 0.36); this.chips(this.W / 2, 45, 8, 1.0, 0.82);
    this.mark('word', { g: ['ba', 'ki', ['tu', 0.8], 'e'], x: this.W / 2, y: 8, h: 72 * ZImpact.scale, life: 0.72 });
    this.emit('delete'); wake(this);
  }
  _undo() { ensureAudio(); this._show('rest'); this.back = 1; this.off.to = 4.6; sfx('drop', 0.4, 0.72); this.emit('undo'); wake(this); }
  step(dt) {
    if (this.mode === 'ask') this.q = Math.min(1, this.q + dt / 0.72);
    if (this.pt >= 0 && !this.back && this.pt < 0.95) this.pt += dt;
    if (this.back > 0) {
      this.back = Math.max(0, this.back - dt / 0.42); this.pt = 0.95 * (this.back ** 1.35);
      if (!this.back) { this.pt = -1; this.bits = []; this.dip.v += 120; sfx('switch', 0.6, 0.98); }
    } return this.mode === 'ask' && this.q < 1 || this.pt >= 0 && this.pt < 0.95 || this.back > 0;
  }
  paint(g) {
    const W = this.W;
    if (this.pt < 0) {
      g.save(); g.translate(0, this.dip.x);
      const p = slab(0, 0, W, 90, 18); box(g, p, this.off.x, LINE, PAPER, this.mode === 'ask' ? '#cfc8bc' : ZImpact.accent);
      g.save(); g.clip(p); dots(g, 0, 44, W, 90, (x, y) => (this.mode === 'ask' ? 0.85 : 0.35) * ((y - 44) / 46)); g.restore();
      this._thumb(g, this.mode === 'ask'); edge(g, p); g.restore();
      if (this.mode === 'ask') hush(g, 48, W - 96, -18, 0.048, easeOut(this.q), 1);
    } else {
      for (const b of this.bits) {
        const t = this.pt, x = b.cx + b.vx * t, y = b.cy + b.vy * t + 960 * t * t;
        g.save(); g.globalAlpha = clamp(1 - t * 0.7); g.translate(x, y); g.rotate(b.vr * t);
        g.drawImage(b.c, -b.bw / 2, -b.bh / 2, b.bw, b.bh); g.restore();
      }
    } this.loose(); this.marks('word', 'puff');
  }
}
define('impact-delete', ImpactDelete);`,
  },

  // 21 DROP — ポトッ, ドサッ, ズシーン
  {
    id: 'drop', tag: 'impact-drop', name: 'Weight File Drop', cat: 'Core Manga',
    word: 'ポトッ / ドサッ / ズシーン', says: 'Heavier files sag the elastic tray harder',
    sub: 'Tap a scaled sample file or drop your own — 2 KB taps ポトッ, 4 MB thuds ドサッ, 2 GB slams ズシーン with folded paper sheets.',
    demoHtml: '<div style="display:flex;flex-direction:column;gap:10px;align-items:center"><impact-drop></impact-drop><div style="display:flex;gap:10px;align-items:flex-end;position:relative;z-index:3">' +
      [['note.txt', 2e3, '2 KB', 28], ['beach.jpg', 4e6, '4 MB', 38], ['film.mov', 2e9, '2 GB', 50]].map(([n, sz, lb, hh]) => {
        const w = Math.round(hh * 0.78), c = Math.round(hh * 0.28);
        return '<button type="button" onclick="this.parentElement.previousElementSibling.take({name:\'' + n + '\',size:' + sz + '})" style="background:none;border:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;font:800 10.5px/1.2 sans-serif"><svg width="' + (w + 4) + '" height="' + (hh + 4) + '" viewBox="0 0 ' + (w + 4) + ' ' + (hh + 4) + '" fill="#fff" stroke="#0b0b0b" stroke-width="2.4" stroke-linejoin="round"><path d="M0 0H' + (w - c) + 'L' + w + ' ' + c + 'V' + hh + 'H0Z" transform="translate(3 3)" fill="#FFD900" stroke="#FFD900"/><path d="M0 0H' + (w - c) + 'L' + w + ' ' + c + 'V' + hh + 'H0Z"/><path d="M' + (w - c) + ' 0V' + c + 'H' + w + '" fill="none"/></svg><span>' + n + '</span><small style="color:#635d53;font-weight:600">' + lb + '</small></button>';
      }).join('') + '</div></div>',
    code: String.raw`
class ImpactDrop extends CanvasStage {
  static css = ':host{width:310px;height:126px}.pick{position:absolute;inset:0;z-index:2;opacity:0;cursor:pointer}.cap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:13.5px;font-weight:900;pointer-events:none;z-index:1}';
  bleed = [180, 190, 180, 110];
  html() { return '<input class="pick" type="file" multiple aria-label="Drop a file"><div class="cap" id="cp"><span>Drop or click a file</span><small style="color:#635d53;font-weight:600">Reads name &amp; size only</small></div>'; }
  setup() {
    this._manualFx = true; this.list = []; this.rope = new Rope(0, 310, 42, 2600, 17, 1500); this.dents = []; this.sink = this.spring(0, 300, 13);
    this.$('.pick').onchange = (e) => { ensureAudio(); [...e.target.files].forEach((f) => this.take(f)); e.target.value = ''; };
    this.addEventListener('dragover', (e) => e.preventDefault());
    this.addEventListener('drop', (e) => { e.preventDefault(); ensureAudio(); [...(e.dataTransfer?.files || [])].forEach((f) => this.take(f)); });
  }
  sized() { this.rope.span(0, this.W); }
  take(file) {
    ensureAudio(); const sz = file.size || 2000, p = clamp((Math.log10(Math.max(1, sz)) - 3) / 6.3);
    const big = p > 0.84, mid = p > 0.32, ext = ((file.name || 'FILE').match(/\.(\w{1,4})$/)?.[1] || 'FILE').toUpperCase();
    this.list.push({ name: file.name || 'file', p, ext, sq: this.spring(0.55, 480, 14), h: lerp(38, 66, p) });
    if (this.list.length > 3) this.list.shift();
    this.$('#cp').style.opacity = '0';
    const d = new Spring(0, lerp(620, 300, p), lerp(21, 13, p)); d.to = 28 * (0.14 + 0.86 * p * p); d.v = 240 + 260 * p;
    this.dents.push({ x: this.W / 2, d, t: lerp(0.18, 0.52, p), w: lerp(34, 72, p) });
    this.rope.kick(this.W / 2, lerp(180, 920, p * p), lerp(26, 60, p)); this.sink.v += lerp(25, 420, p * p);
    if (big) {
      sfx('boom', 1, 0.82); sfx('thud', 1, 0.75); this.burst(this.W / 2, 54, 0.44); this.chips(this.W / 2, 16, 8, 1.05, 0.85);
      this.puff(-8, 108, -68, -18, 42); this.puff(this.W + 8, 108, 68, -18, 42);
      this.mark('word', { g: ['zu', 'shi', 'bar', 'n'], x: this.W / 2, y: -12, h: 72 * ZImpact.scale, life: 0.82 });
    } else if (mid) {
      sfx('thud', 0.8, 1.05); this.chips(this.W / 2, 20, 4, 0.7, 0.72); this.puff(-4, 108, -50, -16, 28); this.puff(this.W + 4, 108, 50, -16, 28);
      this.mark('word', { g: ['do', 'sa', ['tu', 0.82]], x: this.W / 2, y: -10, h: 56 * ZImpact.scale, life: 0.7 });
    } else {
      sfx('poko', 0.4, 1.35); this.mark('word', { g: ['po', 'to', ['tu', 0.8]], x: this.W / 2, y: -6, h: 42 * ZImpact.scale, life: 0.6 });
    } this.emit('add', { name: file.name, size: sz }); wake(this);
  }
  _top(x) { let y = this.rope.at(x); for (const { x: q, d, w } of this.dents) y += d.x * Math.exp(-(((x - q) / w) ** 2)); return y; }
  step(dt) {
    for (const d of this.dents) { d.t -= dt; if (d.t < 0) d.d.to = 0; d.d.step(dt); }
    this.dents = this.dents.filter((d) => d.t > 0 || !d.d.still);
    for (const f of this.list) { f.sq.to = 1; f.sq.step(dt); }
    return this.rope.step(dt) || this.dents.length > 0 || this.list.some((f) => !f.sq.still);
  }
  _sheet(g, f, cx, by) {
    const h = f.h, w = h * 0.78, c = h * 0.28, sy = f.sq.x, sx = 1 + (1 - sy) * 0.5;
    g.save(); g.translate(cx, by); g.scale(sx, sy);
    const poly = new Path2D(); poly.moveTo(-w/2, 0); poly.lineTo(-w/2, -h); poly.lineTo(w/2 - c, -h); poly.lineTo(w/2, -h + c); poly.lineTo(w/2, 0); poly.closePath();
    box(g, poly, 3.6, 2.8); edge(g, poly, 2.8);
    g.beginPath(); g.moveTo(w/2 - c, -h); g.lineTo(w/2 - c, -h + c); g.lineTo(w/2, -h + c); g.stroke();
    g.fillStyle = INK; g.font = '900 ' + Math.max(9, Math.round(h * 0.22)) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(f.ext, 0, -h * 0.38); g.restore();
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 126, 22, (x) => this._top(x), (x) => this._top(x) * 0.48);
    g.save(); g.translate(0, this.sink.x);
    this.marks('puff'); if (this.boom) { g.strokeStyle = PAPER; g.lineWidth = 12; g.stroke(p); }
    box(g, p, 4.6); g.save(); g.clip(p); dots(g, 0, 0, W, 130, (x, y) => 0.46 * (y / 126)); g.restore();
    g.save(); g.setLineDash([8, 8]); g.strokeStyle = 'rgba(11,11,11,.28)'; g.lineWidth = 2.4; g.stroke(slab(10, 10, W - 20, 106, 14, (x) => this._top(x) * 0.65)); g.restore();
    edge(g, p);
    this.list.forEach((f, i) => {
      const cx = this.list.length === 1 ? 74 : lerp(58, W - 58, i / (this.list.length - 1));
      const baseY = 86 + this._top(cx) * 0.45;
      this._sheet(g, f, cx, baseY);
      g.fillStyle = INK; g.font = '800 10.5px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'top';
      g.fillText(f.name.slice(0, 13), cx, baseY + 4);
      g.fillStyle = SOFT; g.font = '600 9.5px ' + FONT;
      g.fillText(f.p > 0.84 ? '2 GB' : f.p > 0.32 ? '4 MB' : '2 KB', cx, baseY + 16);
    }); g.restore(); this.loose(); this.marks('word');
  }
}
define('impact-drop', ImpactDrop);`,
  },

  // 22 TIMER — ゴゴゴゴ, ジリリリリ!
  {
    id: 'timer', tag: 'impact-timer', name: 'Alarm Timer', cat: 'Core Manga',
    word: 'ゴゴゴゴ → ジリリリ!', says: 'Brush digits tick; dread ゴ rises then rings!',
    sub: 'Slanted chisel-ink countdown with Start, +10 sec, and Reset. Ominous ゴゴゴ dread rises behind the card while running.',
    demoHtml: '<impact-timer seconds="10"></impact-timer>',
    code: String.raw`
class ImpactTimer extends CanvasStage {
  static css = ':host{width:258px;height:132px}.btns{position:absolute;left:14px;right:14px;bottom:14px;z-index:2;display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px}button{height:36px;border:2.6px solid #0b0b0b;border-radius:99px;background:#fff;box-shadow:2.5px 2.5px 0 #FFD900;font-size:12px;font-weight:900}button.on{background:#0b0b0b;color:#fff;box-shadow:2.5px 2.5px 0 #FFD900}';
  bleed = [120, 140, 120, 90];
  html() { return '<div class="btns"><button id="go" type="button">Start</button><button id="add" type="button">+10 sec</button><button id="rst" type="button">Reset</button></div>'; }
  setup() {
    this._manualFx = true;
    this.init = +this.attr('seconds', 10); this.left = this.init; this.run = false; this.acc = 0; this.gt = 0; this.pop = this.spring(1, 520, 15);
    this.$('#go').onclick = () => {
      ensureAudio(); if (this.left <= 0) this.left = this.init;
      this.run = !this.run; this.$('#go').textContent = this.run ? 'Pause' : 'Start'; this.$('#go').classList.toggle('on', this.run);
      sfx('switch', 0.6, this.run ? 1.1 : 0.86); wake(this);
    };
    this.$('#add').onclick = () => { ensureAudio(); this.left = Math.min(99, this.left + 10); this.pop.x = 1.18; sfx('poko', 0.6, 1.15); wake(this); };
    this.$('#rst').onclick = () => { ensureAudio(); this.run = false; this.left = this.init; this.$('#go').textContent = 'Start'; this.$('#go').classList.remove('on'); sfx('drop', 0.5, 1.0); wake(this); };
  }
  step(dt) {
    if (!this.run) return false; this.acc += dt; this.gt += dt;
    if (this.gt > 0.58) { this.gt = 0; }
    if (this.acc >= 1) {
      this.acc -= 1; this.left--; this.pop.x = 1.16;
      if (this.left > 0) sfx('tick', 0.65, this.left <= 3 ? 1.25 : 0.92);
      else {
        this.run = false; this.$('#go').textContent = 'Start'; this.$('#go').classList.remove('on');
        sfx('ring', 0.95); this.burst(this.W / 2, 48, 0.42);
        this.mark('word', { g: ['ji', 'ri', 'ri', 'ri', 'e'], x: this.W / 2, y: -12, h: 52 * ZImpact.scale, life: 0.9 }); this.emit('done');
      }
    } return this.run;
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 132, 22);
    if (this.run) {
      const dread = [];
      for (let i = 0; i < 4; i++) {
        const bob = Math.sin(ZImpact.clock * 6 + i * 1.4) * 5;
        put(dread, 'go', 36 + i * 62, -30 + bob + (i % 2) * 8, lerp(44, 60, i / 3) * ZImpact.scale, { r: lerp(-0.08, 0.08, i / 3) });
      }
      letters(g, dread, 4.2, -0.14);
    }
    this.marks('word');
    box(g, p, 4.6); g.save(); g.clip(p); dots(g, 0, 82, W, 132, (x, y) => 0.36 * ((y - 82) / 50)); g.restore(); edge(g, p);
    const m = Math.floor(this.left / 60), s = this.left % 60, str = m + ':' + String(s).padStart(2, '0');
    const l = [], h = 64 * this.pop.x;
    put(l, str[0], 56, 46, h); g.fillStyle = INK; g.beginPath(); g.arc(96, 36, 5.4, 0, TAU); g.arc(92, 56, 5.4, 0, TAU); g.fill();
    put(l, str[2], 136, 46, h); put(l, str[3], 196, 46, h);
    letters(g, l, 2.8, -0.18); this.loose();
  }
}
define('impact-timer', ImpactTimer);`,
  },

  // 23 KEYPAD — ピポパ, ブブー!, ピンポーン! (4 crisp dots ALWAYS visible; burst above dots!)
  {
    id: 'keypad', tag: 'impact-keypad', name: 'PIN Keypad', cat: 'Core Manga',
    word: 'ピポパ → ピンポーン!', says: 'Code 1234 unlocks; wrong drops dots & buzzes ブブー!',
    sub: 'Circular halftone keypad with slanted chisel digits. Every tap jolts neighbor keys; wrong code drops bouncing dots.',
    demoHtml: '<div style="display:flex;flex-direction:column;align-items:center;gap:12px"><impact-keypad code="1234"></impact-keypad><span style="font:600 12px/1.2 sans-serif;color:#635d53">The code is <b style="color:#0b0b0b">1234</b>. <button type="button" onclick="const bs=this.closest(\'div\').querySelector(\'impact-keypad\').shadowRoot.querySelectorAll(\'.k\');[0,1,2,3].forEach((k,i)=>setTimeout(()=>bs[k].onpointerdown(),i*160))" style="background:none;border:0;border-bottom:2.4px solid #FFD900;padding:0 1px 1px;font:800 12px/1 sans-serif;color:#0b0b0b;cursor:pointer">Try 1234</button></span></div>',
    code: String.raw`
class ImpactKeypad extends CanvasStage {
  static css = ':host{width:204px;height:262px;display:inline-block}.k{position:absolute;width:48px;height:48px;border-radius:50%;z-index:2;touch-action:none}';
  bleed = [120, 125, 120, 90];
  html() {
    const place = [1,2,3,4,5,6,7,8,9,0,'back'];
    return place.map((n, i) => {
      const x = i < 9 ? 36 + (i % 3) * 66 : (i === 9 ? 102 : 168);
      const y = i < 9 ? 66 + Math.floor(i / 3) * 58 : 238;
      return '<button type="button" class="k" data-n="' + n + '" aria-label="' + (n === 'back' ? 'Delete' : n) + '" style="left:' + (x - 24) + 'px;top:' + (y - 24) + 'px"></button>';
    }).join('');
  }
  setup() {
    this._manualFx = true; const place = [1,2,3,4,5,6,7,8,9,0,'back'];
    this.pin = this.attr('code', '1234'); this.cur = ''; this.falls = [];
    this.slots = [0,1,2,3].map(() => ({ z: this.spring(0, 700, 19), y: this.spring(0, 420, 14) }));
    this.pads = place.map((n, i) => ({
      n, i, x: i < 9 ? 36 + (i % 3) * 66 : (i === 9 ? 102 : 168), y: i < 9 ? 66 + Math.floor(i / 3) * 58 : 238,
      ox: this.spring(0, 520, 15), oy: this.spring(0, 520, 15), off: this.spring(3.8, 1200, 42), z: this.spring(1, 620, 16),
    }));
    this.$$('.k').forEach((b, i) => {
      const p = this.pads[i]; b.onpointerdown = () => { ensureAudio(); p.off.to = 0.7; this.press(p); };
      for (const k of ['pointerup','pointerleave','pointercancel']) b.addEventListener(k, () => { p.off.to = 3.8; wake(this); });
    });
  }
  press(p) {
    const n = p.n, says = ['go','pi','po','pa','ka','ko','to','ta','do','ga'];
    if (n === 'back') {
      if (this.cur.length) {
        const idx = this.cur.length - 1;
        this.falls.push({ x: 102 + (idx - 1.5) * 28, y: 18, vx: rnd(-70, 70), vy: -140, t: 0 });
        this.slots[idx].z.to = 0; this.cur = this.cur.slice(0, -1);
      } p.z.v -= 4; sfx('pop', 0.38, 1.2); wake(this); return;
    }
    if (this.cur.length >= 4) return;
    const f = p.i / 9; this.cur += String(n);
    const sl = this.slots[this.cur.length - 1]; sl.z.to = 1; sl.z.v = 14; sl.y.v = 110 + f * 120;
    p.z.v -= 4.5 + f * 3; p.oy.v += 50 + f * 90;
    for (const q of this.pads) if (q !== p) {
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, v = (28 + f * 260) * ((66 / d) ** 1.25);
      q.ox.v += (dx / d) * v; q.oy.v += (dy / d) * v;
    }
    sfx('poko', 0.45, 1.6 - f * 0.72);
    this.mark('ticks', { x: p.x, y: p.y, r: 24, len: 10 + f * 8, life: 0.24 });
    this.mark('word', { g: [says[n]], x: p.x + (p.i % 3 === 0 ? -12 : 12), y: p.y - 22, h: (32 + f * 20) * ZImpact.scale, life: 0.38 });
    if (this.cur.length === 4) {
      const entered = this.cur;
      setTimeout(() => {
        if (entered === this.pin) {
          sfx('pinpon', 0.9); this.burst(102, -32, 0.32);
          this.mark('word', { g: ['pi', 'n', 'po', 'bar', 'n', 'e'], x: 102, y: -18, h: 44 * ZImpact.scale, life: 0.9 });
          this.emit('unlock', { code: entered });
        } else {
          sfx('buzz', 0.82); sfx('thud', 0.55, 0.9);
          for (let i = 0; i < 4; i++) { this.falls.push({ x: 102 + (i - 1.5) * 28, y: 18, vx: rnd(-85, 85), vy: -120 - rnd(0, 140), t: 0 }); this.slots[i].z.to = 0; }
          for (const q of this.pads) { q.ox.v += rnd(-260, 260); q.oy.v += rnd(-220, 220); }
          this.mark('word', { g: ['bu', 'bu', 'bar', 'e'], x: 102, y: -18, h: 46 * ZImpact.scale, life: 0.82 });
          this.emit('error');
        } this.cur = ''; wake(this);
      }, 240);
    } wake(this);
  }
  step(dt) {
    for (const f of this.falls) { f.t += dt; f.vy += 1200 * dt; f.x += f.vx * dt; f.y += f.vy * dt; }
    this.falls = this.falls.filter((f) => f.t < 0.72); return this.falls.length > 0;
  }
  paint(g) {
    const l = [];
    for (const p of this.pads) {
      const cx = p.x + p.ox.x, cy = p.y + p.oy.x, r = 22.5 * p.z.x, kp = slab(cx - r, cy - r, r * 2, r * 2, r);
      if (p.n === 'back') {
        g.strokeStyle = INK; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(cx + 10, cy); g.lineTo(cx - 10, cy); g.lineTo(cx - 3, cy - 7); g.moveTo(cx - 10, cy); g.lineTo(cx - 3, cy + 7); g.stroke();
      } else {
        box(g, kp, p.off.x, 2.8);
        g.save(); g.clip(kp); dots(g, cx - r, cy - r, cx + r, cy + r, (x, y) => clamp(((y - cy) * 0.9 + (x - cx) * 0.3) / r - 0.14)); g.restore();
        edge(g, kp, 2.8);
        put(l, String(p.n), cx, cy + 1, 24 * p.z.x);
      }
    }
    if (l.length) letters(g, l, 0, -0.18);
    // Keep the 4 crisp PIN indicator dots on top of everything
    for (let i = 0; i < 4; i++) {
      const cx = 102 + (i - 1.5) * 28, cy = 18 + this.slots[i].y.x, z = clamp(this.slots[i].z.x);
      g.beginPath(); g.arc(cx, cy, 8.5, 0, TAU); g.fillStyle = PAPER; g.fill();
      g.lineWidth = 2.8; g.strokeStyle = INK; g.stroke();
      if (z > 0.05) { g.beginPath(); g.arc(cx, cy, 8.5 * z, 0, TAU); g.fillStyle = INK; g.fill(); }
    }
    for (const f of this.falls) { g.beginPath(); g.arc(f.x, f.y, 7.5 * (1 - f.t * 0.6), 0, TAU); g.fillStyle = INK; g.fill(); }
    this.marks('ticks', 'word'); this.loose();
  }
}
define('impact-keypad', ImpactKeypad);`,
  },

  // 24 BELL — リン (iconic white comic bell + yellow clapper peek + side arcs + organic diagonal リン tumble!)
  {
    id: 'bell', tag: 'impact-bell', name: 'Heap Bell', cat: 'Core Manga',
    word: 'リン × heap', says: 'Unread dings pile リ・ン diagonally over the bell',
    sub: 'Tap +2 Dings to scatter swaying リ・ン strokes above the comic bell tile. Tap the bell to fling the entire heap flying!',
    demoHtml: '<div style="display:flex;flex-direction:column;align-items:center;gap:14px"><impact-bell count="3"></impact-bell><div style="display:flex;gap:16px"><button type="button" onclick="this.parentElement.previousElementSibling.ring(1)" style="background:none;border:0;border-bottom:2.8px solid #FFD900;padding:2px 2px 3px;font:800 12.5px/1.1 sans-serif;color:#0b0b0b;cursor:pointer">One message</button><button type="button" onclick="this.parentElement.previousElementSibling.ring(10)" style="background:none;border:0;border-bottom:2.8px solid #FFD900;padding:2px 2px 3px;font:800 12.5px/1.1 sans-serif;color:#0b0b0b;cursor:pointer">Ten messages</button></div></div>',
    code: String.raw`
class ImpactBell extends CanvasStage {
  static css = ':host{width:118px;height:106px}button{position:absolute;inset:0;width:100%;height:100%;border-radius:26px;z-index:2}';
  bleed = [180, 220, 180, 110];
  html() { return '<button type="button" id="b" aria-label="Notifications"></button>'; }
  setup() {
    this._manualFx = true;
    this.BELL = new Path2D('M-26 14 C-19 8 -18 1 -18 -9 C-18 -22 -11 -29 0 -29 C11 -29 18 -22 18 -9 C18 1 19 8 26 14Z');
    this.n = 0; this.L = []; this.a = this.spring(0, 210, 4.2); this.lean = this.spring(0, 72, 4.8);
    this.rope = new Rope(0, 118, 26, 2600, 17, 1300); this.side = 1;
    const init = clamp(+this.attr('count', 3), 0, 8);
    for (let i = 0; i < init; i++) this._push(true);
    this.$('#b').onclick = () => { ensureAudio(); this.clear(); };
  }
  sized() { this.rope.span(0, this.W); }
  ring(count = 1) {
    ensureAudio(); this.side = -this.side; this.a.v += this.side * 9; this.lean.v += this.side * 42;
    sfx('rin', 0.72, 0.94 + Math.random() * 0.16);
    for (let i = 0; i < count; i++) this._push(false);
    this.mark('arcs', { x: 59, y: 54, rx: 40, ry: 34 }); wake(this);
  }
  _push(quiet) {
    this.n++; if (this.L.length >= 16) return;
    const k = Math.floor(this.L.length / 2);
    const col = k % 2, rowIdx = Math.floor(k / 2);
    const xBase = 59 + (col ? 26 : -26) + rnd(-4, 4);
    const yBase = -14 - rowIdx * 28 + rnd(-2, 2);
    this.L.push({ g: 'ri', x: xBase - 11, y: yBase, r: rnd(-0.14, 0.14), h: 30, row: rowIdx });
    this.L.push({ g: 'n', x: xBase + 11, y: yBase + rnd(-2, 2), r: rnd(-0.14, 0.14), h: 28, row: rowIdx });
    if (!quiet) this.rope.kick(59, 320, 32);
  }
  clear() {
    const was = this.n; this.n = 0;
    for (const l of this.L) this.toss(l.g, l.x, l.y + 18, l.h, (l.x - 59) * 6 + rnd(-110, 110), -360 - rnd(0, 220), rnd(-6, 6), { life: 0.85 });
    this.L = []; this.a.v += this.side * 10; this.rope.kick(59, -420, 44);
    if (was) { sfx('whoosh', 0.7, 1.05); this.puff(22, -6, -90, -28, 30); this.puff(96, -6, 90, -28, 30); }
    else sfx('switch', 0.35, 1.2);
    this.emit('open', { count: was }); wake(this);
  }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 106, 26, (x) => this.rope.at(x)); box(g, p, 4.8);
    g.save(); g.clip(p); dots(g, 0, 0, W, 106, (x, y) => clamp(((y - 52) * 0.9 + (x - 52) * 0.4) / 56)); g.restore(); edge(g, p);
    g.save(); g.translate(W / 2, 52); g.rotate(this.a.x * 0.08);
    g.beginPath(); g.arc(0, 18.5, 6.2, 0, TAU); g.fillStyle = INK; g.fill();
    g.fillStyle = PAPER; g.fill(this.BELL);
    g.save(); g.clip(this.BELL); dots(g, 2, -26, 26, 15, (x, y) => 0.46 * ((x + 2) / 26)); g.restore();
    g.strokeStyle = INK; g.lineWidth = 3.6; g.stroke(this.BELL); g.restore();
    if (this.n > 0) {
      g.fillStyle = INK; g.beginPath(); g.arc(W - 14, 14, 14, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.font = '900 12px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(this.n), W - 14, 14);
    }
    if (this.L.length) {
      const list = [];
      for (const l of this.L) put(list, l.g, l.x + this.lean.x * (0.08 + l.row * 0.08), l.y + this.rope.at(59) * 0.5, l.h, { r: l.r });
      letters(g, list, 3);
    } this.loose(); this.marks('arcs', 'puff');
  }
}
define('impact-bell', ImpactBell);`,
  },
];
