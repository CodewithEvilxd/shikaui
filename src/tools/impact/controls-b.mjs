// ShikaUI Z-Impact Vol. 04 — Original Controls by codewithevilxd.
// Built on the 100% original ShikaUI CanvasStage & Web Audio synth engine.
export const CONTROLS_B = [
  {
    id: 'tilt-card', tag: 'impact-tilt-card', name: 'Halftone Foil Card', cat: 'Meters & Gauges',
    word: 'ピカッ', says: 'Pointer-tracking comic foil shine',
    sub: 'Collectible manga card tilting toward the cursor with sweeping sheen.',
    demoHtml: '<impact-tilt-card></impact-tilt-card>',
    code: `
class ImpactTiltCard extends CanvasStage {
  static css = \`:host{width:230px;height:112px}.cd{position:relative;z-index:2;height:112px;padding:14px 16px;display:grid;align-content:center;gap:4px;cursor:pointer;transition:transform .16s ease-out}\`;
  bleed = [120, 100, 120, 100];
  html() { return '<div class="cd" id="cd"><strong style="font-size:18px">Z-IMPACT #01</strong><span style="font-size:13px;font-weight:700;color:#555">Hover to glint &middot; Click to stamp</span></div>'; }
  setup() {
    this.hx = 0.5; this.hy = 0.5; const cd = this.$('#cd');
    cd.addEventListener('pointermove', (e) => {
      const r = this.getBoundingClientRect();
      this.hx = (e.clientX - r.left) / r.width; this.hy = (e.clientY - r.top) / r.height;
      cd.style.transform = \`perspective(380px) rotateY(\${(this.hx-0.5)*16}deg) rotateX(\${(0.5-this.hy)*12}deg)\`;
      wake(this);
    });
    cd.addEventListener('pointerleave', () => { cd.style.transform = ''; wake(this); });
    cd.addEventListener('click', () => { wake(this); sfx('kira', 0.65, 1.15); this.star(this.hx * this.W, this.hy * 112, 22); this.star(this.W - 18, 4, 18); this.ticks(this.hx * this.W, this.hy * 112, 28, 6); this.chips(this.hx * this.W, 10, 5, 0.72); this.puff(-4, 96, -42, -12, 22); this.puff(this.W + 4, 96, 42, -12, 22); this.slamWord('ピカッ', this.W / 2, 4, 52, { hold: 0.4 }); this.emit('stamp', { x: +this.hx.toFixed(2) }); wake(this); });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 112, 18); comicBox(g, p, 4.8);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.globalAlpha = 0.28; g.fillRect(this.hx * W - 36, 0, 72, 112); g.globalAlpha = 1;
    halftone(g, 0, 0, W, 112, (x, y) => 0.45 * (y / 112) * Math.max(0.25, 1 - Math.abs(x / W - this.hx))); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-tilt-card', ImpactTiltCard);`,
  },
  {
    id: 'power-bar', tag: 'impact-power-bar', name: 'Tap Power Bar', cat: 'Meters & Gauges',
    word: 'ゴゴゴ', says: 'Tap rapidly to max out burst',
    sub: 'Mash the bar to charge power up to 100% with shaking impact burst.',
    demoHtml: '<impact-power-bar></impact-power-bar>',
    code: `
class ImpactPowerBar extends CanvasStage {
  static css = \`:host{width:280px;height:52px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:15px}\`;
  bleed = [180, 170, 180, 130];
  html() { return '<button type="button"><span class="zl-lbl" id="tx">Tap to Charge!</span></button>'; }
  setup() {
    this.v = 0.2; this.rope = new ElasticBand(this.W || 240, 24);
    this.$('button').addEventListener('click', () => {
      wake(this); this.v = Math.min(1, this.v + 0.16);
      this.rope.dent(this.W * this.v, 480, 32);
      sfx('don', 0.55, 0.85 + this.v * 0.55);
      this.toss('go', this.W * this.v, 6, 26 + this.v * 24, rnd(-45, 45), -210, rnd(-2.2, 2.2), { life: 0.48, pop: true });
      this.ticks(this.W * this.v, 6, 22, 5, 11);
      if (this.v >= 1) {
        sfx('boom', 0.85, 1); this.burst(this.W / 2, 26, 92);
        this.puff(-8, 44, -64, -20, 38); this.puff(this.W + 8, 44, 64, -20, 38);
        this.chips(this.W / 2, 8, 10, 0.98);
        this.slamWord('ドン!', this.W / 2, 6, 70, { bend: (x) => this.rope.at(x), hold: 0.5 });
        this.v = 0.15;
      }
      this.$('#tx').textContent = Math.round(this.v * 100) + '% POWER';
      this.emit('charge', { power: Math.round(this.v * 100) }); wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x)); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fillRect(0, 0, W * this.v, 52); halftone(g, 0, 0, W * this.v, 52, (x, y) => 0.65 * (y / 52)); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-power-bar', ImpactPowerBar);`,
  },
  {
    id: 'volume-bars', tag: 'impact-volume-bars', name: 'Impact Steps', cat: 'Meters & Gauges',
    word: 'ドーン', says: 'Click ascending sound bars',
    sub: 'Interactive 6-step speaker impact ramp with pitch-scaled clicks.',
    demoHtml: '<impact-volume-bars></impact-volume-bars>',
    code: `
class ImpactVolumeBars extends CanvasStage {
  static css = \`:host{width:210px;height:62px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(6,1fr);gap:8px;height:62px;align-items:end}.row button{height:100%}\`;
  bleed = [120, 120, 120, 100];
  html() { return '<div class="row">' + [1,2,3,4,5,6].map((n)=>'<button type="button" data-n="'+n+'" aria-label="Step '+n+'"></button>').join('') + '</div>'; }
  setup() {
    this.v = 4;
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); this.v = Number(b.dataset.n); sfx('tick', 0.7, 0.75 + this.v * 0.12);
      const bx = (this.v - 0.5) * (this.W / 6);
      this.ticks(bx, 18, 20, 5, 10); this.chips(bx, 16, 3 + (this.v === 6 ? 4 : 0), 0.65);
      if (this.v === 6) { this.puff(-4, 52, -44, -14, 24); this.puff(this.W + 4, 52, 44, -14, 24); this.slamWord('ドーン', this.W / 2, 4, 54, { hold: 0.42 }); }
      else { this.slamWord('ド', bx, 4, 38 + this.v * 3, { hold: 0.28 }); }
      this.emit('change', { level: this.v }); wake(this);
    }));
  }
  paint(g) {
    const W = this.W, bw = (W - 40) / 6;
    for (let i = 0; i < 6; i++) {
      const h = 16 + i * 8, y = 58 - h, p = slab(i * (bw + 8), y, bw, h, 7);
      comicBox(g, p, i < this.v ? 3.5 : 1.5);
      if (i < this.v) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, y, W, 58, (x, yy) => 0.48 * (yy / 58)); g.restore(); }
      comicEdge(g, p, 2.5);
    }
  }
}
define('impact-volume-bars', ImpactVolumeBars);`,
  },
  {
    id: 'alert', tag: 'impact-alert', name: 'Shock Alert Bar', cat: 'Feedback & Overlays',
    word: 'ガーン', says: 'Warning card with shake & puff exit',
    sub: 'Dismissible warning card vibrating on press and puffing away cleanly.',
    demoHtml: '<impact-alert>Heads up! Sound FX are live.</impact-alert>',
    code: `
class ImpactAlert extends CanvasStage {
  static css = \`:host{width:300px;height:60px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;height:60px;padding:0 14px;font-size:14.5px;font-weight:800}button{width:30px;height:30px;border-radius:50%;font-size:18px;font-weight:900}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="row" id="rw"><span>&#9888; <slot>Warning!</slot></span><button id="x" type="button" aria-label="Dismiss">&times;</button></div>'; }
  setup() {
    this.gone = false;
    this.$('#x').addEventListener('click', () => {
      wake(this); this.gone = true; this.$('#rw').style.opacity = '0.25';
      sfx('swish', 0.65, 1.15); this.puff(this.W - 24, 30, 48, -16, 40); this.puff(24, 30, -48, -16, 34);
      this.lines(this.W, 20, 1, 78); this.lines(this.W, 40, 1, 66); this.chips(this.W / 2, 24, 5, 0.7);
      this.slamWord('ガーン', this.W / 2, 4, 54, { hold: 0.42 });
      this.emit('dismiss');
      setTimeout(() => { this.gone = false; this.$('#rw').style.opacity = '1'; wake(this); }, 1400);
      wake(this);
    });
  }
  paint(g) {
    if (this.gone) {  return; }
    const p = slab(0, 0, this.W, 60, 16); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.globalAlpha = 0.25; g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, this.W, 60, (x, y) => 0.42 * (x / this.W)); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-alert', ImpactAlert);`,
  },
  {
    id: 'banner', tag: 'impact-banner', name: 'Impact Banner', cat: 'Feedback & Overlays',
    word: 'ジャーン!', says: 'Impact announcement strip with action',
    sub: 'Full-width comic announcement strip with yellow burst CTA button.',
    demoHtml: '<impact-banner></impact-banner>',
    code: `
class ImpactBanner extends CanvasStage {
  static css = \`:host{width:320px;height:56px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;height:56px;padding:0 12px 0 16px;font-weight:900;font-size:14.5px}.cta{padding:6px 12px;border:2.6px solid \${INK};border-radius:10px;background:\${PAPER};font-size:13px;font-weight:800}\`;
  bleed = [150, 130, 150, 120];
  html() { return '<div class="row"><span>NEW &middot; Vol. 04 Live!</span><button class="cta" id="b" type="button">Check it</button></div>'; }
  setup() {
    this.pop = this.spring(1, 500, 14);
    this.$('#b').addEventListener('click', () => { wake(this); this.pop.v += 2.4; sfx('jan', 0.65, 1.1); this.burst(this.W - 44, 28, 80); this.star(this.W - 24, -4, 20); this.puff(-6, 46, -48, -14, 26); this.puff(this.W + 6, 46, 48, -14, 26); this.chips(this.W / 2, 8, 6, 0.78); this.slamWord('ジャーン!', this.W / 2, 4, 56, { hold: 0.46 }); this.emit('action'); wake(this); });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 56, 16); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 0, W, 56, (x, y) => 0.4 * (y / 56)); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-banner', ImpactBanner);`,
  },
  {
    id: 'tooltip', tag: 'impact-tooltip', name: 'Speech Tooltip', cat: 'Feedback & Overlays',
    word: 'ポン!', says: 'Speech bubble pops on hover/tap',
    sub: 'Comic speech-bubble tooltip snapping out cleanly above the trigger.',
    demoHtml: '<impact-tooltip tip="POW! Crisp ink hint.">Hover me</impact-tooltip>',
    code: `
class ImpactTooltip extends CanvasStage {
  static css = \`:host{width:160px;height:50px}.tg{position:relative;z-index:2;width:100%;height:50px;display:grid;place-items:center;font-weight:800}.bb{position:absolute;left:50%;bottom:58px;transform:translateX(-50%) scale(.85);opacity:0;pointer-events:none;white-space:nowrap;padding:7px 12px;border:3px solid \${INK};border-radius:12px;background:\${PAPER};box-shadow:3px 3px 0 \${ZImpact.accent};font-size:13px;font-weight:800;transition:transform .16s cubic-bezier(.25,1.5,.4,1),opacity .14s;z-index:40}.bb.on{opacity:1;transform:translateX(-50%) scale(1)}\`;
  bleed = [160, 140, 160, 100];
  html() { return '<div class="bb" id="bb">' + esc(this.attr('tip', 'Impact tip!')) + '</div><button class="tg" id="tg" type="button"><slot>Hover me</slot></button>'; }
  setup() {
    const bb = this.$('#bb'), tg = this.$('#tg');
    const show = (v) => { bb.style.boxShadow = '3px 3px 0 ' + ZImpact.accent; bb.classList.toggle('on', v); if (v) { wake(this); sfx('pop', 0.4, 1.25); this.arcs(this.W / 2, 16, 48, 28); this.ticks(this.W / 2, 0, 32, 6, 12); this.puff(-4, 36, -38, -12, 18); this.puff(this.W + 4, 36, 38, -12, 18); this.slamWord('ポン!', this.W / 2, -6, 46, { hold: 0.34 }); wake(this); } };
    tg.addEventListener('pointerenter', () => show(true));
    tg.addEventListener('pointerleave', () => show(false));
    tg.addEventListener('click', () => { show(!bb.classList.contains('on')); this.emit('toggle'); });
  }
  paint(g) { const p = slab(0, 0, this.W, 50, 14); comicBox(g, p, 4); comicEdge(g, p); }
}
define('impact-tooltip', ImpactTooltip);`,
  },
  {
    id: 'popover', tag: 'impact-popover', name: 'Hinged Popover', cat: 'Feedback & Overlays',
    word: 'パカッ', says: 'Snaps open with outside-click close',
    sub: 'Interactive info popover card dismissed cleanly by Escape or outside tap.',
    demoHtml: '<impact-popover>Quick Spec</impact-popover>',
    code: `
class ImpactPopover extends CanvasStage {
  static css = \`:host{width:170px;height:50px}.tg{position:relative;z-index:2;width:100%;height:50px;display:grid;place-items:center;font-weight:800}.pp{position:absolute;left:0;top:58px;width:210px;padding:12px 14px;border:3px solid \${INK};border-radius:14px;background:\${PAPER};box-shadow:4px 4px 0 \${ZImpact.accent};font-size:13.5px;z-index:45}.pp[hidden]{display:none}\`;
  bleed = [150, 110, 180, 180];
  html() { return '<button class="tg" id="tg" type="button"><slot>Quick Spec</slot></button><div class="pp" id="pp" hidden><strong>Shadow DOM</strong><div style="color:#555;margin-top:4px;font-weight:600">Zero deps, halftone ink, Escape closes.</div></div>'; }
  setup() {
    const pp = this.$('#pp');
    this.$('#tg').addEventListener('click', () => {
      wake(this); pp.hidden = !pp.hidden; pp.style.boxShadow = '4px 4px 0 ' + ZImpact.accent;
      sfx('paka', 0.6, pp.hidden ? 0.9 : 1.15);
      this.ticks(this.W / 2, 4, 30, 6); this.puff(8, 42, -38, -12, 20);
      this.slamWord(pp.hidden ? 'パタン' : 'パカッ', this.W / 2, 4, 48, { hold: 0.36 });
      this.emit('toggle', { open: !pp.hidden }); wake(this);
    });
    this._off = (e) => { if (!e.composedPath().includes(this)) pp.hidden = true; };
    this._esc = (e) => { if (e.key === 'Escape') pp.hidden = true; };
  }
  _in() { document.addEventListener('pointerdown', this._off, true); document.addEventListener('keydown', this._esc); }
  _out() { document.removeEventListener('pointerdown', this._off, true); document.removeEventListener('keydown', this._esc); }
  paint(g) { const p = slab(0, 0, this.W, 50, 14); comicBox(g, p, 4); comicEdge(g, p); }
}
define('impact-popover', ImpactPopover);`,
  },
  {
    id: 'badge', tag: 'impact-badge', name: 'Cycle Stamp Badge', cat: 'Feedback & Overlays',
    word: 'バン!', says: 'Click to stamp NEW/LIVE/HOT/DONE',
    sub: 'Compact comic badge cycling states with bounce pop and crisp tick.',
    demoHtml: '<impact-badge></impact-badge>',
    code: `
class ImpactBadge extends CanvasStage {
  static css = \`:host{width:130px;height:40px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:13.5px;letter-spacing:.04em}\`;
  bleed = [100, 100, 100, 100];
  html() { return '<button type="button"><span id="tx">LIVE</span></button>'; }
  setup() {
    const list = ['LIVE','NEW','HOT','DONE']; let i = 0; this.pop = this.spring(1, 560, 13);
    this.$('button').addEventListener('click', () => {
      wake(this); i = (i + 1) % list.length; this.$('#tx').textContent = list[i]; this.pop.v += 3.2;
      sfx('pop', 0.6, 0.95 + i * 0.08); this.star(this.W - 8, 2, 16); this.ticks(this.W / 2, 20, 34, 6); this.chips(this.W / 2, 4, 4, 0.62); this.slamWord('バン!', this.W / 2, 2, 46, { hold: 0.34 });
      this.emit('change', { status: list[i] }); wake(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 20); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -20);
    const p = slab(0, 2, W, 36, 18); comicBox(g, p, 3.6); g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 2, W, 38, (x, y) => 0.45 * (y / 38)); g.restore(); comicEdge(g, p, 2.8); g.restore();
    
  }
}
define('impact-badge', ImpactBadge);`,
  },
  {
    id: 'spinner', tag: 'impact-spinner', name: 'Swirl Loader', cat: 'Feedback & Overlays',
    word: 'クルクル', says: 'Halftone ring spins faster on click',
    sub: 'Spinning ink loader arc toggling between calm idle and turbo spin.',
    demoHtml: '<impact-spinner></impact-spinner>',
    code: `
class ImpactSpinner extends CanvasStage {
  static css = \`:host{width:84px;height:84px}button{position:absolute;inset:0;z-index:2;border-radius:50%}\`;
  bleed = [100, 100, 100, 100];
  html() { return '<button type="button" aria-label="Toggle spin speed"></button>'; }
  setup() {
    this.a = 0; this.fast = false;
    this.$('button').addEventListener('click', () => { wake(this); this.fast = !this.fast; sfx('swish', 0.6, this.fast ? 1.3 : 0.9); this.ticks(42, 42, 34, 7); this.puff(-2, 58, -42, -12, 18); this.puff(86, 58, 42, -12, 18); this.toss('ku', 24, 12, 30, -80, -240, -4, { life: 0.52, pop: true }); this.toss('ru', 62, 12, 30, 80, -250, 4, { life: 0.55, pop: true }); this.emit('toggle', { turbo: this.fast }); wake(this); });
  }
  step(dt) { this.a += dt * (this.fast ? 11 : 4.2); return true; }
  paint(g) {
    const cx = 42, cy = 42, r = 28;
    const bg = slab(cx - r, cy - r, r * 2, r * 2, r); comicBox(g, bg, 3.6); comicEdge(g, bg);
    g.beginPath(); g.arc(cx, cy, 18, this.a, this.a + 4.1); g.strokeStyle = this.fast ? ZImpact.accent : INK; g.lineWidth = 6.5; g.lineCap = 'round'; g.stroke();
    if (this.fast) { g.beginPath(); g.arc(cx, cy, 18, this.a, this.a + 4.1); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); }
  }
}
define('impact-spinner', ImpactSpinner);`,
  },
  {
    id: 'skeleton', tag: 'impact-skeleton', name: 'Halftone Skeleton', cat: 'Feedback & Overlays',
    word: 'ゴゴゴ', says: 'Breathing halftone bars & reveal',
    sub: 'Animated halftone shimmer bars that pop open real content when clicked.',
    demoHtml: '<impact-skeleton></impact-skeleton>',
    code: `
class ImpactSkeleton extends CanvasStage {
  static css = \`:host{width:260px;height:78px}.bx{position:relative;z-index:2;padding:12px 14px;cursor:pointer;display:grid;gap:6px;height:78px;align-content:center}\`;
  bleed = [100, 100, 100, 100];
  html() { return '<div class="bx" id="bx"></div>'; }
  setup() {
    this.loaded = false; this.ph = 0;
    const bx = this.$('#bx');
    const draw = () => { bx.innerHTML = this.loaded ? '<strong>Ready to ship!</strong><span style="font-size:13px;color:#555;font-weight:700">Click to reset shimmer</span>' : ''; };
    bx.addEventListener('click', () => { wake(this); this.loaded = !this.loaded; sfx(this.loaded ? 'pop' : 'tick', 0.6, 1); draw(); if (this.loaded) { this.star(this.W - 16, 4, 18); this.chips(this.W / 2, 24, 6, 0.72); this.puff(-6, 60, -46, -14, 24); this.puff(this.W + 6, 60, 46, -14, 24); this.slamWord('ジャーン!', this.W / 2, 4, 52, { hold: 0.42 }); } this.emit('toggle', { loaded: this.loaded }); wake(this); });
    draw();
  }
  step(dt) { this.ph += dt * 3; return !this.loaded; }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 78, 16); comicBox(g, p, 4.2);
    if (!this.loaded) {
      const sh = (Math.sin(this.ph) * 0.5 + 0.5);
      for (const [y, w] of [[18, W * 0.52], [38, W * 0.84], [55, W * 0.66]]) {
        const b = slab(16, y, w, 11, 5.5); g.fillStyle = '#e8e4de'; g.fill(b);
        g.save(); g.clip(b); halftone(g, 16, y, 16 + w, y + 11, (x) => 0.4 + 0.45 * sh * (1 - Math.abs(x / W - sh))); g.restore();
      }
    }
    comicEdge(g, p);
  }
}
define('impact-skeleton', ImpactSkeleton);`,
  },
  {
    id: 'confetti', tag: 'impact-confetti', name: 'Comic Burst Blast', cat: 'Feedback & Overlays',
    word: 'ジャーン!', says: 'Full impact frame + flying rubble',
    sub: 'Blasts halftone chips, comic puffs, yellow impact frame & stars on tap.',
    demoHtml: '<impact-confetti>Celebrate!</impact-confetti>',
    code: `
class ImpactConfetti extends CanvasStage {
  static css = \`:host{width:200px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:18px;font-weight:900}\`;
  bleed = [300, 280, 300, 180];
  html() { return '<button type="button"><span class="zl-lbl"><slot>Celebrate!</slot></span></button>'; }
  setup() {
    this.pop = this.spring(1, 440, 12);
    this.$('button').addEventListener('click', () => {
      wake(this); this.pop.v += 3.5;
      sfx('jan', 0.85, 1); sfx('boom', 0.55, 1.15);
      this.burst(this.W / 2, 27, 94);
      this.chips(this.W / 2, 8, 14, 1.08);
      this.puff(-6, 42, -74, -26, 42); this.puff(this.W + 6, 42, 74, -26, 42);
      this.puff(24, 10, -42, -38, 28); this.puff(this.W - 24, 10, 42, -38, 28);
      this.star(18, -22, 22); this.star(this.W - 18, -24, 24);
      this.slamWord('ジャーン!', this.W / 2, 4, 62, { hold: 0.5 });
      this.emit('blast'); wake(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 27); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 18); comicBox(g, p, 4.6); g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 26, W, 54, (x, y) => 0.38 * ((y - 26) / 28)); g.restore(); comicEdge(g, p); g.restore();
  }
}
define('impact-confetti', ImpactConfetti);`,
  },
  {
    id: 'modal-trigger', tag: 'impact-modal-trigger', name: 'Comic Modal Portal', cat: 'Feedback & Overlays',
    word: 'ドン!', says: 'Viewport-centered dialog portal',
    sub: 'Opens a body-level comic modal with halftone shadow & Escape close.',
    demoHtml: '<impact-modal-trigger>Open Modal</impact-modal-trigger>',
    code: `
class ImpactModalTrigger extends CanvasStage {
  static css = \`:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="zl-lbl"><slot>Open Modal</slot></span></button>'; }
  setup() {
    this.$('button').addEventListener('click', () => {
      wake(this); sfx('don', 0.7, 1.05); this.burst(this.W / 2, 26, 78); this.ticks(this.W / 2, 26, 42, 7); this.chips(this.W / 2, 10, 6, 0.78); this.puff(-6, 44, -46, -14, 26); this.puff(this.W + 6, 44, 46, -14, 26); this.slamWord('ドン!', this.W / 2, 6, 56, { hold: 0.36 }); this.emit('open');
      const ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(11,11,11,.46);display:grid;place-items:center;padding:20px;z-index:2147483000';
      const sr = ov.attachShadow({ mode: 'open' });
      sr.innerHTML = \`<style>*{box-sizing:border-box;font-family:\${FONT}}.bx{width:min(380px,100%);background:\${PAPER};border:3.5px solid \${INK};border-radius:20px;box-shadow:8px 8px 0 \${ZImpact.accent};padding:22px;display:grid;gap:12px}.hd{display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:21px}.btn{padding:9px 16px;border:3px solid \${INK};border-radius:12px;background:\${ZImpact.accent};font-weight:900;cursor:pointer;box-shadow:3px 3px 0 \${INK}}.btn.alt{background:\${PAPER}}</style><div class="bx" role="dialog" aria-modal="true"><div class="hd"><span>Impact Dialog!</span><button class="btn alt" id="x" type="button" style="padding:4px 10px">&times;</button></div><p style="margin:0;color:#444;font-weight:600">Body-level Shadow DOM portal with zero clipping. Press Escape or click outside to close.</p><div style="display:flex;justify-content:flex-end;gap:10px"><button class="btn alt" id="c" type="button">Cancel</button><button class="btn" id="ok" type="button">Awesome!</button></div></div>\`;
      const close = () => { document.removeEventListener('keydown', onKey); ov.remove(); this.emit('close'); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      ov.addEventListener('pointerdown', (e) => { if (e.target === ov) close(); });
      sr.querySelector('#x').onclick = close; sr.querySelector('#c').onclick = close;
      sr.querySelector('#ok').onclick = () => { sfx('kira', 0.7, 1.15); this.emit('confirm'); close(); };
      document.body.appendChild(ov);
    });
  }
  paint(g) { const p = slab(0, 0, this.W, 52, 16); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-modal-trigger', ImpactModalTrigger);`,
  },
  {
    id: 'drawer-trigger', tag: 'impact-drawer-trigger', name: 'Slide Drawer Portal', cat: 'Feedback & Overlays',
    word: 'シュッ', says: 'Full-height edge drawer slides in',
    sub: 'Launches an ink-framed side drawer portal with Escape/backdrop close.',
    demoHtml: '<impact-drawer-trigger>Open Drawer</impact-drawer-trigger>',
    code: `
class ImpactDrawerTrigger extends CanvasStage {
  static css = \`:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="zl-lbl"><slot>Open Drawer</slot></span></button>'; }
  setup() {
    this.$('button').addEventListener('click', () => {
      wake(this); sfx('whoosh', 0.7, 1.05); this.lines(this.W, 14, 1, 84); this.lines(this.W, 26, 1, 106); this.lines(this.W, 38, 1, 78); this.puff(-4, 40, -48, -14, 24); this.slamWord('シュッ', this.W / 2, 4, 52, { hold: 0.34 }); this.emit('open');
      const ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(11,11,11,.42);display:flex;justify-content:flex-end;z-index:2147483000';
      const sr = ov.attachShadow({ mode: 'open' });
      sr.innerHTML = \`<style>*{box-sizing:border-box;font-family:\${FONT}}.pn{width:min(320px,90vw);height:100%;background:\${PAPER};border-left:4px solid \${INK};box-shadow:-6px 0 0 \${ZImpact.accent};padding:22px;display:grid;align-content:start;gap:12px;animation:sl .2s ease-out}@keyframes sl{from{transform:translateX(100%)}to{transform:translateX(0)}}.it{padding:11px 14px;border:3px solid \${INK};border-radius:12px;background:\${PAPER};font-weight:800;text-align:left;cursor:pointer}.it:hover{background:\${ZImpact.accent}}</style><aside class="pn" role="dialog" aria-modal="true"><div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:21px">Z-Impact Menu</strong><button id="x" type="button" style="border:3px solid \${INK};border-radius:10px;padding:3px 9px;background:\${ZImpact.accent};font-weight:900;cursor:pointer">&times;</button></div><button class="it" type="button">Overview</button><button class="it" type="button">Soundboard</button><button class="it" type="button">Accent Ink</button></aside>\`;
      const close = () => { document.removeEventListener('keydown', onKey); ov.remove(); this.emit('close'); };
      const onKey = (e) => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', onKey);
      ov.addEventListener('pointerdown', (e) => { if (e.target === ov) close(); });
      sr.querySelector('#x').onclick = close;
      sr.querySelectorAll('.it').forEach((b) => b.onclick = () => { sfx('pop', 0.65, 1.1); this.emit('navigate', { item: b.textContent }); close(); });
      document.body.appendChild(ov);
    });
  }
  paint(g) { const p = slab(0, 0, this.W, 52, 16); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-drawer-trigger', ImpactDrawerTrigger);`,
  },
  {
    id: 'accordion', tag: 'impact-accordion', name: 'Slam Accordion', cat: 'Data & Fun Widgets',
    word: 'パカッ', says: 'FAQ rows dent open smoothly',
    sub: 'Expandable comic FAQ card with crisp yellow indicator bars.',
    demoHtml: '<impact-accordion></impact-accordion>',
    code: `
class ImpactAccordion extends CanvasStage {
  static css = \`:host{width:300px;min-height:110px}.ls{position:relative;z-index:2;display:grid;padding:6px 12px}.hd{display:flex;justify-content:space-between;align-items:center;padding:10px 4px;font-weight:900;font-size:14.5px;border-bottom:2.5px dashed #ccc}.bd{padding:6px 4px 10px;font-size:13.5px;font-weight:600;color:#444}\`;
  bleed = [100, 90, 100, 90];
  html() {
    const qs = [['Procedural Web Audio?','Yes — 20 live synthesized SFX built in.'],['Zero dependencies?','100% pure custom elements.']];
    return '<div class="ls">' + qs.map(([q,a],i)=>'<button class="hd" type="button" data-i="'+i+'"><span>'+q+'</span><span>'+(i===0?'-':'+')+'</span></button><div class="bd" '+(i===0?'':'hidden')+'>'+a+'</div>').join('') + '</div>';
  }
  setup() {
    const bds = [...this.root.querySelectorAll('.bd')];
    this.root.querySelectorAll('.hd').forEach((h, i) => h.addEventListener('click', () => {
      wake(this); const open = bds[i].hidden; bds[i].hidden = !open; h.lastChild.textContent = open ? '-' : '+';
      sfx('paka', 0.55, open ? 1.1 : 0.9);
      this.ticks(this.W - 24, 24 + i * 42, 26, 5, 11); this.puff(this.W + 4, 36 + i * 42, 42, -12, 20);
      this.slamWord(open ? 'パカッ' : 'パタン', this.W / 2, 4 + i * 24, 46, { hold: 0.34 });
      requestAnimationFrame(() => { this._size(); wake(this); });
      this.emit('toggle', { index: i, open }); wake(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(96, this.H), 16); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-accordion', ImpactAccordion);`,
  },
  {
    id: 'breadcrumb', tag: 'impact-breadcrumb', name: 'Trail Breadcrumb', cat: 'Data & Fun Widgets',
    word: 'カチッ', says: 'Highlights clicked trail stop',
    sub: 'Clickable comic path stamping electric yellow behind the active stop.',
    demoHtml: '<impact-breadcrumb></impact-breadcrumb>',
    code: `
class ImpactBreadcrumb extends CanvasStage {
  static css = \`:host{width:280px;height:44px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:6px;height:44px;font-size:14px;font-weight:800}.row button{padding:4px 8px;border-radius:8px}.row button.on{background:\${ZImpact.accent}}\`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="row">' + ['Home','Vault','Z-Impact'].map((t,i)=>(i?'<span>&rsaquo;</span>':'')+'<button type="button" data-i="'+i+'" class="'+(i===2?'on':'')+'">'+t+'</button>').join('') + '</div>'; }
  setup() {
    const btns = [...this.root.querySelectorAll('button')];
    btns.forEach((b, i) => b.addEventListener('click', () => {
      wake(this); btns.forEach((x) => { x.classList.toggle('on', x === b); x.style.background = x === b ? ZImpact.accent : 'transparent'; });
      sfx('tick', 0.65, 1 + i * 0.1);
      const bx = 46 + i * 86; this.ticks(bx, 22, 24, 5, 10); this.chips(bx, 8, 3, 0.55); this.slamWord('カチッ', bx, 2, 44, { hold: 0.32 }); this.emit('select', { path: b.textContent }); wake(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, 44, 14); comicBox(g, p, 4); comicEdge(g, p); }
}
define('impact-breadcrumb', ImpactBreadcrumb);`,
  },
  {
    id: 'pagination', tag: 'impact-pagination', name: 'Page Flipper', cat: 'Data & Fun Widgets',
    word: 'パチッ', says: 'Yellow block hops across pages 1–5',
    sub: 'Chunky numbered pager hopping a halftone yellow pill on click.',
    demoHtml: '<impact-pagination></impact-pagination>',
    code: `
class ImpactPagination extends CanvasStage {
  static css = \`:host{width:250px;height:48px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(5,1fr);height:48px}.row button{font-weight:900;font-size:15px}\`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="row">' + [1,2,3,4,5].map((n)=>'<button type="button" data-n="'+n+'">'+n+'</button>').join('') + '</div>'; }
  setup() {
    this.pg = 1; this.x = this.spring(0, 440, 20);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); this.pg = Number(b.dataset.n); this.x.to = (this.pg - 1) * (this.W / 5);
      sfx('tick', 0.65, 0.9 + this.pg * 0.08);
      const px = (this.pg - 0.5) * (this.W / 5);
      this.lines(px, 16, 1, 68); this.lines(px, 32, 1, 56); this.ticks(px, 24, 24, 5, 10); this.chips(px, 10, 3, 0.58); this.slamWord('パチッ', px, 2, 46, { hold: 0.32 }); this.emit('change', { page: this.pg }); wake(this);
    }));
  }
  paint(g) {
    const W = this.W, sw = W / 5, p = slab(0, 0, W, 48, 14); comicBox(g, p, 4.2);
    const pill = slab(this.x.x + 5, 5, sw - 10, 38, 10); g.fillStyle = ZImpact.accent; g.fill(pill); comicEdge(g, pill, 2.4);
    comicEdge(g, p);
  }
}
define('impact-pagination', ImpactPagination);`,
  },
  {
    id: 'card', tag: 'impact-card', name: 'Flip Comic Card', cat: 'Data & Fun Widgets',
    word: 'パカッ', says: 'Toggles Front <-> Back face',
    sub: 'Interactive two-sided manga card with halftone edge & flip pop.',
    demoHtml: '<impact-card></impact-card>',
    code: `
class ImpactCard extends CanvasStage {
  static css = \`:host{width:250px;height:106px}button{position:relative;z-index:2;width:100%;height:106px;padding:14px 16px;display:grid;align-content:center;gap:4px;text-align:left}\`;
  bleed = [120, 100, 120, 100];
  html() { return '<button type="button"><strong id="tt" style="font-size:18px">Side A &middot; Slam</strong><span id="sb" style="font-size:13.5px;color:#555;font-weight:700">Click to flip card</span></button>'; }
  setup() {
    this.back = false; this.sq = this.spring(1, 480, 14);
    this.$('button').addEventListener('click', () => {
      wake(this); this.back = !this.back; this.sq.x = 0.25;
      this.$('#tt').textContent = this.back ? 'Side B \u00b7 Encore' : 'Side A \u00b7 Slam';
      this.$('#sb').textContent = this.back ? 'Back side halftone revealed!' : 'Click to flip card';
      sfx('paka', 0.65, this.back ? 1.1 : 0.9);
      this.ticks(this.W / 2, 12, 34, 6); this.star(this.W - 14, 4, 18); this.puff(-6, 86, -46, -14, 26); this.puff(this.W + 6, 86, 46, -14, 26);
      this.slamWord('パカッ', this.W / 2, 4, 54, { hold: 0.38 }); this.emit('flip', { back: this.back }); wake(this);
    });
  }
  paint(g) {
    const W = this.W; g.save(); g.translate(W / 2, 53); g.scale(this.sq.x, 1); g.translate(-W / 2, -53);
    const p = slab(0, 0, W, 106, 18); comicBox(g, p, 4.6);
    if (this.back) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.globalAlpha = 0.3; g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, W, 106, (x, y) => 0.45 * (y / 106)); g.restore(); }
    comicEdge(g, p); g.restore();
  }
}
define('impact-card', ImpactCard);`,
  },
  {
    id: 'table', tag: 'impact-table', name: 'Sortable Ink Table', cat: 'Data & Fun Widgets',
    word: 'カチッ', says: 'Click header to snap-sort rows',
    sub: 'Comic data table with halftone yellow header row and live sorting.',
    demoHtml: '<impact-table></impact-table>',
    code: `
class ImpactTable extends CanvasStage {
  static css = \`:host{width:286px;min-height:112px}table{position:relative;z-index:2;width:100%;border-collapse:collapse;font-size:13.5px}th{text-align:left;padding:8px 12px;border-bottom:3px solid \${INK};cursor:pointer;font-weight:900}td{padding:6px 12px;border-bottom:1.5px dashed #ccc;font-weight:700}tr:last-child td{border-bottom:0}\`;
  bleed = [100, 90, 100, 90];
  html() { return '<table><thead><tr><th id="th">Control &#8597;</th><th>SFX</th></tr></thead><tbody id="tb"></tbody></table>'; }
  setup() {
    const rows = [['Button','DON!'],['Toggle','KACHI'],['Progress','GOGOGO']]; let asc = true;
    const draw = () => { this.$('#tb').innerHTML = rows.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join(''); };
    draw();
    this.$('#th').addEventListener('click', () => { wake(this); asc = !asc; rows.sort((a,b)=>asc?a[0].localeCompare(b[0]):b[0].localeCompare(a[0])); draw(); sfx('tick', 0.65, 1.1); this.ticks(84, 14, 28, 6); this.chips(84, 10, 4, 0.62); this.slamWord('カチッ', this.W / 2, 4, 48, { hold: 0.34 }); this.emit('sort', { asc }); wake(this); });
  }
  paint(g) {
    const W = this.W, H = Math.max(108, this.H), p = slab(0, 0, W, H, 16); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fillRect(0, 0, W, 34); halftone(g, 0, 0, W, 34, (x, y) => 0.45 * (y / 34)); g.restore();
    comicEdge(g, p);
  }
}
define('impact-table', ImpactTable);`,
  },
  {
    id: 'kanban', tag: 'impact-kanban', name: 'Slam Kanban', cat: 'Data & Fun Widgets',
    word: 'ポコ', says: 'Click card to bounce across columns',
    sub: 'Mini 3-column comic sprint board with + Task stamping button.',
    demoHtml: '<impact-kanban></impact-kanban>',
    code: `
class ImpactKanban extends CanvasStage {
  static css = \`:host{width:300px;min-height:112px}.wrap{position:relative;z-index:2;padding:10px}.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.col b{display:block;font-size:11px;margin-bottom:4px}.tk{width:100%;padding:4px 6px;border:2.2px solid \${INK};border-radius:7px;background:\${ZImpact.accent};font-size:11.5px;font-weight:800;margin-bottom:4px;text-align:left}.ad{margin-top:4px;padding:3px 10px;border:2.2px solid \${INK};border-radius:8px;background:\${PAPER};font-size:12px;font-weight:800}\`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="wrap"><div class="cols" id="c"></div><button class="ad" id="ad" type="button">+ Task</button></div>'; }
  setup() {
    const tasks = [{t:'Ink',s:0},{t:'FX',s:1},{t:'Ship',s:2}]; const names = ['Todo','Doing','Done'];
    const draw = () => {
      this.$('#c').innerHTML = names.map((nm,ci)=>'<div class="col"><b>'+nm+'</b>'+tasks.map((tk,ti)=>tk.s===ci?'<button class="tk" type="button" data-i="'+ti+'" style="background:'+ZImpact.accent+'">'+tk.t+' &rarr;</button>':'').join('')+'</div>').join('');
      this.root.querySelectorAll('.tk').forEach((b)=>b.onclick=()=>{ wake(this); const i=Number(b.dataset.i); tasks[i].s=(tasks[i].s+1)%3; sfx('poko',0.6,1.1); this.ticks(50 + tasks[i].s * 96, 36, 22, 5, 10); this.puff(50 + tasks[i].s * 96, 28, 36, -12, 18); this.slamWord('ポコ', 50 + tasks[i].s * 96, 4, 44, { hold: 0.32 }); draw(); this.emit('move',{task:tasks[i].t,col:tasks[i].s}); this._size(); wake(this); });
    };
    this.$('#ad').onclick = () => { wake(this); tasks.push({t:'Hit '+(tasks.length+1),s:0}); sfx('don',0.55,1.25); this.chips(48, 80, 5, 0.72); this.puff(-4, 92, -42, -12, 22); this.slamWord('ドン!', this.W / 2, 4, 52, { hold: 0.38 }); draw(); this.emit('add',{count:tasks.length}); this._size(); wake(this); };
    draw();
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(106, this.H), 16); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-kanban', ImpactKanban);`,
  },
  {
    id: 'checklist', tag: 'impact-checklist', name: 'RE Checklist', cat: 'Data & Fun Widgets',
    word: 'レ', says: 'Check all items for fanfare burst',
    sub: 'Mini todo list where checking every row bursts gold stars & chime.',
    demoHtml: '<impact-checklist></impact-checklist>',
    code: `
class ImpactChecklist extends CanvasStage {
  static css = \`:host{width:250px;height:118px}.ls{position:relative;z-index:2;padding:12px 14px;display:grid;gap:6px}.it{display:flex;align-items:center;gap:10px;font-weight:800;font-size:14px;text-align:left}.bx{width:22px;height:22px;border:2.6px solid \${INK};border-radius:6px;display:grid;place-items:center;font-size:14px;background:\${PAPER}}.it.on .bx{background:\${ZImpact.accent}}.it.on span:last-child{text-decoration:line-through;color:#666}\`;
  bleed = [120, 110, 120, 100];
  html() { return '<div class="ls" id="ls"></div>'; }
  setup() {
    const items = [['Draft art',true],['Wire SFX',false],['Ship Live',false]];
    const draw = () => {
      this.$('#ls').innerHTML = items.map(([t,on],i)=>'<button class="it'+(on?' on':'')+'" type="button" data-i="'+i+'"><span class="bx" style="background:'+(on?ZImpact.accent:PAPER)+'">'+(on?'&#10003;':'')+'</span><span>'+t+'</span></button>').join('');
      this.root.querySelectorAll('.it').forEach((b)=>b.onclick=()=>{
        wake(this); const i=Number(b.dataset.i); items[i][1]=!items[i][1]; draw();
        const all = items.every((x)=>x[1]);
        sfx(all?'pinpon':'switch', 0.7, all?1.1:1.05);
        this.ticks(26, 24 + i * 32, 20, 5, 10);
        if (all) { this.burst(this.W / 2, 54, 82); this.star(this.W - 14, 2, 22); this.star(16, 4, 18); this.chips(this.W / 2, 8, 8, 0.8); this.puff(-6, 98, -48, -14, 26); this.puff(this.W + 6, 98, 48, -14, 26); this.slamWord('ジャーン!', this.W / 2, 4, 56, { hold: 0.48 }); }
        else if (items[i][1]) { this.slamWord('レ', 28, 6 + i * 24, 42, { hold: 0.32 }); }
        this.emit('change',{done:items.filter((x)=>x[1]).length}); wake(this);
      });
    }; draw();
  }
  paint(g) { const p = slab(0, 0, this.W, 118, 16); comicBox(g, p, 4.4); comicEdge(g, p);   }
}
define('impact-checklist', ImpactChecklist);`,
  },
  {
    id: 'stopwatch', tag: 'impact-stopwatch', name: 'Tick Stopwatch', cat: 'Data & Fun Widgets',
    word: 'チク', says: 'Live stopwatch with lap stamps',
    sub: 'Real ticking comic stopwatch with Start/Pause, Reset & chime ticks.',
    demoHtml: '<impact-stopwatch></impact-stopwatch>',
    code: `
class ImpactStopwatch extends CanvasStage {
  static css = \`:host{width:236px;height:98px}.in{position:relative;z-index:2;padding:12px;text-align:center;display:grid;gap:8px}.tm{font:900 28px/1 \${FONT};font-variant-numeric:tabular-nums}.bts{display:flex;justify-content:center;gap:8px}.bts button{padding:5px 14px;border:2.6px solid \${INK};border-radius:10px;background:\${PAPER};font-weight:800;font-size:13px}.bts button.p{background:\${ZImpact.accent}}\`;
  bleed = [100, 90, 100, 90];
  html() { return '<div class="in"><div class="tm" id="tm">00:00.0</div><div class="bts"><button class="p" id="go" type="button">Start</button><button id="rs" type="button">Reset</button></div></div>'; }
  setup() {
    this.ms = 0; this.run = false;
    this.$('#go').onclick = () => { wake(this); this.run = !this.run; this.$('#go').textContent = this.run ? 'Pause' : 'Start'; sfx('switch', 0.65, this.run ? 1.1 : 0.9); this.ticks(this.W / 2, 8, 30, 5, 10); this.slamWord(this.run ? 'チク' : 'ドン!', this.W / 2, 4, 46, { hold: 0.34 }); this.emit(this.run?'start':'pause',{ms:Math.round(this.ms)}); wake(this); };
    this.$('#rs').onclick = () => { wake(this); this.run = false; this.ms = 0; this.$('#go').textContent = 'Start'; this.$('#tm').textContent = '00:00.0'; sfx('drop', 0.55, 1.1); this.chips(this.W / 2, 16, 5, 0.68); this.slamWord('サッ', this.W / 2, 4, 44, { dir: -1, hold: 0.3 }); this.emit('reset'); wake(this); };
  }
  step(dt) {
    if (!this.run) return false;
    const prevS = Math.floor(this.ms / 1000);
    this.ms += dt * 1000;
    const s = Math.floor(this.ms / 1000), m = Math.floor(s / 60), d = Math.floor((this.ms % 1000) / 100);
    if (s !== prevS) { sfx('tick', 0.35, 1.05); this.toss('go', rnd(38, this.W - 38), 6, 26, rnd(-30, 30), -170, rnd(-2, 2), { life: 0.5, pop: true }); }
    this.$('#tm').textContent = String(m).padStart(2,'0') + ':' + String(s%60).padStart(2,'0') + '.' + d;
    return true;
  }
  paint(g) { const p = slab(0, 0, this.W, 98, 18); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-stopwatch', ImpactStopwatch);`,
  },
  {
    id: 'dice', tag: 'impact-dice', name: 'Impact Dice', cat: 'Data & Fun Widgets',
    word: 'ドン!', says: 'Tumbles onto a denting slab 1–6',
    sub: 'Physics comic die slamming down with a random roll & flying chips.',
    demoHtml: '<impact-dice></impact-dice>',
    code: `
class ImpactDice extends CanvasStage {
  static css = \`:host{width:96px;height:96px}button{position:absolute;inset:0;z-index:2;font:900 36px/1 \${FONT}}\`;
  bleed = [140, 140, 140, 130];
  html() { return '<button type="button" aria-label="Roll die"></button>'; }
  setup() {
    this.v = 6; this.hop = this.spring(0, 420, 12); this.rot = this.spring(0, 320, 11);
    this.$('button').addEventListener('click', () => {
      wake(this); const v = 1 + Math.floor(Math.random() * 6); this.v = v;
      this.hop.v = -340; this.rot.x = rnd(-1.1, 1.1); this.rot.to = 0;
      sfx('don', 0.72, 0.9 + v * 0.06); this.chips(48, 86, 7, 0.78);
      this.puff(-2, 82, -46, -14, 24); this.puff(98, 82, 46, -14, 24);
      this.ticks(48, 48, 42, 7);
      if (v === 6) { this.burst(48, 48, 82); this.star(84, 8, 20); }
      this.slamWord('ドン!', 48, 4, 52, { hold: 0.4 });
      this.emit('roll', { value: v }); wake(this);
    });
  }
  paint(g) {
    const PIPS = { 1:[[0,0]], 2:[[-18,-18],[18,18]], 3:[[-18,-18],[0,0],[18,18]], 4:[[-18,-18],[18,-18],[-18,18],[18,18]], 5:[[-18,-18],[18,-18],[0,0],[-18,18],[18,18]], 6:[[-18,-18],[18,-18],[-18,0],[18,0],[-18,18],[18,18]] };
    g.save(); g.translate(48, 48 + this.hop.x * 0.08); g.rotate(this.rot.x); g.translate(-48, -48);
    const p = slab(12, 12, 72, 72, 18); comicBox(g, p, 4.6);
    g.save(); g.clip(p); halftone(g, 12, 44, 84, 84, (x, y) => 0.42 * ((y - 44) / 40)); g.restore();
    comicEdge(g, p);
    for (const [px, py] of PIPS[this.v || 6]) {
      g.beginPath(); g.arc(48 + px, 48 + py, this.v === 1 ? 8.5 : 6.2, 0, TAU);
      g.fillStyle = this.v === 6 ? INK : INK; g.fill();
    }
    g.restore();
  }
}
define('impact-dice', ImpactDice);`,
  },
  {
    id: 'coin-flip', tag: 'impact-coin-flip', name: 'Coin Flip Chime', cat: 'Data & Fun Widgets',
    word: 'ピーン', says: 'Spins & lands HEADS / TAILS',
    sub: 'Shiny halftone comic coin flipping with crisp chime & star glint.',
    demoHtml: '<impact-coin-flip></impact-coin-flip>',
    code: `
class ImpactCoinFlip extends CanvasStage {
  static css = \`:host{width:96px;height:96px}button{position:absolute;inset:0;z-index:2;border-radius:50%;font-weight:900;font-size:15px}\`;
  bleed = [140, 140, 140, 130];
  html() { return '<button type="button"><span id="lb">HEADS</span></button>'; }
  setup() {
    this.sp = this.spring(1, 360, 10); this.hop = this.spring(0, 420, 13);
    this.$('button').addEventListener('click', () => {
      wake(this); const res = Math.random() > 0.5 ? 'HEADS' : 'TAILS';
      this.$('#lb').textContent = res; this.sp.x = 0.08; this.hop.v = -320;
      sfx('rin', 0.72, 1.15); this.star(74, 14, 20); this.star(22, 8, 16);
      this.chips(48, 24, 5, 0.72); this.puff(-2, 80, -44, -14, 22); this.puff(98, 80, 44, -14, 22);
      this.slamWord('ピーン', 48, 4, 50, { hold: 0.4 });
      this.emit('flip', { result: res }); wake(this);
    });
  }
  paint(g) {
    g.save(); g.translate(48, 48 + this.hop.x * 0.08); g.scale(this.sp.x, 1); g.translate(-48, -48);
    const p = slab(10, 10, 76, 76, 38); comicBox(g, p, 4.4);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 10, 10, 86, 86, (x, y) => 0.36 * (y / 86)); g.restore();
    g.save(); g.strokeStyle = INK; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.arc(48, 48, 30, 0, TAU); g.stroke(); g.restore();
    comicEdge(g, p); g.restore(); 
  }
}
define('impact-coin-flip', ImpactCoinFlip);`,
  },
  {
    id: 'drum-pad', tag: 'impact-drum-pad', name: '4-Pad SFX Board', cat: 'Data & Fun Widgets',
    word: 'ドン・バン', says: 'Live Web Audio SFX drum triggers',
    sub: 'Four comic pads triggering synthesized DON, BOOM, CLANG & GONG hits.',
    demoHtml: '<impact-drum-pad></impact-drum-pad>',
    code: `
class ImpactDrumPad extends CanvasStage {
  static css = \`:host{width:280px;height:66px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;height:66px}.row button{font-weight:900;font-size:12.5px}\`;
  bleed = [150, 150, 150, 120];
  html() { return '<div class="row">' + [['DON','don'],['BOOM','boom'],['CLANG','clang'],['GONG','gong']].map(([l,s],i)=>'<button type="button" data-i="'+i+'" data-s="'+s+'">'+l+'</button>').join('') + '</div>'; }
  setup() {
    this.dp = [0,0,0,0].map(()=>this.spring(0,560,15));
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); const i = Number(b.dataset.i), snd = b.dataset.s;
      this.dp[i].x = 6; this.dp[i].to = 0; sfx(snd, 0.85, 1);
      const cx = i * ((this.W - 24) / 4 + 8) + ((this.W - 24) / 8);
      const words = ['ドン!', 'ドーン', 'ガキン', 'ゴーン'];
      this.ticks(cx, 12, 24, 7); this.chips(cx, 8, 5, 0.76);
      this.puff(cx - 24, 56, -42, -14, 24); this.puff(cx + 24, 56, 42, -14, 24);
      if (snd === 'boom') this.burst(cx, 28, 84);
      this.slamWord(words[i], cx, 4, 52, { hold: 0.4 });
      this.emit('hit', { sound: snd }); wake(this);
    }));
  }
  paint(g) {
    const bw = (this.W - 24) / 4;
    for (let i = 0; i < 4; i++) {
      const y = this.dp[i].x, p = slab(i * (bw + 8), y, bw, 60 - y * 0.4, 12);
      comicBox(g, p, 4 - y * 0.5);
      if (y > 0.4 || i === 0) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.globalAlpha = y > 0.4 ? 0.9 : 0.25; g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, this.W, 64, (x, yy) => 0.4 * (yy / 64)); g.restore(); }
      comicEdge(g, p);
    }
    
  }
}
define('impact-drum-pad', ImpactDrumPad);`,
  },
  {
    id: 'kbd-combo', tag: 'impact-kbd-combo', name: 'Live Keycap Row', cat: 'Data & Fun Widgets',
    word: 'カタッ', says: 'Click or press real keys to slam',
    sub: 'Interactive Ctrl + Shift + K keycaps reacting to click or keyboard press.',
    demoHtml: '<impact-kbd-combo></impact-kbd-combo>',
    code: `
class ImpactKbdCombo extends CanvasStage {
  static css = \`:host{width:220px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:62px 18px 66px 18px 56px;align-items:center;height:52px;font-weight:900;font-size:14px;text-align:center}.row button{height:38px;width:100%;font-weight:900;display:grid;place-items:center}\`;
  bleed = [120, 110, 120, 100];
  html() { return '<div class="row"><button type="button" data-i="0">Ctrl</button><span>+</span><button type="button" data-i="1">Shift</button><span>+</span><button type="button" data-i="2">K</button></div>'; }
  setup() {
    this.kp = [0,1,2].map(()=>this.spring(0,560,15));
    const hit = (i) => { wake(this); this.kp[i].x = 5; this.kp[i].to = 0; sfx('key', 0.65, 0.9 + i * 0.14); const xs = [31, 113, 192]; this.ticks(xs[i], 10, 20, 5, 10); this.chips(xs[i], 8, 3, 0.62); this.toss(['ka','ta','tu'][i], xs[i], 6, 30, rnd(-45, 45), -210, rnd(-2.5, 2.5), { life: 0.46, pop: true }); this.emit('key', { key: ['Ctrl','Shift','K'][i] }); wake(this); };
    this.root.querySelectorAll('button').forEach((b)=>b.onclick=()=>hit(Number(b.dataset.i)));
    this._onK = (e) => { if (e.key === 'Control') hit(0); if (e.key === 'Shift') hit(1); if (e.key.toLowerCase() === 'k') hit(2); };
  }
  _in() { window.addEventListener('keydown', this._onK); }
  _out() { window.removeEventListener('keydown', this._onK); }
  paint(g) {
    const pos = [[0,62],[80,66],[164,56]];
    pos.forEach(([x,w],i) => {
      const y = this.kp[i].x, lip = slab(x, 12, w, 38, 10);
      g.fillStyle = INK; g.fill(lip);
      const p = slab(x, 6 + y, w, 36, 10);
      comicBox(g, p, 0); if (y > 0.3) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); g.restore(); } comicEdge(g, p, 2.8);
    });
  }
}
define('impact-kbd-combo', ImpactKbdCombo);`,
  },
];
