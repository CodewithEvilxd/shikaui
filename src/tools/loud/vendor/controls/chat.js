// uses: art=hi,go1,go2,yu,n1,n2,do,puff snd=whoosh,don,key,pop,switch
// ───────── loud-chat ─────────
// Send and your line is thrown: ビュン, up the panel, and it slams down into the thread. The agent's dots hop while it thinks,
// then its answer is stamped in one word at a time and every word knocks a small ト off the paper.
// chat.addEventListener('send', (e) => e.detail.value); chat.thinking = true; chat.say('Done.') or chat.push('Do'), chat.push('ne.'), chat.end()
knobs({
  high: { value: 150, min: 40, max: 230, step: 5, group: 'Motion', label: 'How high it is thrown' },
  rush: { value: 1, min: 0.6, max: 1.8, step: 0.05, group: 'Motion', label: 'Throw speed' },
  pace: { value: 0.115, min: 0.04, max: 0.3, step: 0.005, group: 'Motion', label: 'Gap between words' },
  tall: { value: 74, min: 40, max: 110, step: 2, group: 'Word', label: 'Throw word size' },
});
const CW = 360,
  CH = 410,
  FH = 52,
  FI = 13,
  LHT = 22,
  PX = 15,
  PY = 10,
  GAP = 12,
  CF = `600 16px ${FONT}`;
