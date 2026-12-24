// uses: art=sa,tuA,tuB,tuC,q,puff snd=swish,pop,key
// ───────── loud-inbox ─────────
// Archive a message and it is gone before you see it go: サッ. When the last one leaves there is one more sound effect,
// シーン, which is how comics write silence. It is thin, slow and makes no noise.
knobs({
  whip: { value: 1, min: 0.4, max: 1.8, step: 0.05, group: 'Motion', label: 'How fast rows leave' },
  swipe: { value: 54, min: 30, max: 80, step: 1, group: 'Word', label: 'Swipe word size' },
  slow: { value: 1.7, min: 0.4, max: 4, step: 0.1, group: 'Motion', label: 'Seconds to write the silence' },
  quiet: { value: 0.04, min: 0.02, max: 0.08, step: 0.002, group: 'Word', label: 'Silence size' },
});
const HEAD = 52,
  ROW = 58,
  ICON = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3.5 4.5h17v4h-17zM5 8.5V19.5h14V8.5M12 11.5v5M9.6 14.3 12 16.7l2.4-2.4"/></svg>`;
class LoudInbox extends Stage {
  static css = `:host{width:340px;height:${HEAD + ROW * 3 + 6}px}section{position:absolute;inset:0;z-index:1}header{display:flex;align-items:center;justify-content:space-between;height:${HEAD}px;padding:0 8px 0 20px}h2{margin:0;font:inherit;font-size:18px}h2 span{margin-left:8px;font-weight:500;color:#6d6862;font-variant-numeric:tabular-nums}
ul{list-style:none;margin:0;padding:0;position:absolute;left:0;right:0;top:${HEAD}px}li{position:absolute;left:0;right:0;top:0;height:${ROW}px;display:flex;align-items:center;padding-left:20px;touch-action:pan-y;cursor:grab;will-change:transform}li::before{content:"";position:absolute;left:20px;right:20px;top:0;height:2px;background:#e6dfd7}
.w{flex:1;min-width:0;display:grid;gap:3px;font-size:15px}.w span{font-weight:500;font-size:14px;color:#6d6862;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}time{font-weight:500;font-size:13px;color:#6d6862;margin-left:10px}
.ar,.undo{min-width:48px;height:44px;display:grid;place-items:center;border-radius:12px}.ar{margin:0 6px 0 4px}.undo{padding:0 12px;font-size:15px;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}.undo[hidden]{display:none}button:focus-visible{outline:3px solid ${INK};outline-offset:-3px}@media(hover:hover){.ar:hover{background:${INK};color:#fff}}
.none{position:absolute;left:0;right:0;margin:0;top:${HEAD + ROW * 1.5 + 22}px;text-align:center;font-weight:500;font-size:14px;color:#6d6862}`;
  bleed = [90, 120, 230, 120];
  html() {
    return `<section><header><h2>${this.safe('label', 'Inbox')}<span></span></h2><button class="undo" type="button" hidden>Undo</button></header><ul></ul><p class="none" role="status"></p></section>`;
  }
  setup() {
    this.sec = this.$('section');
    this.ul = this.$('ul');
    this.undo = this.$('.undo');
    this.none = this.$('.none');
    this.nud = this.spring(0, 560, 17);
    this.tone = this.spring(0, 30, 11);
    this.rope = new Rope(0, 340, 40, 2600, 20, 1700);
    this.rows = [];
    this.gone = [];
    this.wait = -1;
    this.hush = null;
    this.undo.addEventListener('click', () => {
      wake();
      this.restore();
    });
    this.kids((all) => {
      if (!this.rows.length)
        this.items = all.map((c) => ({ from: c.dataset.from || '', time: c.dataset.time, text: c.textContent.trim() }));
    });
  }
  sized() {
    this.rope.span(0, this.W);
  }
  get items() {
    return this.rows.map((r) => r.it);
  }
  set items(l) {
    this.ul.textContent = '';
    this.gone = [];
    this.rows = l.slice(0, 3).map((it, i) => this._row(it, i));
    this._count();
    go(this);
  }
  _row(it, i) {
    const li = document.createElement('li');
    li.innerHTML = `<div class="w"><b></b><span></span></div><time></time><button class="ar" type="button">${ICON}</button>`;
    const [b, s, t, a] = ['b', 'span', 'time', 'button'].map((q) => li.querySelector(q));
    b.textContent = it.from;
    s.textContent = it.text;
    t.textContent = it.time || '';
    a.setAttribute('aria-label', `Archive message from ${it.from}`);
    const r = { it, li, i, x: new Spring(0, 420, 27), y: new Spring(i * ROW, 420, 25), t: -1, drag: null };
    this.ul.append(li);
    a.addEventListener('click', () => {
      wake();
      this.archive(r);
    });
    li.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('button') || r.t >= 0) return;
      wake();
      r.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, v: 0, lx: e.clientX, lt: e.timeStamp };
    });
    li.addEventListener('pointermove', (e) => {
      const d = r.drag;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      if (!d.on) {
        if (Math.abs(dx) < 6) return;
        d.on = true;
        try {
          li.setPointerCapture(d.id);
        } catch {}
      }
      d.v = lerp(d.v, (e.clientX - d.lx) / Math.max(1, e.timeStamp - d.lt), 0.5);
      d.lx = e.clientX;
      d.lt = e.timeStamp;
      r.x.x = r.x.to = dx > 0 ? dx : dx * 0.18;
      r.x.v = 0;
      go(this);
    });
    const end = (e) => {
      const d = r.drag;
      if (!d || e.pointerId !== d.id) return;
      r.drag = null;
      if (d.on && e.type === 'pointerup' && (r.x.x > 92 || (d.v > 0.5 && r.x.x > 18))) this.archive(r);
      else r.x.to = 0;
      go(this);
    };
    for (const k of ['pointerup', 'pointercancel']) li.addEventListener(k, end);
    return r;
  }
  _count() {
    const n = this.rows.length;
    this.$('h2 span').textContent = n || '';
    this.undo.hidden = !this.gone.length;
    this.rows.forEach((r, i) => {
      r.y.to = i * ROW;
    });
  }
  archive(r) {
    if (r.t >= 0) return;
    const at = this.rows.indexOf(r),
      had = this.root.activeElement;
    r.t = 0;
    r.x0 = r.x.x;
    this.rows.splice(at, 1);
    this.gone.push({ r, at });
    this.hold = 0.3;
    const y = HEAD + r.y.x + ROW / 2,
      W = this.W;
    play('swish', 0.85, 1 + 0.06 * this.gone.length);
    this.nud.v += calm.matches ? 0 : 130;
    for (const [d, l, w] of [
      [-17, 170, 3.2],
      [-5, 250, 4],
      [8, 210, 3.4],
      [19, 140, 2.8],
    ])
      this.mark('line', { x: W + 96, y: y + d, len: l, dir: 1, w, life: 0.3 });
    const h = T.swipe * T.word;
    this.mark('word', {
      g: ['sa', 'tu'],
      h,
      x: W * 0.56,
      y: y + h * 0.45,
      vx: W * 0.26,
      rot: -0.03,
      gap: 0,
      t: -0.1,
      life: 0.38,
    });
    this.puff(W + 6, y + 12, 80, -10, 30);
    this.undo.hidden = false;
    this.$('h2 span').textContent = this.rows.length || '';
    if (had?.classList?.contains('ar'))
      (this.rows[Math.min(at, this.rows.length - 1)]?.li.querySelector('button') || this.undo).focus({
        focusVisible: had.matches(':focus-visible'),
      });
    if (!this.rows.length) this.wait = calm.matches ? 0.01 : 0.72;
    this.emit('archive', r.it);
    go(this);
  }
  restore() {
    const q = this.gone.pop();
    if (!q) return;
    const { r, at } = q;
    r.t = -1;
    r.li.style.display = '';
    r.x.x = calm.matches ? 0 : this.W + 230;
    r.x.v = 0;
    r.x.to = 0;
    this.rows.splice(at, 0, r);
    this._count();
    r.y.x = r.y.to;
    r.y.v = 0;
    this.wait = -1;
    if (this.hush) this.hush.end = true;
    this.none.textContent = '';
    this.tone.to = 0;
    play('pop', 0.45, 1.05);
    this.rope.kick(this.W - 30, 200, 40);
    if (!this.gone.length) {
      const b = r.li.querySelector('button');
      b.focus({ focusVisible: false });
    }
    go(this);
  }
  step(dt) {
    let busy = false;
    if (this.hold > 0 && (this.hold -= dt) <= 0) {
      this._count();
      this.rope.kick(this.W / 2, 160, 70);
    }
    if (this.hold > 0) busy = true;
    if (this.wait > 0) {
      busy = true;
      if ((this.wait -= dt) <= 0) {
        this.hush = { t: 0, z: 1 };
        this.tone.to = 1;
      }
    }
    const h = this.hush;
    if (h) {
      h.t += dt;
      if (h.end) {
        h.z -= dt / 0.14;
        if (h.z <= 0) this.hush = null;
      } else if (h.t > T.slow && !this.none.textContent) this.none.textContent = 'No messages';
      busy ||= h.end || h.t < T.slow + 0.1;
    }
    for (const { r } of this.gone)
      if (r.t >= 0 && r.li.style.display !== 'none') {
        r.t += dt * T.whip;
        busy = true;
        const k = clamp(r.t / 0.145),
          x = r.x0 + (this.W + 210) * k * k;
        if (k >= 1 || calm.matches) r.li.style.display = 'none';
        else
          r.li.style.transform = `translate(${x.toFixed(1)}px,${r.y.x.toFixed(1)}px) skewX(${(-26 * k).toFixed(1)}deg) scaleX(${(1 + 0.5 * k).toFixed(3)})`;
      }
    for (const r of this.rows) {
      if (!r.drag?.on) r.x.step(dt);
      r.y.step(dt);
      const on = Math.abs(r.x.x) > 0.05 ? r.x.x : 0;
      r.li.style.transform = `translate(${on.toFixed(1)}px,${r.y.x.toFixed(1)}px) skewX(${clamp(-on * 0.05, -9, 0).toFixed(1)}deg)`;
      busy ||= !r.x.still || !r.y.still;
    }
    return this.rope.step(dt) || busy;
  }
  paint(g) {
    const W = this.W,
      H = this.HH,
      n = this.nud.x,
      a = this.tone.x;
    g.save();
    g.translate(n, 0);
    const p = slab(
      0,
      0,
      W,
      H,
      20,
      (x) => this.rope.at(x) * 0.5,
      (x) => -this.rope.at(x) * 0.5,
    );
    box(g, p, 5);
    g.save();
    g.clip(p);
    if (a > 0.02)
      dots(
        g,
        0,
        H * 0.3,
        W,
        H,
        (x, y) => a * 1.15 * (Math.hypot((x - W / 2) / (W * 0.56), (y - H * 0.42) / (H * 0.6)) - 0.86) * 2.1,
      );
    g.restore();
    edge(g, p);
    g.restore();
    this.sec.style.transform = Math.abs(n) > 0.05 ? `translateX(${n.toFixed(2)}px)` : '';
    const h = this.hush;
    if (h) {
      const w = W * 0.36,
        S = T.quiet,
        k = calm.matches ? 1 : clamp(h.t / T.slow);
      hush(g, W / 2 - w / 2, w, HEAD + ROW * 1.5 - 12, S, k, clamp(h.z));
    }
    this.marks('puff', 'line', 'word');
    this.loose();
  }
}
define('loud-inbox', LoudInbox);
