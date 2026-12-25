// ShikaUI Z-Impact Vol. 04 — Original Controls by codewithevilxd.
// Built on the 100% original ShikaUI CanvasStage & Web Audio synth engine.
export const CONTROLS_A = [
  {
    id: 'copy', tag: 'impact-copy', name: 'Copy Slam', cat: 'Actions & Stamps',
    word: 'パチッ', says: 'PACHI, crisp snap copy',
    sub: 'Copies text to clipboard as a word stamps and flashes yellow.',
    demoHtml: '<impact-copy text="npx shadcn add https://shikaui.vercel.app/r/z-impact-button.json">Copy CLI</impact-copy>',
    code: `
class ImpactCopy extends CanvasStage {
  static css = \`:host{width:200px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 14px}\`;
  bleed = [240, 220, 240, 140];
  html() { return '<button type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span class="zi-lbl"><slot>Copy</slot></span></button>'; }
  setup() {
    this.btn = this.$('button'); this.txt = this.$('.zi-lbl');
    this.off = this.spring(4.4, 900, 34); this.pop = this.spring(1, 450, 14);
    this.rope = new ElasticBand(this.W || 240, 24);
    this.tone = this.spring(0, 180, 18); this.copied = 0; this.orig = this.textContent.trim() || 'Copy';
    this.btn.addEventListener('pointerdown', () => { wake(this); this.off.to = 0.8; wake(this); });
    for (const k of ['pointerup','pointerleave','pointercancel']) this.btn.addEventListener(k, () => { this.off.to = 4.4; wake(this); });
    this.btn.addEventListener('click', async () => {
      wake(this);
      const val = this.attr('text', this.orig);
      try { await navigator.clipboard.writeText(val); } catch {}
      this.copied = 1.3; this.tone.x = 1; this.tone.to = 0; this.pop.v += 2.6;
      this.rope.dent(this.W / 2, 520, 42);
      if (this.txt) this.txt.textContent = 'Copied!';
      sfx('snap', 0.85, 1.05); sfx('kira', 0.45, 1.15);
      this.star(this.W - 14, -6, 19);
      this.ticks(this.W / 2, 2, 44, 7);
      this.chips(this.W / 2, 4, 6, 0.78);
      this.puff(-6, 44, -52, -16, 26); this.puff(this.W + 6, 44, 52, -16, 26);
      this.slamWord('パチッ', this.W / 2, 6, 56, { bend: (x) => this.rope.at(x), onLand: (s, i) => { this.rope.dent(s.x, 380, 32); if (i === 0) sfx('don', 0.35, 1.2); } });
      this.emit('copy', { text: val });
      wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) {
    if (this.copied > 0 && (this.copied -= dt) <= 0) this.txt.textContent = this.orig;
    return this.rope.step(dt) || this.copied > 0;
  }
  paint(g) {
    const W = this.W, off = this.off.x, dx = 4.4 - off, dy = 4.4 - off;
    g.save(); g.translate(W / 2 + dx, 27 + dy); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 16, (x) => this.rope.at(x));
    comicBox(g, p, off);
    g.save(); g.clip(p);
    if (this.tone.x > 0.04) { g.fillStyle = ZImpact.accent; g.globalAlpha = clamp(this.tone.x * 0.85); g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, W, 54, (x, y) => this.tone.x * (y / 54)); }
    else { halftone(g, W * 0.52, 0, W, 54, (x, y) => 0.36 * (x / W + y / 54 - 0.85) * 2.2); }
    g.restore();
    comicEdge(g, p); g.restore();
      
  }
}
define('impact-copy', ImpactCopy);`,
  },
  {
    id: 'hold-confirm', tag: 'impact-hold-confirm', name: 'Hold to Smash', cat: 'Actions & Stamps',
    word: 'ゴゴゴ → ドン!', says: 'Charge rumble then slam',
    sub: 'Hold down to build pressure and halftone, exploding at 100%.',
    demoHtml: '<impact-hold-confirm>Hold to Fire</impact-hold-confirm>',
    code: `
class ImpactHoldConfirm extends CanvasStage {
  static css = \`:host{width:220px;height:56px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:18px;display:grid;place-items:center}\`;
  bleed = [260, 260, 260, 160];
  html() { return '<button type="button"><span class="zi-lbl"><slot>Hold to Fire</slot></span></button>'; }
  setup() {
    this.btn = this.$('button'); this.txt = this.$('.zi-lbl'); this.base = this.textContent.trim() || 'Hold to Fire';
    this.p = 0; this.held = false; this.done = 0; this.lastLabel = '';
    this.pop = this.spring(1, 460, 14); this.rope = new ElasticBand(this.W || 240, 24);
    const setLbl = (s) => { if (this.lastLabel !== s) { this.lastLabel = s; this.txt.textContent = s; } };
    this._setLbl = setLbl;
    const down = (e) => {
      if (e.button && e.button !== 0) return;
      wake(this); this.held = true; this.done = 0; this.holdStart = performance.now();
      try { if (e.pointerId !== undefined) this.btn.setPointerCapture(e.pointerId); } catch {}
      this.emit('hold', { started: true }); wake(this);
    };
    const up = (e) => {
      if (!this.held) return;
      this.held = false;
      try { if (e?.pointerId !== undefined) this.btn.releasePointerCapture(e.pointerId); } catch {}
      wake(this);
    };
    this._up = up;
    this.btn.addEventListener('pointerdown', down);
    this.btn.addEventListener('pointerup', up);
    this.btn.addEventListener('pointercancel', up);
    this.btn.addEventListener('lostpointercapture', up);
    this.btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down({}); } });
    this.btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up({}); });
  }
  _in() { window.addEventListener('pointerup', this._up); }
  _out() { window.removeEventListener('pointerup', this._up); }
  sized() { this.rope.span(this.W); }
  _fire() {
    this.done = 1.2; this.p = 0; this.held = false; this.pop.v += 3.6;
    this.rope.dent(this.W / 2, 760, 48);
    hum('rumble', 0);
    sfx('boom', 0.9, 1); sfx('don', 0.75, 1.05);
    this.burst(this.W / 2, 28, 92);
    this.puff(-8, 44, -68, -22, 42); this.puff(this.W + 8, 44, 68, -22, 42);
    this.chips(this.W / 2, 10, 10, 1.0);
    this.slamWord('ドン!', this.W / 2, 8, 72, { bend: (x) => this.rope.at(x), hold: 0.52 });
    this._setLbl('SMASHED!');
    this.emit('confirm', { fired: true });
  }
  step(dt) {
    if (this.held) {
      this.p = clamp((performance.now() - (this.holdStart || performance.now())) / 900);
      this.tremble = this.p * 2.5;
      hum('rumble', 0.65 * this.p, 0.8 + 0.45 * this.p);
      if ((this._gt = (this._gt || 0) + dt) > 0.24 && this.p > 0.15 && this.p < 0.96) {
        this._gt = 0; this.toss('go', rnd(28, this.W - 28), 6, 30 + this.p * 24, rnd(-50, 50), -220, rnd(-2.2, 2.2), { life: 0.55, pop: true });
      }
      this._setLbl(Math.round(this.p * 100) + '%');
      if (this.p >= 1) this._fire();
    } else {
      hum('rumble', 0);
      this.p = Math.max(0, this.p - dt * 2.4); this.tremble = 0;
      if (this.done <= 0) this._setLbl(this.base);
    }
    if (this.done > 0) { this.done = Math.max(0, this.done - dt); if (this.done === 0) this._setLbl(this.base); }
    return this.rope.step(dt) || this.held || this.p > 0 || this.done > 0;
  }
  paint(g) {
    const W = this.W, j = this.held ? this.p * 2.2 : 0, t = ZImpact.clock;
    g.save(); g.translate(W / 2 + Math.sin(t * 77) * j, 28 + Math.cos(t * 63) * j); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -28);
    const p = slab(0, 0, W, 56, 18, (x) => this.rope.at(x));
    comicBox(g, p, this.held ? 1.8 : 4.6);
    g.save(); g.clip(p);
    if (this.p > 0.01 || this.done > 0) {
      g.fillStyle = ZImpact.accent; g.fillRect(0, 0, W * (this.done > 0 ? 1 : this.p), 56);
      halftone(g, 0, 0, W * (this.done > 0 ? 1 : this.p), 56, (x, y) => 0.62 * (y / 56 + 0.1));
    } else {
      halftone(g, W * 0.56, 0, W, 56, (x, y) => 0.36 * (x / W + y / 56 - 0.9) * 2.2);
    }
    g.restore();
    comicEdge(g, p); g.restore();
     
  }
}
define('impact-hold-confirm', ImpactHoldConfirm);`,
  },
  {
    id: 'split-btn', tag: 'impact-split-btn', name: 'Split Action Lid', cat: 'Actions & Stamps',
    word: 'パカッ', says: 'PAKA, hinged lid opens',
    sub: 'Primary action plus a hinged comic lid revealing 3 quick choices.',
    demoHtml: '<impact-split-btn></impact-split-btn>',
    code: `
class ImpactSplitBtn extends CanvasStage {
  static css = \`:host{width:236px;height:52px}.wrap{position:relative;z-index:2;display:grid;grid-template-columns:1fr 48px;height:52px}.main,.arr{height:52px;font-weight:800;font-size:15px}.arr{border-left:3px solid \${INK}}.menu{position:absolute;left:0;right:0;top:60px;background:\${PAPER};border:3px solid \${INK};border-radius:14px;box-shadow:4px 4px 0 \${ZImpact.accent};padding:5px;display:grid;gap:3px;z-index:40}.menu[hidden]{display:none}.it{padding:8px 10px;border-radius:9px;text-align:left;font-weight:700;font-size:14px}.it:hover{background:\${ZImpact.accent}}\`;
  bleed = [180, 140, 180, 220];
  html() {
    return '<div class="wrap"><button class="main" type="button" id="go">Publish</button><button class="arr" type="button" id="tg" aria-label="Options">&#9662;</button><div class="menu" id="m" hidden><button class="it" type="button">Publish live</button><button class="it" type="button">Save draft</button><button class="it" type="button">Schedule</button></div></div>';
  }
  setup() {
    this.open = false; this.pop = this.spring(1, 480, 15); this.rope = new ElasticBand(this.W || 240, 24);
    const m = this.$('#m'), goBtn = this.$('#go');
    goBtn.addEventListener('click', () => { wake(this); this.pop.v += 2.5; this.rope.dent(90, 480, 44); sfx('don', 0.65, 1.05); this.puff(-6, 44, -46, -14, 24); this.chips(90, 6, 4, 0.65); this.ticks(90, 4, 34, 6); this.slamWord('ドン!', 92, 6, 58, { bend: (x) => this.rope.at(x) }); this.emit('action', { label: goBtn.textContent }); wake(this); });
    this.$('#tg').addEventListener('click', () => { wake(this); this.open = !this.open; m.hidden = !this.open; m.style.boxShadow = '4px 4px 0 ' + ZImpact.accent; sfx('paka', 0.65, this.open ? 1 : 1.15); this.ticks(this.W - 24, 26, 30, 7); this.slamWord(this.open ? 'パカッ' : 'パタン', this.W - 44, 4, 46, { hold: 0.36 }); this.emit('toggle', { open: this.open }); wake(this); });
    this.root.querySelectorAll('.it').forEach((b) => b.addEventListener('click', () => { goBtn.textContent = b.textContent; this.open = false; m.hidden = true; sfx('switch', 0.6, 1.1); this.slamWord('カチッ', 92, 4, 46, { hold: 0.32 }); this.emit('select', { label: b.textContent }); wake(this); }));
    this._off = (e) => { if (!e.composedPath().includes(this)) { this.open = false; m.hidden = true; } };
  }
  _in() { document.addEventListener('pointerdown', this._off, true); }
  _out() { document.removeEventListener('pointerdown', this._off, true); }
  sized() { this.rope.span(this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x));
    comicBox(g, p, 4.4);
    g.save(); g.clip(p); halftone(g, 0, 0, W, 52, (x, y) => 0.35 * (y / 52)); g.restore();
    comicEdge(g, p); g.restore();
    
  }
}
define('impact-split-btn', ImpactSplitBtn);`,
  },
  {
    id: 'fab', tag: 'impact-fab', name: 'Orbiting FAB Burst', cat: 'Actions & Stamps',
    word: 'ポン!', says: 'PON, pops 3 action orbs',
    sub: 'Round ink action trigger bursting 3 comic mini-buttons around it.',
    demoHtml: '<impact-fab></impact-fab>',
    code: `
class ImpactFab extends CanvasStage {
  static css = \`:host{width:190px;height:86px;display:inline-flex;align-items:center;justify-content:center}.core{position:relative;z-index:3;width:58px;height:58px;border-radius:50%;font-size:26px;font-weight:900;display:grid;place-items:center}.orb{position:absolute;z-index:2;width:40px;height:40px;border-radius:50%;background:\${PAPER};border:3px solid \${INK};box-shadow:3px 3px 0 \${ZImpact.accent};font-size:13px;font-weight:800;display:grid;place-items:center;transition:transform .26s cubic-bezier(.25,1.55,.4,1),opacity .18s;opacity:0;pointer-events:none}.orb.on{opacity:1;pointer-events:auto}\`;
  bleed = [180, 170, 180, 150];
  html() { return '<div style="position:relative;width:58px;height:58px;display:grid;place-items:center"><button class="orb" data-a="New" type="button" style="left:9px;top:9px">N</button><button class="orb" data-a="Pin" type="button" style="left:9px;top:9px">P</button><button class="orb" data-a="Go" type="button" style="left:9px;top:9px">G</button><button class="core" id="c" type="button" aria-label="Open menu">+</button></div>'; }
  setup() {
    this.open = false; this.pop = this.spring(1, 500, 14);
    const orbs = [...this.root.querySelectorAll('.orb')];
    const dirs = [[-64, -18], [0, -64], [64, -18]];
    const draw = () => {
      this.$('#c').textContent = this.open ? '×' : '+';
      orbs.forEach((o, i) => { o.classList.toggle('on', this.open); o.style.transform = this.open ? \`translate(\${dirs[i][0]}px,\${dirs[i][1]}px)\` : 'translate(0,0) scale(.4)'; });
    };
    this.$('#c').addEventListener('click', () => {
      wake(this); this.open = !this.open; this.pop.v += 3;
      sfx(this.open ? 'pop' : 'swish', 0.75, this.open ? 1 : 1.15);
      this.ticks(this.W / 2, 43, 42, 7);
      if (this.open) { this.puff(this.W / 2 - 28, 66, -48, -12, 22); this.puff(this.W / 2 + 28, 66, 48, -12, 22); this.slamWord('ポン!', this.W / 2, 4, 54, { hold: 0.38 }); }
      else { this.lines(this.W / 2, 43, -1, 58); }
      draw(); this.emit('toggle', { open: this.open }); wake(this);
    });
    orbs.forEach((o) => o.addEventListener('click', () => {
      sfx('kira', 0.65, 1.1); this.star(this.W / 2, 8, 18); this.chips(this.W / 2, 26, 5, 0.7);
      this.slamWord('キラッ', this.W / 2, 2, 46, { hold: 0.36 });
      this.open = false; draw(); this.emit('pick', { action: o.dataset.a }); wake(this);
    }));
  }
  paint(g) {
    const cx = this.W / 2, cy = 43, r = 29 * this.pop.x;
    const p = slab(cx - r, cy - r, r * 2, r * 2, r);
    comicBox(g, p, 4.4);
    g.save(); g.clip(p); if (this.open) { g.fillStyle = ZImpact.accent; g.fill(p); } halftone(g, cx - r, cy - r, cx + r, cy + r, (x, y) => 0.45 * ((y - (cy - r)) / (r * 2))); g.restore();
    comicEdge(g, p);
    
  }
}
define('impact-fab', ImpactFab);`,
  },
  {
    id: 'undo-btn', tag: 'impact-undo-btn', name: 'Rewind Undo', cat: 'Actions & Stamps',
    word: 'シュッ', says: 'Rewind whoosh & reverse lines',
    sub: 'Rewinds the last step throwing backward speedlines and popping a chip.',
    demoHtml: '<impact-undo-btn></impact-undo-btn>',
    code: `
class ImpactUndoBtn extends CanvasStage {
  static css = \`:host{width:170px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:16px}\`;
  bleed = [220, 140, 220, 130];
  html() { return '<button type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg><span class="zi-lbl">Undo <span id="n">3</span></span></button>'; }
  setup() {
    this.left = 3; this.off = this.spring(4.2, 900, 32); this.sh = this.spring(0, 620, 18);
    this.$('button').addEventListener('click', () => {
      wake(this);
      if (this.left <= 0) this.left = 3; else this.left--;
      this.$('#n').textContent = this.left;
      this.sh.x = -14; this.sh.to = 0;
      sfx('whoosh', 0.72, 1.15);
      this.lines(10, 14, -1, 78);
      this.lines(4, 26, -1, 102);
      this.lines(16, 38, -1, 72);
      this.puff(this.W + 4, 42, 54, -14, 26);
      this.chips(this.W / 2, 18, 5, 0.72);
      this.slamWord('シュッ', this.W / 2, 4, 52, { dir: -1, from: [65, -24], hold: 0.32 });
      this.emit('undo', { remaining: this.left }); wake(this);
    });
  }
  paint(g) {
    const W = this.W, dx = this.sh.x, p = slab(dx, 0, W, 52, 16);
    comicBox(g, p, this.off.x);
    g.save(); g.clip(p); halftone(g, W * 0.5, 0, W, 52, (x, y) => 0.34 * (x / W + y / 52 - 0.85) * 2.2); g.restore();
    comicEdge(g, p);
     
  }
}
define('impact-undo-btn', ImpactUndoBtn);`,
  },
  {
    id: 'download', tag: 'impact-download', name: 'Drop Download', cat: 'Actions & Stamps',
    word: 'ドスン', says: 'Fill & drop completed stamp',
    sub: 'Animated download fill slamming down a ready chip at 100%.',
    demoHtml: '<impact-download></impact-download>',
    code: `
class ImpactDownload extends CanvasStage {
  static css = \`:host{width:210px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:grid;place-items:center}\`;
  bleed = [220, 180, 220, 150];
  html() { return '<button type="button"><span class="zi-lbl" id="tx"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg> Download</span></button>'; }
  setup() {
    this.p = 0; this.run = false; this.pop = this.spring(1, 460, 15); this.rope = new ElasticBand(this.W || 240, 24);
    this.$('button').addEventListener('click', () => {
      if (this.run) return;
      wake(this); this.run = true; this.p = 0; sfx('whoosh', 0.55, 0.9); wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) {
    if (!this.run) return this.rope.step(dt);
    this.p = Math.min(1, this.p + dt * 0.92);
    this.$('#tx').textContent = Math.round(this.p * 100) + '%';
    if ((this._gt = (this._gt || 0) + dt) > 0.22 && this.p < 0.95) { this._gt = 0; this.toss('go', this.W * this.p, 12, 24 + this.p * 20, rnd(-30, 30), -180, rnd(-2, 2), { life: 0.45, pop: true }); }
    if (this.p >= 1) {
      this.run = false; this.pop.v += 2.8; this.rope.dent(this.W / 2, 620, 46);
      this.$('#tx').textContent = 'Saved!';
      sfx('pinpon', 0.65, 1.05); this.star(this.W - 14, -4, 18);
      this.puff(-6, 48, -56, -16, 30); this.puff(this.W + 6, 48, 56, -16, 30);
      this.chips(this.W / 2, 46, 7, 0.75);
      this.slamWord('ドスン', this.W / 2, 6, 56, { bend: (x) => this.rope.at(x), hold: 0.48 });
      this.emit('complete', { saved: true });
      setTimeout(() => { if (!this.run) this.$('#tx').textContent = '\u2193 Download'; }, 1300);
    }
    return this.rope.step(dt) || this.run;
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 27); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 16, undefined, (x) => this.rope.at(x));
    comicBox(g, p, 4.4);
    if (this.p > 0.01) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fillRect(0, 0, W * this.p, 54); halftone(g, 0, 0, W * this.p, 54, (x, y) => 0.72 * (y / 54)); g.restore(); }
    comicEdge(g, p); g.restore();
     
  }
}
define('impact-download', ImpactDownload);`,
  },
  {
    id: 'share', tag: 'impact-share', name: 'Burst Share', cat: 'Actions & Stamps',
    word: 'バン!', says: 'BAN, share shockwave',
    sub: 'Shares URL with a punchy comic burst, star sparks & clipboard copy.',
    demoHtml: '<impact-share url="https://shikaui.vercel.app/z-impact/">Share Link</impact-share>',
    code: `
class ImpactShare extends CanvasStage {
  static css = \`:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 12px}\`;
  bleed = [220, 200, 220, 150];
  html() { return '<button type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg><span class="zi-lbl" id="tx"><slot>Share Link</slot></span></button>'; }
  setup() {
    this.pop = this.spring(1, 500, 14);
    this.$('button').addEventListener('click', async () => {
      wake(this);
      const url = this.attr('url', location.href);
      try { await navigator.clipboard.writeText(url); } catch {}
      this.pop.v += 3.2; sfx('pop', 0.75, 1.0); sfx('kira', 0.5, 1.2);
      this.ticks(this.W / 2, 26, 52, 7);
      this.star(14, -4, 18); this.star(this.W - 14, -6, 20);
      this.burst(this.W / 2, 26, 86);
      this.puff(-6, 42, -52, -16, 26); this.puff(this.W + 6, 42, 52, -16, 26);
      this.chips(this.W / 2, 8, 6, 0.8);
      this.slamWord('バン!', this.W / 2, 6, 62, { hold: 0.44 });
      const tx = this.$('#tx'); const old = tx.textContent; tx.textContent = 'Link Copied!';
      setTimeout(() => { tx.textContent = old; }, 1200);
      this.emit('share', { url }); wake(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16);
    comicBox(g, p, 4.4);
    g.save(); g.clip(p); halftone(g, W * 0.52, 0, W, 52, (x, y) => 0.36 * (x / W + y / 52 - 0.88) * 2.2); g.restore();
    comicEdge(g, p); g.restore();
    
  }
}
define('impact-share', ImpactShare);`,
  },
  {
    id: 'refresh', tag: 'impact-refresh', name: 'Spin Reload Disc', cat: 'Actions & Stamps',
    word: 'クルクル', says: 'Whip spin & chime reload',
    sub: 'Round comic refresh disc whipping 360 degrees with whoosh & chime.',
    demoHtml: '<impact-refresh></impact-refresh>',
    code: `
class ImpactRefresh extends CanvasStage {
  static css = \`:host{width:64px;height:64px}button{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font-size:26px;font-weight:900}\`;
  bleed = [150, 150, 150, 150];
  html() { return '<button type="button" aria-label="Reload"><span id="ic" style="display:inline-flex;transition:transform .48s cubic-bezier(.25,1.5,.4,1)"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></span></button>'; }
  setup() {
    this.rot = 0; this.pop = this.spring(1, 500, 14);
    this.$('button').addEventListener('click', () => {
      wake(this); this.rot += 360; this.$('#ic').style.transform = \`rotate(\${this.rot}deg)\`;
      this.pop.v += 3; sfx('swish', 0.72, 1.05); setTimeout(() => sfx('rin', 0.45, 1.2), 260);
      this.ticks(32, 32, 36, 8);
      this.star(56, 4, 16);
      this.puff(-2, 44, -42, -10, 20); this.puff(66, 44, 42, -10, 20);
      this.toss('ku', 14, 6, 30, -85, -240, -4, { life: 0.52, pop: true });
      this.toss('ru', 48, 6, 30, 85, -260, 4, { life: 0.55, pop: true });
      this.emit('refresh', { count: this.rot / 360 }); wake(this);
    });
  }
  paint(g) {
    const r = 30 * this.pop.x;
    const p = slab(32 - r, 32 - r, r * 2, r * 2, r);
    comicBox(g, p, 4.2); g.save(); g.clip(p); halftone(g, 2, 2, 62, 62, (x, y) => 0.42 * (y / 62)); g.restore(); comicEdge(g, p);
    
  }
}
define('impact-refresh', ImpactRefresh);`,
  },
  {
    id: 'bookmark', tag: 'impact-bookmark', name: 'Stamp Bookmark', cat: 'Actions & Stamps',
    word: 'ガチッ', says: 'GACHI, lock bookmark ribbon',
    sub: 'Toggles saved state dropping a yellow halftone bookmark slam.',
    demoHtml: '<impact-bookmark>Save Note</impact-bookmark>',
    code: `
class ImpactBookmark extends CanvasStage {
  static css = \`:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:16px}\`;
  bleed = [190, 170, 190, 130];
  html() { return '<button type="button" aria-pressed="false"><span class="zi-lbl" id="tx"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Save Note</span></button>'; }
  setup() {
    this.on = false; this.fill = this.spring(0, 260, 20); this.sq = this.spring(1, 520, 14);
    this.$('button').addEventListener('click', (e) => {
      wake(this); this.on = !this.on; this.fill.to = this.on ? 1 : 0; this.sq.x = 0.78;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      this.$('#tx').innerHTML = this.on ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="#0b0b0b" stroke="#0b0b0b" stroke-width="2.2" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Saved' : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Save Note';
      sfx(this.on ? 'switch' : 'drop', 0.7, this.on ? 0.95 : 1.15);
      if (this.on) { this.star(24, -4, 18); this.ticks(this.W / 2, 4, 36, 6); this.chips(this.W / 2, 4, 5, 0.65); this.puff(-4, 44, -44, -14, 22); this.puff(this.W + 4, 44, 44, -14, 22); this.slamWord('ガチッ', this.W / 2, 6, 54, { hold: 0.42 }); }
      else { this.slamWord('サッ', this.W / 2, 4, 46, { dir: -1, hold: 0.28 }); }
      this.emit('change', { saved: this.on }); wake(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(1 + (1 - this.sq.x) * 0.2, this.sq.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16);
    comicBox(g, p, 4.4);
    g.save(); g.clip(p);
    if (this.fill.x > 0.02) { g.fillStyle = ZImpact.accent; g.globalAlpha = clamp(this.fill.x); g.fill(p); g.globalAlpha = 1; halftone(g, 0, 0, W, 52, (x, y) => this.fill.x * 0.45 * (y / 52)); }
    else { halftone(g, W * 0.54, 0, W, 52, (x, y) => 0.34 * (x / W + y / 52 - 0.88) * 2.2); }
    g.restore();
    comicEdge(g, p); g.restore();
     
  }
}
define('impact-bookmark', ImpactBookmark);`,
  },
  {
    id: 'upvote', tag: 'impact-upvote', name: 'Rocket Upvote', cat: 'Actions & Stamps',
    word: 'ポコ', says: 'POKO, counter hops up',
    sub: 'Vote badge that bounces upward launching flying yellow ticks on each tap.',
    demoHtml: '<impact-upvote value="42"></impact-upvote>',
    code: `
class ImpactUpvote extends CanvasStage {
  static css = \`:host{width:136px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;font-variant-numeric:tabular-nums}\`;
  bleed = [150, 170, 150, 120];
  html() { return '<button type="button" aria-pressed="false"><span class="zi-lbl"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l9 14H3z"/></svg> <span id="n">42</span></span></button>'; }
  setup() {
    this.on = false; this.n = Number(this.attr('value', 42)); this.$('#n').textContent = this.n;
    this.hop = this.spring(0, 560, 15);
    this.$('button').addEventListener('click', (e) => {
      wake(this); this.on = !this.on; this.n += this.on ? 1 : -1;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      this.$('#n').textContent = this.n;
      this.hop.v = this.on ? -280 : 120;
      sfx(this.on ? 'poko' : 'drop', 0.72, this.on ? 1.1 : 0.9);
      if (this.on) { this.star(this.W / 2, -14, 16); this.ticks(this.W / 2, 4, 34, 6); this.puff(12, 6, -42, -14, 20); this.puff(this.W - 12, 6, 42, -14, 20); this.slamWord('ポコ', this.W / 2, 2, 48, { hold: 0.36 }); }
      else { this.toss('pe', this.W / 2, 44, 32, -40, 120, -2, { life: 0.45, pop: true }); }
      this.emit('vote', { count: this.n, voted: this.on }); wake(this);
    });
  }
  paint(g) {
    const W = this.W, dy = this.hop.x * 0.08;
    const p = slab(0, dy, W, 52, 16);
    comicBox(g, p, 4.2);
    if (this.on) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 0, W, 52, (x, y) => 0.48 * (y / 52)); g.restore(); }
    comicEdge(g, p); 
  }
}
define('impact-upvote', ImpactUpvote);`,
  },
  {
    id: 'search', tag: 'impact-search', name: 'Comic Search Bar', cat: 'Forms & Inputs',
    word: 'カタカタ', says: 'Clatter keys & slam clear',
    sub: 'Search input showing live match count and slamming clear key.',
    demoHtml: '<impact-search placeholder="Find a comic control..."></impact-search>',
    code: `
class ImpactSearch extends CanvasStage {
  static css = \`:host{width:290px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:36px 1fr 40px;align-items:center;height:52px;padding:0 6px}input{height:40px;font-size:15px;font-weight:700;padding:0 4px}.cl{width:34px;height:34px;border-radius:50%;font-weight:900;font-size:16px}.cl[hidden]{display:none}\`;
  bleed = [160, 140, 160, 120];
  html() { return '<div class="row"><span style="display:grid;place-items:center"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></span><input type="search" id="q" placeholder="' + esc(this.attr('placeholder', 'Search...')) + '"><button class="cl" id="cl" type="button" hidden>&#215;</button></div>'; }
  setup() {
    this.rope = new ElasticBand(this.W || 240, 24);
    const q = this.$('#q'), cl = this.$('#cl');
    q.addEventListener('input', () => {
      wake(this); cl.hidden = !q.value; const cx = 40 + Math.min(200, q.value.length * 14);
      this.rope.dent(cx, 280, 28);
      this.toss((this._a = (this._a || 0) + 1) & 1 ? 'ka' : 'ta', cx, 10, 28, rnd(-65, 65), -240, rnd(-2.5, 2.5), { life: 0.48, pop: true });
      this.ticks(cx, 4, 12, 4, 10);
      sfx('key', 0.45, rnd(0.95, 1.15)); this.emit('input', { value: q.value }); wake(this);
    });
    cl.addEventListener('click', () => {
      q.value = ''; cl.hidden = true; q.focus(); this.rope.dent(this.W - 20, 520, 36);
      this.lines(this.W - 16, 18, 1, 78); this.lines(this.W - 10, 34, 1, 66);
      sfx('swish', 0.65, 1.2); this.chips(this.W/2, 20, 5, 0.7);
      this.slamWord('サッ', this.W - 44, 4, 48, { hold: 0.32 });
      this.emit('input', { value: '' }); wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x));
    comicBox(g, p, 4.2);
    g.save(); g.clip(p); halftone(g, W * 0.62, 0, W, 52, (x, y) => 0.34 * (x / W + y / 52 - 0.92) * 2.2); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-search', ImpactSearch);`,
  },
  {
    id: 'password', tag: 'impact-password', name: 'Shutter Password', cat: 'Forms & Inputs',
    word: 'パカッ', says: 'Peek shutter snaps open',
    sub: 'Password box with a hinged eye-shutter snapping open to reveal secrets.',
    demoHtml: '<impact-password></impact-password>',
    code: `
class ImpactPassword extends CanvasStage {
  static css = \`:host{width:280px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:1fr 64px;align-items:center;height:52px;padding:0 8px 0 14px}input{font-size:16px;font-weight:700;height:40px}.ey{font-size:13px;font-weight:800;padding:6px 8px;border:2.4px solid \${INK};border-radius:10px;background:\${PAPER}}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="row"><input type="password" id="pw" value="impact9000" aria-label="Password"><button class="ey" id="ey" type="button">Show</button></div>'; }
  setup() {
    this.show = false; this.sh = this.spring(0, 520, 16);
    this.$('#ey').addEventListener('click', () => {
      wake(this); this.show = !this.show; this.$('#pw').type = this.show ? 'text' : 'password';
      this.$('#ey').textContent = this.show ? 'Hide' : 'Show';
      this.$('#ey').style.background = this.show ? ZImpact.accent : PAPER;
      this.sh.x = 6; this.sh.to = 0; sfx('paka', 0.65, this.show ? 1.15 : 0.9);
      this.ticks(this.W - 36, 26, 26, 7);
      this.puff(this.W + 4, 44, 46, -12, 22);
      this.slamWord(this.show ? 'パカッ' : 'パタン', this.W - 60, 4, 48, { hold: 0.36 });
      this.emit('toggle', { visible: this.show }); wake(this);
    });
  }
  paint(g) {
    const W = this.W, p = slab(0, this.sh.x * 0.4, W, 52, 16);
    comicBox(g, p, 4.2); if (this.show) { g.save(); g.clip(p); halftone(g, 0, 0, W, 52, (x, y) => 0.32 * (x / W)); g.restore(); } comicEdge(g, p);
    
  }
}
define('impact-password', ImpactPassword);`,
  },
  {
    id: 'textarea', tag: 'impact-textarea', name: 'Impact Note Pad', cat: 'Forms & Inputs',
    word: 'カタカタ', says: 'Keys bounce the pad frame',
    sub: 'Multi-line manga note box whose border shakes as you type faster.',
    demoHtml: '<impact-textarea></impact-textarea>',
    code: `
class ImpactTextarea extends CanvasStage {
  static css = \`:host{width:290px;height:108px}textarea{position:relative;z-index:2;width:100%;height:78px;padding:12px 14px 4px;border:0;background:transparent;font:700 14.5px/1.35 \${FONT};resize:none;outline:none}.cnt{position:relative;z-index:2;text-align:right;font-size:12px;font-weight:800;padding:2px 14px 6px;color:#555}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<textarea id="ta" placeholder="Write impact notes...">Drop manga SFX here!</textarea><div class="cnt" id="cn">20 / 160</div>'; }
  setup() {
    this.rope = new ElasticBand(this.W || 240, 24);
    const ta = this.$('#ta'), cn = this.$('#cn');
    ta.addEventListener('input', () => {
      wake(this); const n = ta.value.length; cn.textContent = n + ' / 160';
      const hx = 24 + (n * 19) % Math.max(40, this.W - 48);
      this.rope.dent(hx, 260, 34); sfx('key', 0.42, rnd(0.92, 1.15));
      this.toss(n % 2 ? 'ka' : 'ta', hx, 8, 26 + Math.min(18, n * 0.6), rnd(-70, 70), -250, rnd(-2.8, 2.8), { life: 0.52, pop: true });
      this.ticks(hx, 4, 12, 4, 10);
      this.emit('input', { length: n }); wake(this);
    });
  }
  sized() { this.rope.span(this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 108, 16, (x) => this.rope.at(x));
    comicBox(g, p, 4.4); comicEdge(g, p);
  }
}
define('impact-textarea', ImpactTextarea);`,
  },
  {
    id: 'otp', tag: 'impact-otp', name: '4-Box OTP Slam', cat: 'Forms & Inputs',
    word: 'ジャーン!', says: '1234 bursts gold, wrong drops',
    sub: 'Four chunky digit slots checking code 1234 with shake or chime burst.',
    demoHtml: '<impact-otp code="1234"></impact-otp>',
    code: `
class ImpactOtp extends CanvasStage {
  static css = \`:host{width:236px;height:86px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;height:54px}.row input{width:100%;height:54px;text-align:center;font:900 22px/1 \${FONT}}.ost{position:relative;z-index:2;text-align:center;font-size:12.5px;font-weight:800;margin-top:12px;color:#555}\`;
  bleed = [180, 170, 180, 150];
  html() { return '<div class="row">' + [0,1,2,3].map((i) => '<input maxlength="1" inputmode="numeric" aria-label="Digit ' + (i+1) + '">').join('') + '</div><div class="ost" id="st">Try 1234</div>'; }
  setup() {
    this.ok = false; this.bad = 0; this.ins = [...this.root.querySelectorAll('input')];
    const check = () => {
      const code = this.ins.map((x) => x.value).join('');
      if (code.length < 4) return;
      if (code === this.attr('code', '1234')) {
        this.ok = true; this.$('#st').textContent = 'UNLOCKED!';
        sfx('jan', 0.8, 1); sfx('pinpon', 0.7, 1.05);
        this.burst(this.W / 2, 27, 88); this.star(16, -4, 18); this.star(this.W - 16, -4, 18);
        this.puff(-6, 42, -52, -14, 28); this.puff(this.W + 6, 42, 52, -14, 28);
        this.chips(this.W / 2, 8, 7, 0.82);
        this.slamWord('ジャーン!', this.W / 2, 4, 58, { hold: 0.5 });
        this.emit('unlock', { code });
      } else {
        this.ok = false; this.bad = 0.5; this.$('#st').textContent = 'Wrong code!';
        sfx('buzz', 0.7, 1); this.chips(this.W / 2, 52, 7, 0.68);
        this.slamWord('ブブー!', this.W / 2, 4, 52, { hold: 0.42 });
        setTimeout(() => { this.ins.forEach((x) => x.value = ''); this.ins[0].focus(); }, 420);
        this.emit('error', { code });
      }
      wake(this);
    };
    this.ins.forEach((el, i) => el.addEventListener('input', () => {
      wake(this); el.value = el.value.replace(/[^0-9]/g, '').slice(0, 1);
      sfx('key', 0.55, 0.95 + i * 0.08);
      if (el.value) { this.toss(i % 2 ? 'po' : 'pi', 28 + i * 58, 6, 28, rnd(-40, 40), -210, rnd(-2.2, 2.2), { life: 0.45, pop: true }); this.ticks(28 + i * 58, 4, 16, 4, 10); }
      if (el.value && this.ins[i + 1]) this.ins[i + 1].focus();
      check(); wake(this);
    }));
  }
  step(dt) { if (this.bad > 0) this.bad = Math.max(0, this.bad - dt); return this.bad > 0; }
  paint(g) {
    const W = this.W, bw = (W - 30) / 4, sx = this.bad > 0 ? Math.sin(ZImpact.clock * 85) * 6 : 0;
    for (let i = 0; i < 4; i++) {
      const p = slab(i * (bw + 10) + sx, 0, bw, 54, 12);
      comicBox(g, p, 3.8);
      if (this.ok) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, 0, W, 54, (x, y) => 0.45 * (y / 54)); g.restore(); }
      comicEdge(g, p);
    }
     
  }
}
define('impact-otp', ImpactOtp);`,
  },
  {
    id: 'tags', tag: 'impact-tags', name: 'Stamp Tag Box', cat: 'Forms & Inputs',
    word: 'バン!', says: 'Press Enter to stamp tags',
    sub: 'Interactive chip field — press Enter to stamp a tag, click to flick off.',
    demoHtml: '<impact-tags></impact-tags>',
    code: `
class ImpactTags extends CanvasStage {
  static css = \`:host{width:300px;min-height:56px}.wrap{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;align-items:center}.tg{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border:2.4px solid \${INK};border-radius:999px;background:\${ZImpact.accent};font-size:13px;font-weight:800;cursor:pointer}.wrap input{flex:1;min-width:72px;font-size:14px;font-weight:700}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="wrap" id="w"><input id="in" placeholder="Add tag + Enter"></div>'; }
  setup() {
    this.tags = ['comic', 'sfx'];
    const w = this.$('#w'), inp = this.$('#in');
    const draw = () => {
      w.querySelectorAll('.tg').forEach((n) => n.remove());
      this.tags.forEach((t, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tg'; b.textContent = t + ' \u00d7';
        b.style.background = ZImpact.accent;
        b.onclick = () => { wake(this); this.tags.splice(i, 1); sfx('swish', 0.6, 1.2); this.chips(60 + i * 44, 18, 4, 0.65); this.puff(60 + i * 44, 12, 30, -14, 18); this.slamWord('サッ', 60 + i * 44, 2, 42, { hold: 0.28 }); draw(); this.emit('change', { tags: this.tags }); wake(this); };
        w.insertBefore(b, inp);
      });
      requestAnimationFrame(() => { this._size?.(); wake(this); });
    };
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim()) {
        e.preventDefault(); wake(this); this.tags.push(inp.value.trim().slice(0, 14)); inp.value = '';
        sfx('don', 0.55, 1.2); this.ticks(this.W / 2, 0, 32, 7); this.chips(this.W / 2, 2, 4, 0.6); this.slamWord('バン!', this.W / 2, 2, 52, { hold: 0.38 }); draw(); this.emit('change', { tags: this.tags }); wake(this);
      }
    });
    draw();
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(54, this.H), 16); comicBox(g, p, 4.2); comicEdge(g, p);   }
}
define('impact-tags', ImpactTags);`,
  },
  {
    id: 'radio', tag: 'impact-radio', name: 'Slam Radio Stack', cat: 'Forms & Inputs',
    word: 'カチッ', says: 'Ink dot slams selected choice',
    sub: 'Three-option radio stack with halftone dot bounce and crisp click.',
    demoHtml: '<impact-radio></impact-radio>',
    code: `
class ImpactRadio extends CanvasStage {
  static css = \`:host{width:220px;height:126px}.ls{position:relative;z-index:2;display:grid;gap:6px}.op{display:flex;align-items:center;gap:12px;height:36px;padding-left:44px;font-weight:800;font-size:15px;text-align:left}\`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="ls">' + ['Manga Ink','Speed Lines','Halftone'].map((t, i) => '<button class="op" type="button" data-i="' + i + '" role="radio">' + t + '</button>').join('') + '</div>'; }
  setup() {
    this.sel = 0; this.y = this.spring(18, 420, 22); this.sq = this.spring(1, 560, 14);
    this.root.querySelectorAll('.op').forEach((b) => b.addEventListener('click', () => {
      wake(this); this.sel = Number(b.dataset.i); this.y.to = 18 + this.sel * 42; this.sq.x = 0.65;
      sfx('switch', 0.65, 1.05 + this.sel * 0.08);
      this.ticks(18, 18 + this.sel * 42, 24, 7);
      this.puff(-6, 18 + this.sel * 42, -38, -10, 18);
      this.slamWord('カチッ', 118, 6 + this.sel * 28, 44, { hold: 0.34 });
      this.emit('change', { value: this.sel, label: b.textContent }); wake(this);
    }));
  }
  paint(g) {
    for (let i = 0; i < 3; i++) {
      const cy = 18 + i * 42, p = slab(3, cy - 14, 28, 28, 14);
      comicBox(g, p, i === this.sel ? 3.2 : 1.6);
      if (i === this.sel) { g.save(); g.clip(p); halftone(g, 3, cy - 14, 31, cy + 14, (x, y) => 0.65 * (y / (cy + 14))); g.restore(); }
      comicEdge(g, p);
    }
    const ry = this.y.x, s = this.sq.x;
    g.save(); g.translate(17, ry); g.scale(1 + (1 - s) * 0.4, s); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 7.5, 0, TAU); g.fill(); g.restore();
    
  }
}
define('impact-radio', ImpactRadio);`,
  },
  {
    id: 'switch-group', tag: 'impact-switch-group', name: 'Switch Panel', cat: 'Forms & Inputs',
    word: 'カチカチ', says: 'Compact 3-row quick settings',
    sub: 'Tactile settings panel flipping halftone toggle pills with audio clicks.',
    demoHtml: '<impact-switch-group></impact-switch-group>',
    code: `
class ImpactSwitchGroup extends CanvasStage {
  static css = \`:host{width:260px;height:132px}.rows{position:relative;z-index:2;display:grid;gap:6px;padding:12px 14px}.rw{display:flex;justify-content:space-between;align-items:center;height:30px;font-weight:800;font-size:14.5px}.sw{width:54px;height:26px;border-radius:999px;border:2.6px solid \${INK};background:\${PAPER};position:relative;transition:background .15s}.sw i{position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:\${INK};transition:transform .2s cubic-bezier(.25,1.5,.4,1)}.sw.on i{transform:translateX(26px)}\`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="rows">' + [['Shake FX',true],['Halftone',true],['Sound',false]].map(([l,v],i) => '<div class="rw"><span>' + l + '</span><button class="sw' + (v?' on':'') + '" type="button" data-i="' + i + '" aria-pressed="' + v + '"><i></i></button></div>').join('') + '</div>'; }
  setup() {
    this.state = [true, true, false];
    const btns = [...this.root.querySelectorAll('.sw')];
    const sync = () => btns.forEach((b, i) => { b.classList.toggle('on', this.state[i]); b.style.background = this.state[i] ? ZImpact.accent : PAPER; });
    btns.forEach((b, i) => b.addEventListener('click', () => {
      wake(this); this.state[i] = !this.state[i]; sync();
      sfx('switch', 0.65, this.state[i] ? 1.1 : 0.85);
      this.ticks(this.W - 34, 24 + i * 36, 22, 5, 11);
      this.slamWord(this.state[i] ? 'カチッ' : 'ポコ', this.W - 44, 12 + i * 28, 42, { hold: 0.3 });
      this.emit('change', { index: i, on: this.state[i] }); wake(this);
    }));
    sync();
  }
  paint(g) { const p = slab(0, 0, this.W, 132, 18); comicBox(g, p, 4.4); comicEdge(g, p); }
}
define('impact-switch-group', ImpactSwitchGroup);`,
  },
  {
    id: 'segmented', tag: 'impact-segmented', name: 'Dash Segmented', cat: 'Forms & Inputs',
    word: 'シュッ', says: 'Yellow pill rockets to choice',
    sub: 'Three-option capsule where a hard halftone pill slams to the active tab.',
    demoHtml: '<impact-segmented></impact-segmented>',
    code: `
class ImpactSegmented extends CanvasStage {
  static css = \`:host{width:270px;height:48px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(3,1fr);height:48px}.row button{font-weight:800;font-size:14.5px}\`;
  bleed = [160, 120, 160, 120];
  html() { return '<div class="row">' + ['Low','Med','Max'].map((t,i) => '<button type="button" data-i="' + i + '">' + t + '</button>').join('') + '</div>'; }
  setup() {
    this.i = 1; this.x = this.spring(90, 420, 22);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); const n = Number(b.dataset.i); const dir = n > this.i ? 1 : -1;
      this.i = n; this.x.to = n * (this.W / 3);
      sfx('swish', 0.65, 1 + n * 0.08);
      const tx = this.x.to + this.W / 6;
      this.lines(tx - dir * 24, 14, dir, 74); this.lines(tx - dir * 16, 24, dir, 96); this.lines(tx - dir * 24, 34, dir, 70);
      this.ticks(tx, 24, 28, 5, 11);
      this.slamWord('シュッ', tx, 2, 48, { dir, from: [-dir * 45, -18], hold: 0.32 });
      this.emit('change', { index: n, label: b.textContent }); wake(this);
    }));
  }
  sized() { this.x.to = this.i * (this.W / 3); }
  paint(g) {
    const W = this.W, sw = W / 3, p = slab(0, 0, W, 48, 16);
    comicBox(g, p, 4.2);
    const pill = slab(this.x.x + 4, 4, sw - 8, 40, 12);
    g.fillStyle = ZImpact.accent; g.fill(pill); g.save(); g.clip(pill); halftone(g, this.x.x, 4, this.x.x + sw, 44, (x, y) => 0.45 * (y / 44)); g.restore(); comicEdge(g, pill, 2.5);
    comicEdge(g, p); 
  }
}
define('impact-segmented', ImpactSegmented);`,
  },
  {
    id: 'date-pill', tag: 'impact-date-pill', name: 'Flip Date Pill', cat: 'Forms & Inputs',
    word: 'カチッ', says: 'Day stepper with crisp flip click',
    sub: 'Steps dates backward/forward with a snappy comic card bounce.',
    demoHtml: '<impact-date-pill></impact-date-pill>',
    code: `
class ImpactDatePill extends CanvasStage {
  static css = \`:host{width:240px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:46px 1fr 46px;align-items:center;height:52px;text-align:center;font-weight:900;font-size:15px}.row button{height:48px;font-size:20px;font-weight:900}\`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="row"><button id="p" type="button" aria-label="Prev day">&lsaquo;</button><span id="lb">Dec 25, 2026</span><button id="n" type="button" aria-label="Next day">&rsaquo;</button></div>'; }
  setup() {
    this.dt = new Date(2026, 11, 25); this.hop = this.spring(0, 560, 16);
    const fmt = () => this.dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const bump = (dir) => {
      wake(this); this.dt.setDate(this.dt.getDate() + dir); this.$('#lb').textContent = fmt();
      this.hop.v = dir * 140; sfx('tick', 0.75, dir > 0 ? 1.15 : 0.9);
      this.lines(dir > 0 ? this.W + 10 : -10, 26, dir, 64);
      this.ticks(this.W / 2, 26, 30, 5, 11);
      this.slamWord('カチッ', this.W / 2, 4, 46, { dir, hold: 0.3 });
      this.emit('change', { date: fmt() }); wake(this);
    };
    this.$('#p').onclick = () => bump(-1); this.$('#n').onclick = () => bump(1);
  }
  paint(g) { const p = slab(this.hop.x * 0.04, 0, this.W, 52, 16); comicBox(g, p, 4.2); comicEdge(g, p); }
}
define('impact-date-pill', ImpactDatePill);`,
  },
  {
    id: 'color-swatch', tag: 'impact-color-swatch', name: 'Second-Ink Swapper', cat: 'Forms & Inputs',
    word: 'ドン!', says: 'Re-inks every Impact control live',
    sub: 'Switches the global second-ink accent across all controls on the page.',
    demoHtml: '<impact-color-swatch></impact-color-swatch>',
    code: `
class ImpactColorSwatch extends CanvasStage {
  static css = \`:host{width:272px;height:56px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:10px;height:56px}.sw{width:34px;height:34px;border-radius:50%;border:3px solid \${INK};box-shadow:2.5px 2.5px 0 \${INK};transition:transform .16s cubic-bezier(.25,1.5,.4,1)}.sw.on{transform:translateY(-5px) scale(1.12)}\`;
  bleed = [150, 140, 150, 120];
  html() {
    const cols = ['#FFD900','#FF5A36','#FF4095','#38BDF8','#22C55E','#A855F7'];
    return '<div class="row">' + cols.map((c,i) => '<button class="sw' + (i===0?' on':'') + '" type="button" data-c="' + c + '" style="background:' + c + '" aria-label="Accent ' + c + '"></button>').join('') + '</div>';
  }
  setup() {
    const sws = [...this.root.querySelectorAll('.sw')];
    sws.forEach((b) => b.addEventListener('click', () => {
      wake(this); const c = b.dataset.c;
      ZImpact.accent = c;
      sws.forEach((x) => x.classList.toggle('on', x === b));
      sfx('don', 0.65, 1.15);
      this.burst(b.offsetLeft + 17, 28, 72);
      this.star(b.offsetLeft + 17, -4, 19);
      this.puff(-6, 46, -48, -14, 24); this.puff(this.W + 6, 46, 48, -14, 24);
      this.chips(b.offsetLeft + 17, 10, 5, 0.78);
      this.slamWord('ドン!', this.W / 2, 4, 58, { hold: 0.42 });
      // Wake every active Impact control to repaint with the new second ink!
      if (ZImpact.live) document.querySelectorAll('*').forEach((el) => { if (el._render && el.cv) wake(el); });
      window.dispatchEvent(new CustomEvent('impact-ink', { detail: { color: c } }));
      this.emit('change', { color: c }); wake(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, 56, 18); comicBox(g, p, 4.2); comicEdge(g, p);  }
}
define('impact-color-swatch', ImpactColorSwatch);`,
  },
  {
    id: 'meter', tag: 'impact-meter', name: 'Block Power Meter', cat: 'Meters & Gauges',
    word: 'カチッ', says: '8 chunky halftone level blocks',
    sub: 'Interactive 8-block gauge — click any bar to slam levels upward.',
    demoHtml: '<impact-meter value="5"></impact-meter>',
    code: `
class ImpactMeter extends CanvasStage {
  static css = \`:host{width:260px;height:54px}.hit{position:relative;z-index:2;display:grid;grid-template-columns:repeat(8,1fr);gap:5px;height:40px;margin-top:7px}.hit button{height:100%}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="hit">' + Array.from({length:8},(_,i)=>'<button type="button" data-n="'+(i+1)+'" aria-label="Level '+(i+1)+'"></button>').join('') + '</div>'; }
  setup() {
    this.v = Number(this.attr('value', 5)); this.pop = this.spring(1, 500, 14);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(this); this.v = Number(b.dataset.n); this.pop.v += 2.2;
      sfx('tick', 0.65, 0.8 + this.v * 0.08);
      const bx = (this.v - 0.5) * (this.W / 8);
      this.ticks(bx, 20, 22, 5, 10); this.chips(bx, 18, 3, 0.55);
      if (this.v === 8) { sfx('boom', 0.65, 1.15); this.burst(this.W - 22, 18, 78); this.star(this.W - 14, 2, 20); this.slamWord('ドーン', this.W / 2, 4, 56, { hold: 0.44 }); }
      else { this.slamWord('カチッ', bx, 6, 42, { hold: 0.3 }); }
      this.emit('change', { value: this.v }); wake(this);
    }));
  }
  paint(g) {
    const W = this.W, bw = (W - 35) / 8;
    for (let i = 0; i < 8; i++) {
      const h = 22 + i * 3.2, y = 48 - h, on = i < this.v;
      const p = slab(i * (bw + 5), y, bw, h, 5);
      comicBox(g, p, on ? 3.5 : 1.5);
      if (on) { g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fill(p); halftone(g, 0, y, W, 48, (x, yy) => 0.55 * (yy / 48)); g.restore(); }
      comicEdge(g, p, 2.6);
    }
    
  }
}
define('impact-meter', ImpactMeter);`,
  },
  {
    id: 'speedometer', tag: 'impact-speedometer', name: 'Redline Gauge', cat: 'Meters & Gauges',
    word: 'ブーン', says: 'Manga dial needle climbs to redline',
    sub: 'Tap to rev the needle higher until it sparks and shakes at max.',
    demoHtml: '<impact-speedometer></impact-speedometer>',
    code: `
class ImpactSpeedometer extends CanvasStage {
  static css = \`:host{width:190px;height:118px}button{position:absolute;inset:0;z-index:2;font-size:12px;font-weight:800;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px}\`;
  bleed = [160, 140, 160, 120];
  html() { return '<button type="button"><span id="lb">Tap to Rev!</span></button>'; }
  setup() {
    this.pct = 0.25; this.ang = this.spring(-Math.PI + 0.25 * Math.PI, 260, 12);
    this.$('button').addEventListener('click', () => {
      wake(this); this.pct = this.pct >= 1 ? 0.15 : Math.min(1, this.pct + 0.22);
      this.ang.to = -Math.PI + this.pct * Math.PI;
      this.$('#lb').textContent = Math.round(this.pct * 100) + ' MPH';
      sfx(this.pct >= 0.95 ? 'boom' : 'whoosh', 0.65, 0.8 + this.pct * 0.6);
      this.lines(95, 28, 1, 56);
      if (this.pct >= 0.95) { this.shake = 0.8; this.burst(95, 48, 84); this.star(162, 20, 20); this.puff(12, 92, -46, -14, 24); this.puff(178, 92, 46, -14, 24); this.chips(95, 18, 7, 0.8); this.slamWord('ドン!', 95, 6, 62, { hold: 0.46 }); }
      else { this.slamWord('ブーン', 95, 6, 46, { hold: 0.34 }); }
      this.emit('change', { speed: Math.round(this.pct * 100) }); wake(this);
    });
  }
  paint(g) {
    const cx = 95, cy = 92, r = 68;
    const bg = slab(12, 8, 166, 98, 22); comicBox(g, bg, 4.4); comicEdge(g, bg);
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, 0); g.strokeStyle = '#d4cec6'; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, this.ang.x); g.strokeStyle = ZImpact.accent; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke();
    const nx = cx + Math.cos(this.ang.x) * (r - 12), ny = cy + Math.sin(this.ang.x) * (r - 12);
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(nx, ny); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke();
    g.beginPath(); g.arc(cx, cy, 8, 0, TAU); g.fillStyle = INK; g.fill();
    
  }
}
define('impact-speedometer', ImpactSpeedometer);`,
  },
  {
    id: 'battery', tag: 'impact-battery', name: 'Charge Battery', cat: 'Meters & Gauges',
    word: 'ピーン', says: 'Chimes & sparks at 100% full',
    sub: 'Tap to step charge 0% -> 100% with electric yellow halftone sparks.',
    demoHtml: '<impact-battery value="60"></impact-battery>',
    code: `
class ImpactBattery extends CanvasStage {
  static css = \`:host{width:200px;height:56px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:15px}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="zl-lbl" id="tx">60%</span></button>'; }
  setup() {
    this.v = Number(this.attr('value', 60)); this.fv = this.spring(this.v, 220, 18);
    this.$('button').addEventListener('click', () => {
      wake(this); this.v = this.v >= 100 ? 20 : this.v + 20; this.fv.to = this.v;
      this.$('#tx').textContent = this.v + '%';
      sfx(this.v === 100 ? 'pinpon' : 'pop', 0.65, 0.8 + this.v / 250);
      this.ticks(this.W - 22, 26, 26, 5, 12);
      if (this.v === 100) { this.burst(this.W / 2, 26, 82); this.star(this.W - 8, -2, 22); this.chips(this.W / 2, 4, 6, 0.78); this.puff(-6, 46, -46, -14, 24); this.puff(this.W + 6, 46, 46, -14, 24); this.slamWord('ジャーン!', this.W / 2, 4, 56, { hold: 0.48 }); }
      else { this.slamWord('ピーン', this.W / 2, 4, 46, { hold: 0.34 }); }
      this.emit('change', { charge: this.v }); wake(this);
    });
  }
  paint(g) {
    const p = slab(0, 4, this.W - 14, 48, 12); comicBox(g, p, 4.2);
    const tip = slab(this.W - 13, 18, 10, 20, 4); g.fillStyle = INK; g.fill(tip);
    g.save(); g.clip(p); g.fillStyle = ZImpact.accent; g.fillRect(0, 4, (this.W - 14) * clamp(this.fv.x / 100), 48);
    halftone(g, 0, 4, (this.W - 14) * clamp(this.fv.x / 100), 52, (x, y) => 0.55 * (y / 52)); g.restore();
    comicEdge(g, p); 
  }
}
define('impact-battery', ImpactBattery);`,
  },
  {
    id: 'equalizer', tag: 'impact-equalizer', name: 'Bouncing EQ', cat: 'Meters & Gauges',
    word: 'ボイーン', says: '5 animated comic EQ sliders',
    sub: 'Tap to toggle bouncing halftone equalizer bars dancing on audio.',
    demoHtml: '<impact-equalizer></impact-equalizer>',
    code: `
class ImpactEqualizer extends CanvasStage {
  static css = \`:host{width:200px;height:78px}button{position:absolute;inset:0;z-index:2}\`;
  bleed = [120, 100, 120, 100];
  html() { return '<button type="button" aria-label="Toggle equalizer"></button>'; }
  setup() {
    this.on = true; this.h = [34, 52, 42, 60, 28]; this.ph = 0;
    this.$('button').addEventListener('click', () => { wake(this); this.on = !this.on; sfx('switch', 0.6, this.on ? 1.1 : 0.85); this.ticks(this.W / 2, 24, 34, 6); this.puff(-4, 64, -44, -14, 22); this.puff(this.W + 4, 64, 44, -14, 22); this.slamWord(this.on ? 'ビヨン' : 'サッ', this.W / 2, 6, 48, { hold: 0.36 }); this.emit('toggle', { active: this.on }); wake(this); });
  }
  step(dt) {
    if (this.on) { this.ph += dt * 7; this.h = this.h.map((_, i) => 18 + Math.abs(Math.sin(this.ph + i * 0.9)) * 46); }
    return this.on;
  }
  paint(g) {
    const bw = 28;
    this.h.forEach((h, i) => {
      const x = 14 + i * 36, p = slab(x, 70 - h, bw, h, 6);
      comicBox(g, p, 3.4); g.save(); g.clip(p); g.fillStyle = i % 2 ? ZImpact.accent : PAPER; g.fill(p); halftone(g, x, 70 - h, x + bw, 70, (xx, yy) => 0.55 * (yy / 70)); g.restore(); comicEdge(g, p, 2.6);
    });
  }
}
define('impact-equalizer', ImpactEqualizer);`,
  },
  {
    id: 'pitch-pad', tag: 'impact-pitch-pad', name: 'XY Synth Pad', cat: 'Meters & Gauges',
    word: 'ピーン', says: 'Drag anywhere for pitch & spark',
    sub: '2D halftone touch pad moving a crosshair and firing pitch chimes.',
    demoHtml: '<impact-pitch-pad></impact-pitch-pad>',
    code: `
class ImpactPitchPad extends CanvasStage {
  static css = \`:host{width:230px;height:110px}.pad{position:absolute;inset:0;z-index:2;touch-action:none;cursor:crosshair}\`;
  bleed = [120, 120, 120, 100];
  html() { return '<div class="pad" id="pad" role="slider" tabindex="0" aria-label="XY Synth Pad" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"></div>'; }
  setup() {
    this.px = 0.5; this.py = 0.45; this.drag = false;
    const set = (e) => {
      const r = this.getBoundingClientRect();
      this.px = clamp((e.clientX - r.left) / r.width); this.py = clamp((e.clientY - r.top) / r.height);
      sfx('pop', 0.45, 0.7 + this.px * 0.9);
      if ((this._pt = (this._pt || 0) + 1) % 3 === 1) { this.star(this.px * this.W, this.py * 110, 16); this.arcs(this.px * this.W, this.py * 110, 22, 20); this.toss(this.px > 0.5 ? 'pi' : 'po', this.px * this.W, Math.max(8, this.py * 110 - 16), 28, rnd(-45, 45), -190, rnd(-2.5, 2.5), { life: 0.46, pop: true }); }
      this.emit('change', { x: +this.px.toFixed(2), y: +this.py.toFixed(2) }); wake(this);
    };
    const pd = this.$('#pad');
    pd.addEventListener('pointerdown', (e) => { wake(this); this.drag = true; pd.setPointerCapture(e.pointerId); set(e); });
    pd.addEventListener('pointermove', (e) => { if (this.drag) set(e); });
    pd.addEventListener('pointerup', () => { this.drag = false; });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 110, 16); comicBox(g, p, 4.4);
    g.save(); g.clip(p); halftone(g, 0, 0, W, 110, (x, y) => 0.42 * (1 - Math.hypot(x / W - this.px, y / 110 - this.py))); g.restore();
    const cx = this.px * W, cy = this.py * 110;
    g.strokeStyle = INK; g.lineWidth = 2; g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(cx, 6); g.lineTo(cx, 104); g.moveTo(6, cy); g.lineTo(W - 6, cy); g.stroke(); g.setLineDash([]);
    const dot = slab(cx - 10, cy - 10, 20, 20, 10); g.fillStyle = ZImpact.accent; g.fill(dot); comicEdge(g, dot, 2.8);
    comicEdge(g, p); 
  }
}
define('impact-pitch-pad', ImpactPitchPad);`,
  },
];
