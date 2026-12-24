// ShikaUI Z-Loud Vol. 04 — 25 Original Comic-Physics Controls (Part A: #25–#49).
// Built directly on the shared `window.LoudKit` Stage, Rope, Spring, Halftone, GLYPH & MP3 engine.
export const CUSTOM_A = [
  {
    id: 'copy', tag: 'loud-copy', name: 'Copy Slam', cat: 'Actions & Stamps',
    word: 'パチッ', says: 'PACHI, crisp snap copy',
    sub: 'Copies text to clipboard as a word stamps and flashes yellow.',
    demoHtml: '<loud-copy text="npx shadcn add https://shikaui.vercel.app/r/z-loud-button.json">Copy CLI</loud-copy>',
    code: `
class LoudCopy extends Stage {
  static css = \`:host{width:200px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 14px}\`;
  bleed = [240, 220, 240, 140];
  html() { return '<button type="button"><span class="t"><slot>Copy</slot></span></button>'; }
  setup() {
    this.btn = this.$('button'); this.txt = this.$('.t');
    this.off = this.spring(4.4, 900, 34); this.pop = this.spring(1, 450, 14);
    this.rope = new Rope(0, 200, 28, 3000, 20, 1500);
    this.tone = this.spring(0, 180, 18); this.copied = 0; this.orig = this.textContent.trim() || 'Copy';
    this.btn.addEventListener('pointerdown', () => { wake(); this.off.to = 0.8; go(this); });
    for (const k of ['pointerup','pointerleave','pointercancel']) this.btn.addEventListener(k, () => { this.off.to = 4.4; go(this); });
    this.btn.addEventListener('click', async () => {
      wake();
      const val = this.attr('text', this.orig);
      try { await navigator.clipboard.writeText(val); } catch {}
      this.copied = 1.3; this.tone.x = 1; this.tone.to = 0; this.pop.v += 2.6;
      this.rope.kick(this.W / 2, 520, 42);
      if (this.txt) this.txt.textContent = 'Copied!';
      play('snap', 0.85, 1.05); play('kira', 0.45, 1.15);
      this.mark('star', { x: this.W - 14, y: -6, s: 19 });
      this.mark('ticks', { x: this.W / 2, y: 2, r: 44, len: 18, w: 0.9 });
      this.chips(this.W / 2, 4, 4, 0.7, 0.6);
      this.st.length = 0;
      const h = 58 * T.word, r = row(['pa','chi','tu'], h, -0.05);
      r.forEach((q, i) => this.stand(q.g, this.W / 2 + q.x - r.w / 2, 2, h, { delay: i * 0.04, from: [0, -130], tilt: [-0.06, 0, 0.06][i], bend: (x) => this.rope.at(x) }));
      setTimeout(() => { for (const s of [...this.st]) this.throw(s, rnd(-130, 130), -420, rnd(-4, 4)); }, 460);
      this.emit('copy', { text: val });
      go(this);
    });
  }
  sized() { this.rope.span(0, this.W); }
  step(dt) {
    if (this.copied > 0 && (this.copied -= dt) <= 0) this.txt.textContent = this.orig;
    return this.rope.step(dt) || this.copied > 0;
  }
  paint(g) {
    const W = this.W, off = this.off.x, dx = 4.4 - off, dy = 4.4 - off;
    g.save(); g.translate(W / 2 + dx, 27 + dy); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 16, (x) => this.rope.at(x));
    box(g, p, off);
    if (this.tone.x > 0.04) { g.save(); g.clip(p); g.fillStyle = T.flat; g.globalAlpha = clamp(this.tone.x * 0.85); g.fill(p); dots(g, 0, 0, W, 54, (x, y) => this.tone.x * (y / 54)); g.restore(); }
    edge(g, p); g.restore();
    this.standing(); this.loose(); this.marks('star', 'ticks');
  }
}
define('loud-copy', LoudCopy);`,
  },
  {
    id: 'hold-confirm', tag: 'loud-hold-confirm', name: 'Hold to Smash', cat: 'Actions & Stamps',
    word: 'ゴゴゴ → ドン!', says: 'Charge rumble then slam',
    sub: 'Hold down to build pressure and halftone, exploding at 100%.',
    demoHtml: '<loud-hold-confirm>Hold to Fire</loud-hold-confirm>',
    code: `
class LoudHoldConfirm extends Stage {
  static css = \`:host{width:220px;height:56px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:18px;display:grid;place-items:center}\`;
  bleed = [260, 260, 260, 160];
  html() { return '<button type="button"><span class="t"><slot>Hold to Fire</slot></span></button>'; }
  setup() {
    this.btn = this.$('button'); this.txt = this.$('.t'); this.base = this.textContent.trim() || 'Hold to Fire';
    this.p = 0; this.held = false; this.done = 0; this.lastLabel = '';
    this.pop = this.spring(1, 460, 14); this.rope = new Rope(0, 220, 30, 2800, 19, 1400);
    const setLbl = (s) => { if (this.lastLabel !== s) { this.lastLabel = s; this.txt.textContent = s; } };
    this._setLbl = setLbl;
    const down = (e) => {
      if (e.button && e.button !== 0) return;
      wake(); this.held = true; this.done = 0; this.holdStart = performance.now();
      try { if (e.pointerId !== undefined) this.btn.setPointerCapture(e.pointerId); } catch {}
      this.emit('hold', { started: true }); go(this);
    };
    const up = (e) => {
      if (!this.held) return;
      this.held = false;
      try { if (e?.pointerId !== undefined) this.btn.releasePointerCapture(e.pointerId); } catch {}
      go(this);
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
  sized() { this.rope.span(0, this.W); }
  _fire() {
    this.done = 1.2; this.p = 0; this.held = false; this.pop.v += 3.6;
    this.rope.kick(this.W / 2, 760, 48);
    play('boom', 0.9, 1); play('don', 0.75, 1.05);
    this.burst(this.W / 2, 28, (this.W + 240) / 1000);
    this.puff(-8, 44, -60, -20, 44); this.puff(this.W + 8, 44, 60, -20, 44);
    this.chips(this.W / 2, 10, 9, 0.95, 0.85);
    this.mark('word', { g: ['do','n','e'], x: this.W / 2, y: -12, h: 72 * T.word, vx: 0, rot: -0.04, life: 0.65 });
    this._setLbl('SMASHED!');
    this.emit('confirm', { fired: true });
  }
  step(dt) {
    if (this.held) {
      this.p = clamp((performance.now() - (this.holdStart || performance.now())) / 900);
      this.tremble = this.p * 2.5;
      this._setLbl(Math.round(this.p * 100) + '%');
      if (this.p >= 1) this._fire();
    } else {
      this.p = Math.max(0, this.p - dt * 2.4); this.tremble = 0;
      if (this.done <= 0) this._setLbl(this.base);
    }
    if (this.done > 0) { this.done = Math.max(0, this.done - dt); if (this.done === 0) this._setLbl(this.base); }
    return this.rope.step(dt) || this.held || this.p > 0 || this.done > 0;
  }
  paint(g) {
    const W = this.W, j = this.held ? this.p * 2.2 : 0, t = Loud.clock;
    g.save(); g.translate(W / 2 + Math.sin(t * 77) * j, 28 + Math.cos(t * 63) * j); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -28);
    const p = slab(0, 0, W, 56, 18, (x) => this.rope.at(x));
    box(g, p, this.held ? 1.8 : 4.6);
    if (this.p > 0.01 || this.done > 0) {
      g.save(); g.clip(p);
      g.fillStyle = T.flat; g.fillRect(0, 0, W * (this.done > 0 ? 1 : this.p), 56);
      dots(g, 0, 0, W * (this.done > 0 ? 1 : this.p), 56, (x, y) => 0.78 * (y / 56 + 0.15));
      g.restore();
    }
    edge(g, p); g.restore();
    this.marks('puff', 'word'); this.loose();
  }
}
define('loud-hold-confirm', LoudHoldConfirm);`,
  },
  {
    id: 'split-btn', tag: 'loud-split-btn', name: 'Split Action Lid', cat: 'Actions & Stamps',
    word: 'パカッ', says: 'PAKA, hinged lid opens',
    sub: 'Primary action plus a hinged comic lid revealing 3 quick choices.',
    demoHtml: '<loud-split-btn></loud-split-btn>',
    code: `
class LoudSplitBtn extends Stage {
  static css = \`:host{width:236px;height:52px}.wrap{position:relative;z-index:2;display:grid;grid-template-columns:1fr 48px;height:52px}.main,.arr{height:52px;font-weight:800;font-size:15px}.arr{border-left:3px solid \${INK}}.menu{position:absolute;left:0;right:0;top:60px;background:\${PAPER};border:3px solid \${INK};border-radius:14px;box-shadow:4px 4px 0 \${T.flat};padding:5px;display:grid;gap:3px;z-index:40}.menu[hidden]{display:none}.it{padding:8px 10px;border-radius:9px;text-align:left;font-weight:700;font-size:14px}.it:hover{background:\${T.flat}}\`;
  bleed = [180, 140, 180, 220];
  html() {
    return '<div class="wrap"><button class="main" type="button" id="go">Publish</button><button class="arr" type="button" id="tg" aria-label="Options">&#9662;</button><div class="menu" id="m" hidden><button class="it" type="button">Publish live</button><button class="it" type="button">Save draft</button><button class="it" type="button">Schedule</button></div></div>';
  }
  setup() {
    this.open = false; this.pop = this.spring(1, 480, 15); this.rope = new Rope(0, 236, 28, 3000, 20, 1500);
    const m = this.$('#m'), goBtn = this.$('#go');
    goBtn.addEventListener('click', () => { wake(); this.pop.v += 2.5; this.rope.kick(90, 480, 44); play('don', 0.65, 1.05); this.mark('word', { g: ['do','n','e'], x: 90, y: -8, h: 52 * T.word, vx: 0, life: 0.5 }); this.emit('action', { label: goBtn.textContent }); go(this); });
    this.$('#tg').addEventListener('click', () => { wake(); this.open = !this.open; m.hidden = !this.open; m.style.boxShadow = '4px 4px 0 ' + T.flat; play('paka', 0.65, this.open ? 1 : 1.15); this.mark('ticks', { x: this.W - 24, y: 26, r: 30, len: 14, w: 0.8 }); this.emit('toggle', { open: this.open }); go(this); });
    this.root.querySelectorAll('.it').forEach((b) => b.addEventListener('click', () => { goBtn.textContent = b.textContent; this.open = false; m.hidden = true; play('switch', 0.6, 1.1); this.emit('select', { label: b.textContent }); go(this); }));
    this._off = (e) => { if (!e.composedPath().includes(this)) { this.open = false; m.hidden = true; } };
  }
  _in() { document.addEventListener('pointerdown', this._off, true); }
  _out() { document.removeEventListener('pointerdown', this._off, true); }
  sized() { this.rope.span(0, this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x));
    box(g, p, 4.4);
    g.save(); g.clip(p); dots(g, 0, 0, W, 52, (x, y) => 0.35 * (y / 52)); g.restore();
    edge(g, p); g.restore();
    this.marks('word', 'ticks');
  }
}
define('loud-split-btn', LoudSplitBtn);`,
  },
  {
    id: 'fab', tag: 'loud-fab', name: 'Orbiting FAB Burst', cat: 'Actions & Stamps',
    word: 'ポン!', says: 'PON, pops 3 action orbs',
    sub: 'Round ink action trigger bursting 3 comic mini-buttons around it.',
    demoHtml: '<loud-fab></loud-fab>',
    code: `
class LoudFab extends Stage {
  static css = \`:host{width:190px;height:86px;display:inline-flex;align-items:center;justify-content:center}.core{position:relative;z-index:3;width:58px;height:58px;border-radius:50%;font-size:26px;font-weight:900;display:grid;place-items:center}.orb{position:absolute;z-index:2;width:40px;height:40px;border-radius:50%;background:\${PAPER};border:3px solid \${INK};box-shadow:3px 3px 0 \${T.flat};font-size:13px;font-weight:800;display:grid;place-items:center;transition:transform .26s cubic-bezier(.25,1.55,.4,1),opacity .18s;opacity:0;pointer-events:none}.orb.on{opacity:1;pointer-events:auto}\`;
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
      wake(); this.open = !this.open; this.pop.v += 3;
      play(this.open ? 'pop' : 'swish', 0.75, this.open ? 1 : 1.15);
      this.mark('ticks', { x: this.W / 2, y: 43, r: 42, len: 16, w: 0.85 });
      if (this.open) this.mark('word', { g: ['po','n'], x: this.W / 2, y: -12, h: 48 * T.word, vx: 0, life: 0.45 });
      draw(); this.emit('toggle', { open: this.open }); go(this);
    });
    orbs.forEach((o) => o.addEventListener('click', () => {
      play('kira', 0.65, 1.1); this.mark('star', { x: this.W / 2, y: 12, s: 18 });
      this.open = false; draw(); this.emit('pick', { action: o.dataset.a }); go(this);
    }));
  }
  paint(g) {
    const cx = this.W / 2, cy = 43, r = 29 * this.pop.x;
    const p = slab(cx - r, cy - r, r * 2, r * 2, r);
    box(g, p, 4.4);
    g.save(); g.clip(p); if (this.open) { g.fillStyle = T.flat; g.fill(p); } dots(g, cx - r, cy - r, cx + r, cy + r, (x, y) => 0.45 * ((y - (cy - r)) / (r * 2))); g.restore();
    edge(g, p);
    this.marks('ticks', 'word', 'star');
  }
}
define('loud-fab', LoudFab);`,
  },
  {
    id: 'undo-btn', tag: 'loud-undo-btn', name: 'Rewind Undo', cat: 'Actions & Stamps',
    word: 'シュッ', says: 'Rewind whoosh & reverse lines',
    sub: 'Rewinds the last step throwing backward speedlines and popping a chip.',
    demoHtml: '<loud-undo-btn></loud-undo-btn>',
    code: `
class LoudUndoBtn extends Stage {
  static css = \`:host{width:170px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:16px}\`;
  bleed = [220, 140, 220, 130];
  html() { return '<button type="button"><span class="t">&#8634; Undo <span id="n">3</span></span></button>'; }
  setup() {
    this.left = 3; this.off = this.spring(4.2, 900, 32); this.sh = this.spring(0, 620, 18);
    this.$('button').addEventListener('click', () => {
      wake();
      if (this.left <= 0) this.left = 3; else this.left--;
      this.$('#n').textContent = this.left;
      this.sh.x = -14; this.sh.to = 0;
      play('whoosh', 0.72, 1.15);
      this.mark('line', { x: 10, y: 18, dir: -1, len: 90, w: 4 });
      this.mark('line', { x: 16, y: 34, dir: -1, len: 70, w: 3.2 });
      this.toss('re', this.W / 2, 18, 42, -240, -260, -7);
      this.emit('undo', { remaining: this.left }); go(this);
    });
  }
  paint(g) {
    const W = this.W, dx = this.sh.x;
    const p = slab(dx, 0, W, 52, 16);
    box(g, p, this.off.x); edge(g, p);
    this.marks('line'); this.loose();
  }
}
define('loud-undo-btn', LoudUndoBtn);`,
  },
  {
    id: 'download', tag: 'loud-download', name: 'Drop Download', cat: 'Actions & Stamps',
    word: 'ドスン', says: 'Fill & drop completed stamp',
    sub: 'Animated download fill slamming down a ready chip at 100%.',
    demoHtml: '<loud-download></loud-download>',
    code: `
class LoudDownload extends Stage {
  static css = \`:host{width:210px;height:54px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:grid;place-items:center}\`;
  bleed = [220, 180, 220, 150];
  html() { return '<button type="button"><span class="t" id="tx">&#8595; Download</span></button>'; }
  setup() {
    this.p = 0; this.run = false; this.pop = this.spring(1, 460, 15); this.rope = new Rope(0, 210, 26, 2800, 19, 1400);
    this.$('button').addEventListener('click', () => {
      if (this.run) return;
      wake(); this.run = true; this.p = 0; play('whoosh', 0.55, 0.9); go(this);
    });
  }
  sized() { this.rope.span(0, this.W); }
  step(dt) {
    if (!this.run) return this.rope.step(dt);
    this.p = Math.min(1, this.p + dt * 0.92);
    this.$('#tx').textContent = Math.round(this.p * 100) + '%';
    if (this.p >= 1) {
      this.run = false; this.pop.v += 2.8; this.rope.kick(this.W / 2, 540, 46);
      this.$('#tx').textContent = 'Saved!';
      play('pinpon', 0.65, 1.05); this.mark('star', { x: this.W - 14, y: -4, s: 18 });
      this.chips(this.W / 2, 46, 5, 0.6, 0.65);
      this.emit('complete', { saved: true });
      setTimeout(() => { if (!this.run) this.$('#tx').textContent = '\u2193 Download'; }, 1300);
    }
    return this.rope.step(dt) || this.run;
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 27); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -27);
    const p = slab(0, 0, W, 54, 16, undefined, (x) => this.rope.at(x));
    box(g, p, 4.4);
    if (this.p > 0.01) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fillRect(0, 0, W * this.p, 54); dots(g, 0, 0, W * this.p, 54, (x, y) => 0.72 * (y / 54)); g.restore(); }
    edge(g, p); g.restore();
    this.marks('star'); this.loose();
  }
}
define('loud-download', LoudDownload);`,
  },
  {
    id: 'share', tag: 'loud-share', name: 'Burst Share', cat: 'Actions & Stamps',
    word: 'バン!', says: 'BAN, share shockwave',
    sub: 'Shares URL with a punchy comic burst, star sparks & clipboard copy.',
    demoHtml: '<loud-share url="https://shikaui.vercel.app/z-loud/">Share Link</loud-share>',
    code: `
class LoudShare extends Stage {
  static css = \`:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:grid;place-items:center}\`;
  bleed = [220, 200, 220, 150];
  html() { return '<button type="button"><span class="t" id="tx"><slot>Share Link</slot></span></button>'; }
  setup() {
    this.pop = this.spring(1, 500, 14);
    this.$('button').addEventListener('click', async () => {
      wake();
      const url = this.attr('url', location.href);
      try { await navigator.clipboard.writeText(url); } catch {}
      this.pop.v += 3.2; play('pop', 0.75, 1.0); play('kira', 0.5, 1.2);
      this.mark('ticks', { x: this.W / 2, y: 26, r: 52, len: 20, w: 0.9 });
      this.mark('star', { x: 14, y: -4, s: 16 }); this.mark('star', { x: this.W - 14, y: -6, s: 18 });
      this.mark('word', { g: ['ba','n','e'], x: this.W / 2, y: -14, h: 56 * T.word, vx: 0, life: 0.52 });
      const tx = this.$('#tx'); const old = tx.textContent; tx.textContent = 'Link Copied!';
      setTimeout(() => { tx.textContent = old; }, 1200);
      this.emit('share', { url }); go(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(this.pop.x, this.pop.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16);
    box(g, p, 4.4); edge(g, p); g.restore();
    this.marks('ticks', 'star', 'word');
  }
}
define('loud-share', LoudShare);`,
  },
  {
    id: 'refresh', tag: 'loud-refresh', name: 'Spin Reload Disc', cat: 'Actions & Stamps',
    word: 'クルクル', says: 'Whip spin & chime reload',
    sub: 'Round comic refresh disc whipping 360 degrees with whoosh & chime.',
    demoHtml: '<loud-refresh></loud-refresh>',
    code: `
class LoudRefresh extends Stage {
  static css = \`:host{width:64px;height:64px}button{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center;font-size:26px;font-weight:900}\`;
  bleed = [150, 150, 150, 150];
  html() { return '<button type="button" aria-label="Reload"><span id="ic" style="display:inline-block;transition:transform .48s cubic-bezier(.25,1.5,.4,1)">&#8635;</span></button>'; }
  setup() {
    this.rot = 0; this.pop = this.spring(1, 500, 14);
    this.$('button').addEventListener('click', () => {
      wake(); this.rot += 360; this.$('#ic').style.transform = \`rotate(\${this.rot}deg)\`;
      this.pop.v += 3; play('swish', 0.72, 1.05); setTimeout(() => play('rin', 0.45, 1.2), 260);
      this.mark('arcs', { x: 32, y: 32, rx: 42, ry: 34 });
      this.mark('star', { x: 56, y: 4, s: 15 });
      this.emit('refresh', { count: this.rot / 360 }); go(this);
    });
  }
  paint(g) {
    const r = 30 * this.pop.x;
    const p = slab(32 - r, 32 - r, r * 2, r * 2, r);
    box(g, p, 4.2); g.save(); g.clip(p); dots(g, 2, 2, 62, 62, (x, y) => 0.42 * (y / 62)); g.restore(); edge(g, p);
    this.marks('arcs', 'star');
  }
}
define('loud-refresh', LoudRefresh);`,
  },
  {
    id: 'bookmark', tag: 'loud-bookmark', name: 'Stamp Bookmark', cat: 'Actions & Stamps',
    word: 'ガチッ', says: 'GACHI, lock bookmark ribbon',
    sub: 'Toggles saved state dropping a yellow halftone bookmark slam.',
    demoHtml: '<loud-bookmark>Save Note</loud-bookmark>',
    code: `
class LoudBookmark extends Stage {
  static css = \`:host{width:190px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:16px}\`;
  bleed = [190, 170, 190, 130];
  html() { return '<button type="button" aria-pressed="false"><span class="t" id="tx">&#9734; Save Note</span></button>'; }
  setup() {
    this.on = false; this.fill = this.spring(0, 260, 20); this.sq = this.spring(1, 520, 14);
    this.$('button').addEventListener('click', (e) => {
      wake(); this.on = !this.on; this.fill.to = this.on ? 1 : 0; this.sq.x = 0.78;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      this.$('#tx').textContent = (this.on ? '\u2605 Saved' : '\u2606 Save Note');
      play(this.on ? 'switch' : 'drop', 0.7, this.on ? 0.95 : 1.15);
      if (this.on) { this.mark('star', { x: 24, y: -4, s: 17 }); this.chips(this.W / 2, 4, 4, 0.5, 0.55); }
      this.emit('change', { saved: this.on }); go(this);
    });
  }
  paint(g) {
    const W = this.W;
    g.save(); g.translate(W / 2, 26); g.scale(1 + (1 - this.sq.x) * 0.2, this.sq.x); g.translate(-W / 2, -26);
    const p = slab(0, 0, W, 52, 16);
    box(g, p, 4.4);
    if (this.fill.x > 0.02) { g.save(); g.clip(p); g.fillStyle = T.flat; g.globalAlpha = clamp(this.fill.x); g.fill(p); dots(g, 0, 0, W, 52, (x, y) => this.fill.x * 0.55 * (y / 52)); g.restore(); }
    edge(g, p); g.restore();
    this.marks('star'); this.loose();
  }
}
define('loud-bookmark', LoudBookmark);`,
  },
  {
    id: 'upvote', tag: 'loud-upvote', name: 'Rocket Upvote', cat: 'Actions & Stamps',
    word: 'ポコ', says: 'POKO, counter hops up',
    sub: 'Vote badge that bounces upward launching flying yellow ticks on each tap.',
    demoHtml: '<loud-upvote value="42"></loud-upvote>',
    code: `
class LoudUpvote extends Stage {
  static css = \`:host{width:136px;height:52px}button{position:absolute;inset:0;width:100%;z-index:1;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:8px;font-variant-numeric:tabular-nums}\`;
  bleed = [150, 170, 150, 120];
  html() { return '<button type="button" aria-pressed="false"><span class="t">&#9650; <span id="n">42</span></span></button>'; }
  setup() {
    this.on = false; this.n = Number(this.attr('value', 42)); this.$('#n').textContent = this.n;
    this.hop = this.spring(0, 560, 15);
    this.$('button').addEventListener('click', (e) => {
      wake(); this.on = !this.on; this.n += this.on ? 1 : -1;
      e.currentTarget.setAttribute('aria-pressed', String(this.on));
      this.$('#n').textContent = this.n;
      this.hop.v = this.on ? -280 : 120;
      play(this.on ? 'poko' : 'drop', 0.72, this.on ? 1.1 : 0.9);
      if (this.on) this.mark('star', { x: this.W / 2, y: -10, s: 16 });
      this.emit('vote', { count: this.n, voted: this.on }); go(this);
    });
  }
  paint(g) {
    const W = this.W, dy = this.hop.x * 0.08;
    const p = slab(0, dy, W, 52, 16);
    box(g, p, 4.2);
    if (this.on) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, 0, W, 52, (x, y) => 0.48 * (y / 52)); g.restore(); }
    edge(g, p); this.marks('star');
  }
}
define('loud-upvote', LoudUpvote);`,
  },
  {
    id: 'search', tag: 'loud-search', name: 'Comic Search Bar', cat: 'Forms & Inputs',
    word: 'カタカタ', says: 'Clatter keys & slam clear',
    sub: 'Search input showing live match count and slamming clear key.',
    demoHtml: '<loud-search placeholder="Find a comic control..."></loud-search>',
    code: `
class LoudSearch extends Stage {
  static css = \`:host{width:290px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:36px 1fr 40px;align-items:center;height:52px;padding:0 6px}input{height:40px;font-size:15px;font-weight:700;padding:0 4px}.cl{width:34px;height:34px;border-radius:50%;font-weight:900;font-size:16px}.cl[hidden]{display:none}\`;
  bleed = [160, 140, 160, 120];
  html() { return '<div class="row"><span style="text-align:center;font-weight:900">&#9906;</span><input type="search" id="q" placeholder="' + this.safe('placeholder', 'Search...') + '"><button class="cl" id="cl" type="button" hidden>&#215;</button></div>'; }
  setup() {
    this.rope = new Rope(0, 290, 30, 3000, 20, 1600);
    const q = this.$('#q'), cl = this.$('#cl');
    q.addEventListener('input', () => {
      wake(); cl.hidden = !q.value; this.rope.kick(40 + Math.min(200, q.value.length * 14), 240, 28);
      play('key', 0.45, rnd(0.95, 1.15)); this.emit('input', { value: q.value }); go(this);
    });
    cl.addEventListener('click', () => {
      q.value = ''; cl.hidden = true; q.focus(); this.rope.kick(this.W - 20, 520, 36);
      play('swish', 0.65, 1.2); this.toss('po', this.W - 24, 16, 36, 120, -240, 5);
      this.emit('input', { value: '' }); go(this);
    });
  }
  sized() { this.rope.span(0, this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 52, 16, (x) => this.rope.at(x));
    box(g, p, 4.2); edge(g, p); this.loose();
  }
}
define('loud-search', LoudSearch);`,
  },
  {
    id: 'password', tag: 'loud-password', name: 'Shutter Password', cat: 'Forms & Inputs',
    word: 'パカッ', says: 'Peek shutter snaps open',
    sub: 'Password box with a hinged eye-shutter snapping open to reveal secrets.',
    demoHtml: '<loud-password></loud-password>',
    code: `
class LoudPassword extends Stage {
  static css = \`:host{width:280px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:1fr 64px;align-items:center;height:52px;padding:0 8px 0 14px}input{font-size:16px;font-weight:700;height:40px}.ey{font-size:13px;font-weight:800;padding:6px 8px;border:2.4px solid \${INK};border-radius:10px;background:\${PAPER}}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="row"><input type="password" id="pw" value="loud9000" aria-label="Password"><button class="ey" id="ey" type="button">Show</button></div>'; }
  setup() {
    this.show = false; this.sh = this.spring(0, 520, 16);
    this.$('#ey').addEventListener('click', () => {
      wake(); this.show = !this.show; this.$('#pw').type = this.show ? 'text' : 'password';
      this.$('#ey').textContent = this.show ? 'Hide' : 'Show';
      this.$('#ey').style.background = this.show ? T.flat : PAPER;
      this.sh.x = 6; this.sh.to = 0; play('paka', 0.65, this.show ? 1.15 : 0.9);
      this.mark('ticks', { x: this.W - 36, y: 26, r: 26, len: 12, w: 0.75 });
      this.emit('toggle', { visible: this.show }); go(this);
    });
  }
  paint(g) {
    const W = this.W, p = slab(0, this.sh.x * 0.4, W, 52, 16);
    box(g, p, 4.2); if (this.show) { g.save(); g.clip(p); dots(g, 0, 0, W, 52, (x, y) => 0.32 * (x / W)); g.restore(); } edge(g, p);
    this.marks('ticks');
  }
}
define('loud-password', LoudPassword);`,
  },
  {
    id: 'textarea', tag: 'loud-textarea', name: 'Loud Note Pad', cat: 'Forms & Inputs',
    word: 'カタカタ', says: 'Keys bounce the pad frame',
    sub: 'Multi-line manga note box whose border shakes as you type faster.',
    demoHtml: '<loud-textarea></loud-textarea>',
    code: `
class LoudTextarea extends Stage {
  static css = \`:host{width:290px;height:108px}textarea{position:relative;z-index:2;width:100%;height:78px;padding:12px 14px 4px;border:0;background:transparent;font:700 14.5px/1.35 \${FONT};resize:none;outline:none}.cnt{position:relative;z-index:2;text-align:right;font-size:12px;font-weight:800;padding:2px 14px 6px;color:#555}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<textarea id="ta" placeholder="Write loud notes...">Drop manga SFX here!</textarea><div class="cnt" id="cn">20 / 160</div>'; }
  setup() {
    this.rope = new Rope(0, 290, 28, 3000, 20, 1500);
    const ta = this.$('#ta'), cn = this.$('#cn');
    ta.addEventListener('input', () => {
      wake(); const n = ta.value.length; cn.textContent = n + ' / 160';
      this.rope.kick(20 + (n * 19) % 240, 220, 34); play('key', 0.42, rnd(0.92, 1.15));
      this.emit('input', { length: n }); go(this);
    });
  }
  sized() { this.rope.span(0, this.W); }
  step(dt) { return this.rope.step(dt); }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 108, 16, (x) => this.rope.at(x));
    box(g, p, 4.4); edge(g, p);
  }
}
define('loud-textarea', LoudTextarea);`,
  },
  {
    id: 'otp', tag: 'loud-otp', name: '4-Box OTP Slam', cat: 'Forms & Inputs',
    word: 'ジャーン!', says: '1234 bursts gold, wrong drops',
    sub: 'Four chunky digit slots checking code 1234 with shake or chime burst.',
    demoHtml: '<loud-otp code="1234"></loud-otp>',
    code: `
class LoudOtp extends Stage {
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
        play('jan', 0.8, 1); play('pinpon', 0.7, 1.05);
        this.burst(this.W / 2, 27, 0.78); this.mark('star', { x: 16, y: -4, s: 18 }); this.mark('star', { x: this.W - 16, y: -4, s: 18 });
        this.emit('unlock', { code });
      } else {
        this.ok = false; this.bad = 0.5; this.$('#st').textContent = 'Wrong code!';
        play('buzz', 0.7, 1); this.chips(this.W / 2, 52, 6, 0.6, 0.65);
        setTimeout(() => { this.ins.forEach((x) => x.value = ''); this.ins[0].focus(); }, 420);
        this.emit('error', { code });
      }
      go(this);
    };
    this.ins.forEach((el, i) => el.addEventListener('input', () => {
      wake(); el.value = el.value.replace(/[^0-9]/g, '').slice(0, 1);
      play('key', 0.55, 0.95 + i * 0.08);
      if (el.value && this.ins[i + 1]) this.ins[i + 1].focus();
      check(); go(this);
    }));
  }
  step(dt) { if (this.bad > 0) this.bad = Math.max(0, this.bad - dt); return this.bad > 0; }
  paint(g) {
    const W = this.W, bw = (W - 30) / 4, sx = this.bad > 0 ? Math.sin(Loud.clock * 85) * 6 : 0;
    for (let i = 0; i < 4; i++) {
      const p = slab(i * (bw + 10) + sx, 0, bw, 54, 12);
      box(g, p, 3.8);
      if (this.ok) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, 0, W, 54, (x, y) => 0.45 * (y / 54)); g.restore(); }
      edge(g, p);
    }
    this.marks('star'); this.loose();
  }
}
define('loud-otp', LoudOtp);`,
  },
  {
    id: 'tags', tag: 'loud-tags', name: 'Stamp Tag Box', cat: 'Forms & Inputs',
    word: 'バン!', says: 'Press Enter to stamp tags',
    sub: 'Interactive chip field — press Enter to stamp a tag, click to flick off.',
    demoHtml: '<loud-tags></loud-tags>',
    code: `
class LoudTags extends Stage {
  static css = \`:host{width:300px;min-height:56px}.wrap{position:relative;z-index:2;display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;align-items:center}.tg{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border:2.4px solid \${INK};border-radius:999px;background:\${T.flat};font-size:13px;font-weight:800;cursor:pointer}.wrap input{flex:1;min-width:72px;font-size:14px;font-weight:700}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="wrap" id="w"><input id="in" placeholder="Add tag + Enter"></div>'; }
  setup() {
    this.tags = ['comic', 'sfx'];
    const w = this.$('#w'), inp = this.$('#in');
    const draw = () => {
      w.querySelectorAll('.tg').forEach((n) => n.remove());
      this.tags.forEach((t, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tg'; b.textContent = t + ' \u00d7';
        b.style.background = T.flat;
        b.onclick = () => { wake(); this.tags.splice(i, 1); play('swish', 0.6, 1.2); this.chips(60 + i * 44, 18, 3, 0.55, 0.5); draw(); this.emit('change', { tags: this.tags }); go(this); };
        w.insertBefore(b, inp);
      });
      requestAnimationFrame(() => { this._size?.(); go(this); });
    };
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim()) {
        e.preventDefault(); wake(); this.tags.push(inp.value.trim().slice(0, 14)); inp.value = '';
        play('don', 0.55, 1.2); this.mark('ticks', { x: this.W / 2, y: 0, r: 30, len: 12, w: 0.7 }); draw(); this.emit('change', { tags: this.tags }); go(this);
      }
    });
    draw();
  }
  paint(g) { const p = slab(0, 0, this.W, Math.max(54, this.HH), 16); box(g, p, 4.2); edge(g, p); this.marks('ticks'); this.loose(); }
}
define('loud-tags', LoudTags);`,
  },
  {
    id: 'radio', tag: 'loud-radio', name: 'Slam Radio Stack', cat: 'Forms & Inputs',
    word: 'カチッ', says: 'Ink dot slams selected choice',
    sub: 'Three-option radio stack with halftone dot bounce and crisp click.',
    demoHtml: '<loud-radio></loud-radio>',
    code: `
class LoudRadio extends Stage {
  static css = \`:host{width:220px;height:126px}.ls{position:relative;z-index:2;display:grid;gap:6px}.op{display:flex;align-items:center;gap:12px;height:36px;padding-left:44px;font-weight:800;font-size:15px;text-align:left}\`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="ls">' + ['Manga Ink','Speed Lines','Halftone'].map((t, i) => '<button class="op" type="button" data-i="' + i + '" role="radio">' + t + '</button>').join('') + '</div>'; }
  setup() {
    this.sel = 0; this.y = this.spring(18, 420, 22); this.sq = this.spring(1, 560, 14);
    this.root.querySelectorAll('.op').forEach((b) => b.addEventListener('click', () => {
      wake(); this.sel = Number(b.dataset.i); this.y.to = 18 + this.sel * 42; this.sq.x = 0.65;
      play('switch', 0.65, 1.05 + this.sel * 0.08);
      this.mark('ticks', { x: 18, y: 18 + this.sel * 42, r: 22, len: 10, w: 0.7 });
      this.emit('change', { value: this.sel, label: b.textContent }); go(this);
    }));
  }
  paint(g) {
    for (let i = 0; i < 3; i++) {
      const cy = 18 + i * 42, p = slab(3, cy - 14, 28, 28, 14);
      box(g, p, i === this.sel ? 3.2 : 1.6);
      if (i === this.sel) { g.save(); g.clip(p); dots(g, 3, cy - 14, 31, cy + 14, (x, y) => 0.65 * (y / (cy + 14))); g.restore(); }
      edge(g, p);
    }
    const ry = this.y.x, s = this.sq.x;
    g.save(); g.translate(17, ry); g.scale(1 + (1 - s) * 0.4, s); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 7.5, 0, TAU); g.fill(); g.restore();
    this.marks('ticks');
  }
}
define('loud-radio', LoudRadio);`,
  },
  {
    id: 'switch-group', tag: 'loud-switch-group', name: 'Switch Panel', cat: 'Forms & Inputs',
    word: 'カチカチ', says: 'Compact 3-row quick settings',
    sub: 'Tactile settings panel flipping halftone toggle pills with audio clicks.',
    demoHtml: '<loud-switch-group></loud-switch-group>',
    code: `
class LoudSwitchGroup extends Stage {
  static css = \`:host{width:260px;height:132px}.rows{position:relative;z-index:2;display:grid;gap:6px;padding:12px 14px}.rw{display:flex;justify-content:space-between;align-items:center;height:30px;font-weight:800;font-size:14.5px}.sw{width:54px;height:26px;border-radius:999px;border:2.6px solid \${INK};background:\${PAPER};position:relative;transition:background .15s}.sw i{position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:\${INK};transition:transform .2s cubic-bezier(.25,1.5,.4,1)}.sw.on i{transform:translateX(26px)}\`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="rows">' + [['Shake FX',true],['Halftone',true],['Sound',false]].map(([l,v],i) => '<div class="rw"><span>' + l + '</span><button class="sw' + (v?' on':'') + '" type="button" data-i="' + i + '" aria-pressed="' + v + '"><i></i></button></div>').join('') + '</div>'; }
  setup() {
    this.state = [true, true, false];
    const btns = [...this.root.querySelectorAll('.sw')];
    const sync = () => btns.forEach((b, i) => { b.classList.toggle('on', this.state[i]); b.style.background = this.state[i] ? T.flat : PAPER; });
    btns.forEach((b, i) => b.addEventListener('click', () => {
      wake(); this.state[i] = !this.state[i]; sync();
      play('switch', 0.65, this.state[i] ? 1.1 : 0.85);
      this.emit('change', { index: i, on: this.state[i] }); go(this);
    }));
    sync();
  }
  paint(g) { const p = slab(0, 0, this.W, 132, 18); box(g, p, 4.4); edge(g, p); }
}
define('loud-switch-group', LoudSwitchGroup);`,
  },
  {
    id: 'segmented', tag: 'loud-segmented', name: 'Dash Segmented', cat: 'Forms & Inputs',
    word: 'シュッ', says: 'Yellow pill rockets to choice',
    sub: 'Three-option capsule where a hard halftone pill slams to the active tab.',
    demoHtml: '<loud-segmented></loud-segmented>',
    code: `
class LoudSegmented extends Stage {
  static css = \`:host{width:270px;height:48px}.row{position:relative;z-index:2;display:grid;grid-template-columns:repeat(3,1fr);height:48px}.row button{font-weight:800;font-size:14.5px}\`;
  bleed = [160, 120, 160, 120];
  html() { return '<div class="row">' + ['Low','Med','Max'].map((t,i) => '<button type="button" data-i="' + i + '">' + t + '</button>').join('') + '</div>'; }
  setup() {
    this.i = 1; this.x = this.spring(90, 420, 22);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(); const n = Number(b.dataset.i); const dir = n > this.i ? 1 : -1;
      this.i = n; this.x.to = n * (this.W / 3);
      play('swish', 0.65, 1 + n * 0.08);
      this.mark('line', { x: this.x.to + 40, y: 24, dir, len: 55, w: 3.5 });
      this.emit('change', { index: n, label: b.textContent }); go(this);
    }));
  }
  sized() { this.x.to = this.i * (this.W / 3); }
  paint(g) {
    const W = this.W, sw = W / 3, p = slab(0, 0, W, 48, 16);
    box(g, p, 4.2);
    const pill = slab(this.x.x + 4, 4, sw - 8, 40, 12);
    g.fillStyle = T.flat; g.fill(pill); g.save(); g.clip(pill); dots(g, this.x.x, 4, this.x.x + sw, 44, (x, y) => 0.45 * (y / 44)); g.restore(); edge(g, pill, 2.5);
    edge(g, p); this.marks('line');
  }
}
define('loud-segmented', LoudSegmented);`,
  },
  {
    id: 'date-pill', tag: 'loud-date-pill', name: 'Flip Date Pill', cat: 'Forms & Inputs',
    word: 'カチッ', says: 'Day stepper with crisp flip click',
    sub: 'Steps dates backward/forward with a snappy comic card bounce.',
    demoHtml: '<loud-date-pill></loud-date-pill>',
    code: `
class LoudDatePill extends Stage {
  static css = \`:host{width:240px;height:52px}.row{position:relative;z-index:2;display:grid;grid-template-columns:46px 1fr 46px;align-items:center;height:52px;text-align:center;font-weight:900;font-size:15px}.row button{height:48px;font-size:20px;font-weight:900}\`;
  bleed = [140, 120, 140, 120];
  html() { return '<div class="row"><button id="p" type="button" aria-label="Prev day">&lsaquo;</button><span id="lb">Dec 25, 2026</span><button id="n" type="button" aria-label="Next day">&rsaquo;</button></div>'; }
  setup() {
    this.dt = new Date(2026, 11, 25); this.hop = this.spring(0, 560, 16);
    const fmt = () => this.dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const bump = (dir) => {
      wake(); this.dt.setDate(this.dt.getDate() + dir); this.$('#lb').textContent = fmt();
      this.hop.v = dir * 140; play('tick', 0.75, dir > 0 ? 1.15 : 0.9);
      this.emit('change', { date: fmt() }); go(this);
    };
    this.$('#p').onclick = () => bump(-1); this.$('#n').onclick = () => bump(1);
  }
  paint(g) { const p = slab(this.hop.x * 0.04, 0, this.W, 52, 16); box(g, p, 4.2); edge(g, p); }
}
define('loud-date-pill', LoudDatePill);`,
  },
  {
    id: 'color-swatch', tag: 'loud-color-swatch', name: 'Second-Ink Swapper', cat: 'Forms & Inputs',
    word: 'ドン!', says: 'Re-inks every Loud control live',
    sub: 'Switches the global second-ink accent across all controls on the page.',
    demoHtml: '<loud-color-swatch></loud-color-swatch>',
    code: `
class LoudColorSwatch extends Stage {
  static css = \`:host{width:272px;height:56px}.row{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:10px;height:56px}.sw{width:34px;height:34px;border-radius:50%;border:3px solid \${INK};box-shadow:2.5px 2.5px 0 \${INK};transition:transform .16s cubic-bezier(.25,1.5,.4,1)}.sw.on{transform:translateY(-5px) scale(1.12)}\`;
  bleed = [150, 140, 150, 120];
  html() {
    const cols = ['#FFD900','#FF5A36','#FF4095','#38BDF8','#22C55E','#A855F7'];
    return '<div class="row">' + cols.map((c,i) => '<button class="sw' + (i===0?' on':'') + '" type="button" data-c="' + c + '" style="background:' + c + '" aria-label="Accent ' + c + '"></button>').join('') + '</div>';
  }
  setup() {
    const sws = [...this.root.querySelectorAll('.sw')];
    sws.forEach((b) => b.addEventListener('click', () => {
      wake(); const c = b.dataset.c;
      window.Loud.flat = c;
      sws.forEach((x) => x.classList.toggle('on', x === b));
      play('don', 0.65, 1.15);
      this.mark('star', { x: b.offsetLeft + 17, y: 0, s: 17 });
      // Wake every active Loud control to repaint with the new second ink!
      if (window.Loud.live) document.querySelectorAll('*').forEach((el) => { if (el._paint && el.cv) go(el); });
      window.dispatchEvent(new CustomEvent('loud-ink', { detail: { color: c } }));
      this.emit('change', { color: c }); go(this);
    }));
  }
  paint(g) { const p = slab(0, 0, this.W, 56, 18); box(g, p, 4.2); edge(g, p); this.marks('star'); }
}
define('loud-color-swatch', LoudColorSwatch);`,
  },
  {
    id: 'meter', tag: 'loud-meter', name: 'Block Power Meter', cat: 'Meters & Gauges',
    word: 'カチッ', says: '8 chunky halftone level blocks',
    sub: 'Interactive 8-block gauge — click any bar to slam levels upward.',
    demoHtml: '<loud-meter value="5"></loud-meter>',
    code: `
class LoudMeter extends Stage {
  static css = \`:host{width:260px;height:54px}.hit{position:relative;z-index:2;display:grid;grid-template-columns:repeat(8,1fr);gap:5px;height:40px;margin-top:7px}.hit button{height:100%}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<div class="hit">' + Array.from({length:8},(_,i)=>'<button type="button" data-n="'+(i+1)+'" aria-label="Level '+(i+1)+'"></button>').join('') + '</div>'; }
  setup() {
    this.v = Number(this.attr('value', 5)); this.pop = this.spring(1, 500, 14);
    this.root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      wake(); this.v = Number(b.dataset.n); this.pop.v += 2.2;
      play('tick', 0.65, 0.8 + this.v * 0.08);
      if (this.v === 8) { play('boom', 0.6, 1.2); this.mark('star', { x: this.W - 14, y: 4, s: 18 }); }
      this.emit('change', { value: this.v }); go(this);
    }));
  }
  paint(g) {
    const W = this.W, bw = (W - 35) / 8;
    for (let i = 0; i < 8; i++) {
      const h = 22 + i * 3.2, y = 48 - h, on = i < this.v;
      const p = slab(i * (bw + 5), y, bw, h, 5);
      box(g, p, on ? 3.5 : 1.5);
      if (on) { g.save(); g.clip(p); g.fillStyle = T.flat; g.fill(p); dots(g, 0, y, W, 48, (x, yy) => 0.55 * (yy / 48)); g.restore(); }
      edge(g, p, 2.6);
    }
    this.marks('star');
  }
}
define('loud-meter', LoudMeter);`,
  },
  {
    id: 'speedometer', tag: 'loud-speedometer', name: 'Redline Gauge', cat: 'Meters & Gauges',
    word: 'ブーン', says: 'Manga dial needle climbs to redline',
    sub: 'Tap to rev the needle higher until it sparks and shakes at max.',
    demoHtml: '<loud-speedometer></loud-speedometer>',
    code: `
class LoudSpeedometer extends Stage {
  static css = \`:host{width:190px;height:118px}button{position:absolute;inset:0;z-index:2;font-size:12px;font-weight:800;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px}\`;
  bleed = [160, 140, 160, 120];
  html() { return '<button type="button"><span id="lb">Tap to Rev!</span></button>'; }
  setup() {
    this.pct = 0.25; this.ang = this.spring(-Math.PI + 0.25 * Math.PI, 260, 12);
    this.$('button').addEventListener('click', () => {
      wake(); this.pct = this.pct >= 1 ? 0.15 : Math.min(1, this.pct + 0.22);
      this.ang.to = -Math.PI + this.pct * Math.PI;
      this.$('#lb').textContent = Math.round(this.pct * 100) + ' MPH';
      play(this.pct >= 0.95 ? 'boom' : 'whoosh', 0.65, 0.8 + this.pct * 0.6);
      if (this.pct >= 0.95) { this.shake = 0.8; this.mark('star', { x: 162, y: 26, s: 19 }); }
      this.emit('change', { speed: Math.round(this.pct * 100) }); go(this);
    });
  }
  paint(g) {
    const cx = 95, cy = 92, r = 68;
    const bg = slab(12, 8, 166, 98, 22); box(g, bg, 4.4); edge(g, bg);
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, 0); g.strokeStyle = '#d4cec6'; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, this.ang.x); g.strokeStyle = T.flat; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.arc(cx, cy, r - 6, -Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 2.6; g.stroke();
    const nx = cx + Math.cos(this.ang.x) * (r - 12), ny = cy + Math.sin(this.ang.x) * (r - 12);
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(nx, ny); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke();
    g.beginPath(); g.arc(cx, cy, 8, 0, TAU); g.fillStyle = INK; g.fill();
    this.marks('star');
  }
}
define('loud-speedometer', LoudSpeedometer);`,
  },
  {
    id: 'battery', tag: 'loud-battery', name: 'Charge Battery', cat: 'Meters & Gauges',
    word: 'ピーン', says: 'Chimes & sparks at 100% full',
    sub: 'Tap to step charge 0% -> 100% with electric yellow halftone sparks.',
    demoHtml: '<loud-battery value="60"></loud-battery>',
    code: `
class LoudBattery extends Stage {
  static css = \`:host{width:200px;height:56px}button{position:absolute;inset:0;z-index:2;font-weight:900;font-size:15px}\`;
  bleed = [150, 140, 150, 120];
  html() { return '<button type="button"><span class="t" id="tx">60%</span></button>'; }
  setup() {
    this.v = Number(this.attr('value', 60)); this.fv = this.spring(this.v, 220, 18);
    this.$('button').addEventListener('click', () => {
      wake(); this.v = this.v >= 100 ? 20 : this.v + 20; this.fv.to = this.v;
      this.$('#tx').textContent = this.v + '%';
      play(this.v === 100 ? 'pinpon' : 'pop', 0.65, 0.8 + this.v / 250);
      if (this.v === 100) this.mark('star', { x: this.W - 8, y: 2, s: 20 });
      this.emit('change', { charge: this.v }); go(this);
    });
  }
  paint(g) {
    const p = slab(0, 4, this.W - 14, 48, 12); box(g, p, 4.2);
    const tip = slab(this.W - 13, 18, 10, 20, 4); g.fillStyle = INK; g.fill(tip);
    g.save(); g.clip(p); g.fillStyle = T.flat; g.fillRect(0, 4, (this.W - 14) * clamp(this.fv.x / 100), 48);
    dots(g, 0, 4, (this.W - 14) * clamp(this.fv.x / 100), 52, (x, y) => 0.55 * (y / 52)); g.restore();
    edge(g, p); this.marks('star');
  }
}
define('loud-battery', LoudBattery);`,
  },
  {
    id: 'equalizer', tag: 'loud-equalizer', name: 'Bouncing EQ', cat: 'Meters & Gauges',
    word: 'ボイーン', says: '5 animated comic EQ sliders',
    sub: 'Tap to toggle bouncing halftone equalizer bars dancing on audio.',
    demoHtml: '<loud-equalizer></loud-equalizer>',
    code: `
class LoudEqualizer extends Stage {
  static css = \`:host{width:200px;height:78px}button{position:absolute;inset:0;z-index:2}\`;
  bleed = [120, 100, 120, 100];
  html() { return '<button type="button" aria-label="Toggle equalizer"></button>'; }
  setup() {
    this.on = true; this.h = [34, 52, 42, 60, 28]; this.ph = 0;
    this.$('button').addEventListener('click', () => { wake(); this.on = !this.on; play('switch', 0.6, this.on ? 1.1 : 0.85); this.emit('toggle', { active: this.on }); go(this); });
  }
  step(dt) {
    if (this.on) { this.ph += dt * 7; this.h = this.h.map((_, i) => 18 + Math.abs(Math.sin(this.ph + i * 0.9)) * 46); }
    return this.on;
  }
  paint(g) {
    const bw = 28;
    this.h.forEach((h, i) => {
      const x = 14 + i * 36, p = slab(x, 70 - h, bw, h, 6);
      box(g, p, 3.4); g.save(); g.clip(p); g.fillStyle = i % 2 ? T.flat : PAPER; g.fill(p); dots(g, x, 70 - h, x + bw, 70, (xx, yy) => 0.55 * (yy / 70)); g.restore(); edge(g, p, 2.6);
    });
  }
}
define('loud-equalizer', LoudEqualizer);`,
  },
  {
    id: 'pitch-pad', tag: 'loud-pitch-pad', name: 'XY Synth Pad', cat: 'Meters & Gauges',
    word: 'ピーン', says: 'Drag anywhere for pitch & spark',
    sub: '2D halftone touch pad moving a crosshair and firing pitch chimes.',
    demoHtml: '<loud-pitch-pad></loud-pitch-pad>',
    code: `
class LoudPitchPad extends Stage {
  static css = \`:host{width:230px;height:110px}.pad{position:absolute;inset:0;z-index:2;touch-action:none;cursor:crosshair}\`;
  bleed = [120, 120, 120, 100];
  html() { return '<div class="pad" id="pad"></div>'; }
  setup() {
    this.px = 0.5; this.py = 0.45; this.drag = false;
    const set = (e) => {
      const r = this.getBoundingClientRect();
      this.px = clamp((e.clientX - r.left) / r.width); this.py = clamp((e.clientY - r.top) / r.height);
      play('pop', 0.45, 0.7 + this.px * 0.9); this.mark('star', { x: this.px * this.W, y: this.py * 110, s: 14 });
      this.emit('change', { x: +this.px.toFixed(2), y: +this.py.toFixed(2) }); go(this);
    };
    const pd = this.$('#pad');
    pd.addEventListener('pointerdown', (e) => { wake(); this.drag = true; pd.setPointerCapture(e.pointerId); set(e); });
    pd.addEventListener('pointermove', (e) => { if (this.drag) set(e); });
    pd.addEventListener('pointerup', () => { this.drag = false; });
  }
  paint(g) {
    const W = this.W, p = slab(0, 0, W, 110, 16); box(g, p, 4.4);
    g.save(); g.clip(p); dots(g, 0, 0, W, 110, (x, y) => 0.42 * (1 - Math.hypot(x / W - this.px, y / 110 - this.py))); g.restore();
    const cx = this.px * W, cy = this.py * 110;
    g.strokeStyle = INK; g.lineWidth = 2; g.setLineDash([4, 4]);
    g.beginPath(); g.moveTo(cx, 6); g.lineTo(cx, 104); g.moveTo(6, cy); g.lineTo(W - 6, cy); g.stroke(); g.setLineDash([]);
    const dot = slab(cx - 10, cy - 10, 20, 20, 10); g.fillStyle = T.flat; g.fill(dot); edge(g, dot, 2.8);
    edge(g, p); this.marks('star');
  }
}
define('loud-pitch-pad', LoudPitchPad);`,
  },
];