class LoudChat extends Stage {
  static css = `:host{width:${CW}px;height:${CH}px}.log{position:absolute;z-index:1;left:4px;right:4px;top:8px;bottom:${FH + FI + 10}px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;outline-offset:-4px}.log::-webkit-scrollbar{display:none}.log:focus-visible{outline:3px solid ${INK};border-radius:18px}ul{position:relative;margin:0;padding:0;list-style:none;min-height:100%}li{position:absolute;font:${CF};line-height:${LHT}px;padding:${PY}px ${PX}px;white-space:pre;color:transparent;-webkit-user-select:text;user-select:text}li::selection,li *::selection{background:#ffd90088}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.f{position:absolute;z-index:1;left:${FI}px;right:${FI}px;bottom:${FI}px;height:${FH}px;margin:0}input{position:absolute;inset:0;width:100%;height:100%;padding:0 58px 0 17px;font-size:17px;font-weight:600;border-radius:16px;caret-color:${INK};-webkit-user-select:text;user-select:text}input::placeholder{color:#7a746c;font-weight:500;opacity:1}input.m::placeholder{opacity:0}button{position:absolute;right:4px;top:4px;width:44px;height:44px;border-radius:13px}button:focus-visible{outline:3px solid ${INK};outline-offset:2px}`;
  bleed = [120, 150, 120, 170];
  html() {
    return `<div class="log" tabindex="-1"><ul role="log" aria-label="${this.safe('label', 'Conversation')}"></ul></div><span class="vh" role="status"></span><div class="f"><input type="text" placeholder="${this.safe('placeholder', 'Message')}" aria-label="${this.safe('placeholder', 'Message')}" enterkeyhint="send" autocomplete="off"><button type="button" aria-label="Send"></button></div>`;
  }
  setup() {
    this.box = this.$('.log');
    this.ul = this.$('ul');
    this.inp = this.$('input');
    this.btn = this.$('button');
    this.live = this.$('[role=status]');
    this.ms = [];
    this.lift = this.spring(0, 520, 34);
    this.sink = this.spring(0, 520, 18);
    this.f = this.spring(0, 620, 30);
    this.ready = this.spring(0, 700, 30);
    this.press = this.spring(0, 900, 30);
    this.rope = new Rope(0, 330, 44, 3000, 21, 1500);
    this.gone = [];
    this.q = [];
    this.wait = 0;
    this.open = false;
    this.inp.addEventListener('focus', () => {
      this.f.to = 1;
      go(this);
    });
    this.inp.addEventListener('blur', () => {
      this.f.to = 0;
      go(this);
    });
    this.inp.addEventListener('input', () => {
      this.ready.to = this.inp.value.trim() ? 1 : 0;
      go(this);
    });
    this.btn.addEventListener('pointerdown', () => {
      this.press.to = 1;
      go(this);
    });
    for (const k of ['pointerup', 'pointerleave', 'pointercancel'])
      this.btn.addEventListener(k, () => {
        this.press.to = 0;
        go(this);
      });
    // not a <form>: the browser drops one form nested in another, and the chat may sit in one
    const post = () => {
      wake();
      this.send();
      this.inp.focus({ preventScroll: true });
    };
    this.btn.addEventListener('click', post);
    this.inp.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      post();
    });
    this.box.addEventListener('scroll', () => go(this), { passive: true });
    this.kids((all) => {
      for (const p of all) this._add(p.dataset.from === 'me' ? 'me' : 'it', p.textContent.trim());
      go(this);
    });
  }
  sized() {
    this.rope.span(FI, this.W - FI);
    if (this.lw !== this.W && this.ms) {
      this.lw = this.W;
      for (const m of this.ms) this._wrap(m, true);
      this._stack();
    }
  }
  // wrap by hand, so the words on the canvas and the selectable text under them break in the same places
  _wrap(m, snap) {
    const g = this.g,
      max = Math.min(250, this.W * 0.68);
    g.save();
    g.font = CF;
    const sp = g.measureText(' ').width;
    let x = 0,
      line = 0,
      wide = 0;
    m.at = [];
    for (const w0 of m.words) {
      let w = w0;
      while (w) {
        let n = w.length,
          L = g.measureText(w).width;
        if (L > max) {
          while (n > 1 && g.measureText(w.slice(0, n)).width > max) n--;
          L = g.measureText(w.slice(0, n)).width;
        }
        if (x && x + L > max) {
          x = 0;
          line++;
        }
        m.at.push({ s: w.slice(0, n), x, w: L, line });
        wide = Math.max(wide, x + L);
        x += L + sp;
        w = w.slice(n);
      }
    }
    g.restore();
    const was = m.h;
    m.w = m.think ? 66 : wide + PX * 2;
    m.h = m.think ? LHT + PY * 2 : (line + 1) * LHT + PY * 2;
    m.bw.to = m.w;
    if (snap) m.bw.x = m.w;
    m.lines = m.at
      .reduce((a, q) => {
        (a[q.line] ||= []).push(q.s);
        return a;
      }, [])
      .map((l) => l.join(' '))
      .join('\n');
    return m.h - (was ?? m.h);
  }
  _stack() {
    const view = this.box.clientHeight,
      total = this.ms.reduce((a, m) => a + m.h + GAP, 12),
      top = Math.max(0, view - total);
    this.ul.style.height = Math.max(view, total) + 'px';
    let y = top + 8;
    for (const m of this.ms) {
      m.y = y;
      m.x = m.who === 'me' ? this.W - 16 - m.w : 16;
      y += m.h + GAP;
      Object.assign(m.li.style, { top: m.y + 'px', left: m.x - 4 + 'px', height: m.h + 'px', width: m.w + 'px' });
    }
  }
  _grow(dh) {
    const b = this.box,
      stick = b.scrollHeight - b.scrollTop - b.clientHeight < 60;
    this._stack();
    if (stick || this.force) {
      b.scrollTop = 1e6;
      if (!calm.matches) this.lift.x += dh;
    }
    this.force = false;
  }
  _add(who, text, o = {}) {
    const li = document.createElement('li'),
      m = {
        who,
        words: text ? text.split(/\s+/) : [],
        li,
        bw: new Spring(0, 620, 34),
        sq: new Spring(1, 520, 15),
        j: new Spring(0, 420, 16),
        t: 0,
        wt: 9,
        ...o,
      };
    this._wrap(m, true);
    this.ms.push(m);
    this.ul.append(li);
    this._write(m);
    if (o.think || o.fly !== undefined) this._grow(m.h + GAP);
    else if (this.W) this._stack();
    return m;
  }
  _write(m) {
    m.li.innerHTML = `<span class="vh">${m.who === 'me' ? 'You' : this.safe('name', 'Agent')}: </span>`;
    m.li.append(m.lines);
  }
  get value() {
    return this.inp.value;
  }
  set value(v) {
    this.inp.value = v;
    this.ready.to = v.trim() ? 1 : 0;
    go(this);
  }
  send() {
    const text = this.inp.value.trim();
    if (!text) {
      this.rope.kick(this.W / 2, 170, 50);
      play('key', 0.3, 0.7);
      go(this);
      return;
    }
    this.value = '';
    this.force = true;
    const m = this._add('me', text, calm.matches ? {} : { fly: 0 });
    if (calm.matches) {
      this.force = true;
      this._grow(0);
      play('don', 0.4, 1.1);
    } else {
      play('whoosh', 0.9, 1);
      this.sink.v += 170;
      this.rope.kick(FI + 60, 620, 60);
      this.press.v += 6;
      const h = T.tall * T.word,
        r = row(['bi', ['yu', 0.72], 'n'], h, -0.04),
        x0 = Math.max(8, Math.min(this.W * 0.36, this.W - 40 - m.w - r.w * 0.35) - r.w / 2),
        y0 = this.HH - FH - 20;
      m.word = r.map((c, i) => ({ g: c.g, h: c.h, x: x0 + c.x + i * 8, y: y0 - 18 - i * h * 0.4, t: -0.02 - i * 0.05, i }));
    }
    this.emit('send', { value: text });
    go(this);
    return m;
  }
  get thinking() {
    return !!this.cur?.think;
  }
  set thinking(v) {
    if (v && !this.cur) {
      this.cur = this._add('it', '', { think: true, pop: 0 });
      this.live.textContent = `${this.attr('name', 'Agent')} is thinking`;
    } else if (!v && this.cur?.think) {
      this._drop(this.cur);
      this.cur = null;
      this.live.textContent = '';
    }
    go(this);
  }
  _drop(m) {
    this.ms = this.ms.filter((q) => q !== m);
    m.li.remove();
    this._stack();
  }
  push(text) {
    if (!this.cur) this.cur = this._add('it', '', { think: true, pop: 0 });
    const c = this.cur;
    c.tail = (c.tail || '') + text;
    const parts = c.tail.split(/\s+/);
    c.tail = parts.pop();
    this.q.push(...parts.filter(Boolean));
    this.open = true;
    go(this);
  }
  end() {
    if (this.cur?.tail) {
      this.q.push(this.cur.tail);
      this.cur.tail = '';
    }
    this.open = false;
    go(this);
  }
  say(text) {
    this.push(text);
    this.end();
    return new Promise((ok) => {
      this.done = ok;
    });
  }
  _next() {
    const m = this.cur,
      w = this.q.shift(),
      first = m.think;
    m.think = false;
    m.words.push(w);
    const dh = this._wrap(m, calm.matches);
    if (dh) this._grow(dh);
    else this._stack();
    m.wt = 0;
    this.wait = T.pace * (/[.!?]$/.test(w) ? 3.2 : /[,:;]$/.test(w) ? 2 : 1) + Math.min(0.08, w.length * 0.006);
    play('key', 0.42, rnd(0.86, 1.1));
    if (first) {
      m.sq.v += 3;
      play('pop', 0.35, 1.1);
    }
    this.n = (this.n || 0) + 1;
    if (!calm.matches) {
      m.j.v += 40;
      const a = m.at.at(-1),
        y = this._y(m) + PY + a.line * LHT;
      if (y > 0)
        this.toss('to', m.x + PX + a.x + a.w * 0.5, y + 8, rnd(19, 27) * T.word, rnd(-90, 150), rnd(-330, -240), rnd(-5, 5), {
          life: 0.46,
          pop: true,
        });
    }
    if (!this.q.length && !this.open) {
      this._write(m);
      this.live.textContent = '';
      this.cur = null;
      this.done?.();
      this.emit('said', { value: m.words.join(' ') });
    }
  }
  _y(m) {
    return m.y + 8 - this.box.scrollTop + this.lift.x + m.j.x;
  }
  step(dt) {
    let busy = this.rope.step(dt);
    this.wait -= dt;
    const flying = this.ms.some((m) => m.fly !== undefined);
    this.inp.classList.toggle('m', flying);
    if (this.cur && this.q.length && this.wait <= 0 && !flying) this._next();
    if (this.cur) busy = !calm.matches || this.q.length > 0 || busy;
    for (const m of this.ms) {
      m.t += dt;
      m.wt += dt;
      if (m.pop !== undefined) m.pop = Math.min(1, m.pop + dt / 0.1);
      for (const s of [m.bw, m.sq, m.j]) {
        s.step(dt);
        if (!s.still) busy = true;
      }
      if (m.wt < 0.12) busy = true;
      if (m.fly !== undefined) {
        busy = true;
        m.fly += dt * T.rush;
        for (const w of m.word || []) w.t += dt;
        if (m.fly > 0.42) {
          m.fly = undefined;
          m.sq.x = 0.62;
          m.sq.v = 0;
          play('don', 0.62, 1.05);
          this.sink.v += 200;
          this.rope.kick(this.W - 60, 420, 60);
          this.mark('ticks', {
            x: m.x + m.w / 2,
            y: this._y(m) + m.h / 2,
            r: m.w * 0.42 + 14,
            len: 16,
            set: [
              [-2.75, 0.8, 4.5],
              [-2.5, 1.1, 5],
              [-0.62, 1.1, 5],
              [-0.36, 0.8, 4.5],
            ],
          });
          this.puff(m.x + 4, this._y(m) + m.h, -70, -8, 30);
          this.puff(m.x + m.w - 4, this._y(m) + m.h, 50, -8, 24);
          const i = this.ms.indexOf(m);
          for (let k = 0; k < i; k++) this.ms[k].j.v -= 170 / (1 + (i - k) * 0.5);
          for (const w of m.word || []) this.toss(w.g, w.x, w.y + w.h / 2, w.h, -170 + w.i * 50, -250, -3 + w.i, { life: 0.6 });
          m.word = null;
        }
      }
    }
    return busy || this.lift.x > 0.1;
  }
  _bubble(g, m, x, y, w, h, o = {}) {
    const me = m.who === 'me',
      r = Math.min(17, h / 2),
      p = new Path2D(),
      tx = me ? x + w - 20 : x + 20,
      s = me ? 1 : -1;
    const c = slab(x, y, w, h, r);
    p.addPath(c);
    const tail = new Path2D(),
      [ex, ey] = o.tail || [tx + s * 13, y + h + 9],
      half = o.tail ? 13 : 7;
    const bx = o.tail ? x + w / 2 : tx;
    tail.moveTo(bx - half, y + h - 3);
    tail.lineTo(ex, ey);
    tail.lineTo(bx + half, y + h - 3);
    tail.closePath();
    const off = me ? 3.6 : 0;
    if (off) {
      g.save();
      g.translate(off, off);
      g.fillStyle = g.strokeStyle = T.flat;
      g.lineWidth = 2.8;
      g.fill(c);
      g.stroke(c);
      g.fill(tail);
      g.stroke(tail);
      g.restore();
    }
    g.lineWidth = 2.8;
    g.strokeStyle = INK;
    g.stroke(c);
    g.stroke(tail);
    g.fillStyle = PAPER;
    g.fill(c);
    g.fill(tail);
    g.lineWidth = 2.8;
    g.stroke(c);
    g.fillStyle = PAPER;
    g.beginPath();
    g.moveTo(bx - half + 1.6, y + h - 4);
    g.lineTo(lerp(bx - half, ex, 0.5) + 1.2, lerp(y + h, ey, 0.5) - 1);
    g.lineTo(lerp(bx + half, ex, 0.5) - 1.2, lerp(y + h, ey, 0.5) - 1);
    g.lineTo(bx + half - 1.6, y + h - 4);
    g.fill();
  }
  _text(g, m, x, y) {
    g.font = CF;
    g.textBaseline = 'middle';
    g.fillStyle = INK;
    const n = m.at.length;
    m.at.forEach((a, i) => {
      const k = i === n - 1 && !calm.matches ? out(clamp(m.wt / 0.09)) : 1,
        cx = x + PX + a.x,
        cy = y + PY + a.line * LHT + LHT / 2 + 0.5;
      if (k >= 1) {
        g.fillText(a.s, cx, cy);
        return;
      }
      const z = lerp(1.9, 1, k);
      g.save();
      g.translate(cx + a.w / 2, cy);
      g.scale(z, z);
      g.fillText(a.s, -a.w / 2, 0);
      g.restore();
    });
  }
  paint(g) {
    const W = this.W,
      H = this.HH,
      dy = this.sink.x * 0.35,
      t = Loud.clock;
    g.save();
    g.translate(0, dy);
    const p = slab(0, 0, W, H, 26);
    box(g, p, 4.8);
    g.save();
    g.clip(p);
    dots(g, 0, 0, W, H, (x, y) => 0.95 * clamp(1 - Math.min(Math.hypot(x, (H - y) * 0.7), Math.hypot(W - x, y * 0.7)) / 92));
    g.restore();
    const fT = H - FI - FH,
      fly = this.ms.filter((m) => m.fly !== undefined);
    g.save();
    g.beginPath();
    g.rect(1, 2, W - 2, fT - 6);
    g.clip();
    for (const m of this.ms) {
      if (m.fly !== undefined) continue;
      const y = this._y(m);
      if (y > fT + 60 || y + m.h < -30) continue;
      const pz = m.pop === undefined ? 1 : out(m.pop),
        z = m.sq.x,
        w = m.bw.x,
        ax = m.who === 'me' ? m.x + m.w - 20 : m.x + 20,
        ay = y + m.h;
      g.save();
      g.translate(ax, ay);
      g.scale((1 + (1 - z) * 0.35) * pz, z * pz);
      g.translate(-ax, -ay);
      this._bubble(g, m, m.who === 'me' ? m.x + m.w - w : m.x, y, w, m.h);
      if (m.think) {
        g.fillStyle = INK;
        for (let i = 0; i < 3; i++) {
          const q = calm.matches ? 0 : Math.max(0, Math.sin(t * 7.2 - i * 0.85)),
            s = calm.matches ? 1 : 1 + 0.35 * Math.max(0, 0.25 - q) * 2;
          g.beginPath();
          g.ellipse(m.x + 20 + i * 13.5, y + m.h / 2 + 3 - q * 10, 4.4 * s, 4.4 / s, 0, 0, TAU);
          g.fill();
        }
      } else this._text(g, m, m.x, y);
      g.restore();
    }
    g.restore();
    // the field you type in
    const q = slab(
        FI,
        fT,
        W - FI * 2,
        FH,
        16,
        (x) => this.rope.at(x) * 0.5,
        (x) => this.rope.at(x) * 0.2,
      ),
      fo = this.f.x;
    g.fillStyle = PAPER;
    g.fill(q);
    edge(g, q, lerp(2.6, 3.8, fo));
    const bx = W - FI - 26,
      by = fT + 26,
      rd = this.ready.x,
      pr = this.press.x;
    g.save();
    g.translate(bx, by);
    g.scale(1 - 0.1 * pr, 1 - 0.1 * pr);
    const b = slab(-19, -19, 38, 38, 12);
    g.globalAlpha = 1;
    if (rd > 0.02) {
      g.save();
      g.scale(lerp(0.6, 1, rd), lerp(0.6, 1, rd));
      g.fillStyle = INK;
      g.globalAlpha = clamp(rd * 1.6);
      g.fill(b);
      g.restore();
    }
    g.beginPath();
    g.moveTo(-10, 0.5);
    g.lineTo(11, -10);
    g.lineTo(3.5, 11);
    g.lineTo(-0.5, 3);
    g.closePath();
    g.moveTo(-0.5, 3);
    g.lineTo(11, -10);
    g.lineWidth = 2.4;
    g.lineJoin = 'round';
    g.strokeStyle = rd > 0.5 ? T.flat : '#8c867e';
    g.stroke();
    g.restore();
    edge(g, p);
    g.restore();
    this.marks('puff');
    const L = [];
    for (const m of fly) {
      const k = clamp(m.fly / 0.42),
        up = 0.58,
        y1 = this._y(m) - this.lift.x,
        ya = Math.max(-46, y1 - T.high),
        y0 = fT + 4,
        x1 = m.x,
        x0 = Math.min(FI + 4, x1);
      let x, y, sx, sy, r;
      if (k < up) {
        const e = out(k / up);
        y = lerp(y0, ya, e);
        x = lerp(x0, x1, e);
        sy = 1 + 0.32 * (1 - e);
        sx = 1 - 0.14 * (1 - e);
        r = -0.16 * Math.sin(e * Math.PI) - 0.05 * e;
      } else {
        const e = ((k - up) / (1 - up)) ** 2.2;
        y = lerp(ya, y1, e);
        x = x1;
        sy = 1 + 0.2 * e;
        sx = 1 - 0.08 * e;
        r = -0.05 * (1 - e);
      }
      const cx = x + m.w / 2,
        cy = y + m.h / 2;
      for (const w of m.word || []) if (w.t > 0) put(L, w.g, w.x, w.y, w.h * lerp(1.6, 1, out(clamp(w.t / 0.07))), { r: -0.16 });
      if (k < up) {
        g.fillStyle = INK;
        for (const [q2, l] of [
          [-0.34, 60],
          [0.02, 100],
          [0.36, 70],
        ]) {
          const a = cx + q2 * m.w,
            e = y + m.h + 10;
          lens(g, a, e, a + (x0 - x1) * 0.2, Math.min(e + l, y0 + 20), 2.6 * (1 - k));
        }
      }
      g.save();
      g.translate(cx, cy);
      g.rotate(r);
      g.scale(sx, sy);
      g.translate(-m.w / 2, -m.h / 2);
      const tl = k < up ? [m.w / 2 + (x0 + 40 - cx) * 0.7, m.h + Math.min(120, y0 + 10 - y - m.h) * (1 - k * 0.6)] : null;
      this._bubble(g, m, 0, 0, m.w, m.h, tl && tl[1] > m.h + 12 ? { tail: tl } : {});
      this._text(g, m, 0, 0);
      g.restore();
    }
    if (L.length) letters(g, L);
    this.loose();
    this.marks('ticks');
  }
}
define('loud-chat', LoudChat);
