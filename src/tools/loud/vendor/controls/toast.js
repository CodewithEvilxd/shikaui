// uses: art=po,poL,poR,poO,n1,n2,puff snd=pop,drop,key
// ───────── loud-toast ─────────
// ポン is a light pop. The word bursts up out of the message, the message inflates under it, then the word flies off and the message stays to be read.
knobs({
  size: { value: 92, min: 50, max: 140, step: 2, group: 'Word', label: 'Pop size' },
  linger: { value: 0.62, min: 0.2, max: 2, step: 0.02, group: 'Motion', label: 'How long the word stays' },
  read: { value: 2.6, min: 1, max: 6, step: 0.1, group: 'Motion', label: 'Seconds to read' },
  bounce: { value: 14, min: 7, max: 30, step: 1, group: 'Motion', label: 'Damping' },
});
const TH2 = 52;
class LoudToast extends Stage {
  static css = `:host{height:${TH2}px;min-width:196px;text-align:center}.t{display:block;padding:0 30px;line-height:${TH2}px;white-space:nowrap;-webkit-text-stroke:0;transform:scale(0);will-change:transform}`;
  bleed = [150, 250, 150, 150];
  html() {
    return '<span class="t" role="status"></span>';
  }
  setup() {
    this.txt = this.$('.t');
    this.z = this.spring(0, 460, 14);
    this.rope = new Rope(0, 196, 32, 3000, 19, 1500);
    this.live = 0;
    this.leave = 0;
  }
  sized() {
    this.rope.span(0, this.W);
  }
  show(text = 'Saved') {
    wake();
    const again = this.live > 0;
    if (this.st.length) this._throw(true);
    this.txt.textContent = '';
    this.txt.textContent = text;
    this._size();
    this.live = T.read + T.linger;
    this.shut = false;
    this.z.d = T.bounce;
    this.z.to = 1;
    if (calm.matches) this.z.x = 1;
    else if (again) this.z.v += 4;
    else {
      this.z.x = 0.15;
      this.z.v = 9;
    }
    const h = T.size * T.word,
      r = row(['po', 'n'], h, 0),
      W = this.W;
    play('pop', 0.9, again ? 1.12 : 1);
    this.mark('arcs', { x: W / 2, y: -h * 0.42, rx: r.w / 2 + 28, ry: h * 0.66, life: 0.5 });
    r.forEach((q, i) =>
      this.stand(q.g, W / 2 + q.x - r.w / 2, 6, h, {
        delay: 0.034 + i * 0.045,
        dur: 0.001,
        from: [0, 0],
        size: 0.2,
        kick: 1.45,
        d: 15,
        tilt: [-0.07, 0.07][i],
        bend: (x) => this._top(x),
        is: { i },
        land: (s) => {
          this.rope.kick(s.x, -520, 30);
          if (i) {
            this.leave = T.linger;
            play('key', 0.3, 1.3);
            this.mark('ticks', {
              x: W / 2,
              y: -h * 0.4,
              r: r.w * 0.62 + 22,
              set: [
                [-2.75, 0.8, 4.5],
                [-2.52, 1.1, 5],
                [-2.3, 0.8, 4.5],
                [-0.84, 0.8, 4.5],
                [-0.62, 1.1, 5],
                [-0.39, 0.8, 4.5],
              ],
            });
            this.puff(-4, 14, -66, -30, 40);
            this.puff(W + 4, 14, 66, -30, 40);
            this.puff(2, 34, -92, -4, 24);
            this.puff(W - 2, 34, 92, -4, 24);
          }
        },
      }),
    );
    go(this);
  }
  hide() {
    if (!this.live && this.shut) return;
    this.live = 0;
    this.shut = true;
    if (this.st.length) this._throw(true);
    this.z.d = 34;
    this.z.to = 0;
    if (calm.matches) this.z.x = 0;
    play('pop', 0.28, 0.72);
    this.puff(this.W * 0.2, 22, -50, -16, 26);
    this.puff(this.W * 0.8, 22, 50, -16, 26);
    go(this);
  }
  _throw(fast) {
    this.leave = 0;
    this.rope.kick(this.W / 2, 420, 60);
    play('drop', fast ? 0.2 : 0.36, 1.2);
    for (const s of [...this.st]) this.throw(s, [-130, 140][s.i], -620, [-3.8, 4.2][s.i], { life: 0.82 });
  }
  _top(x) {
    return this.rope.at(x) + (1 - clamp(this.z.x, 0, 1.2)) * TH2 * 0.5;
  }
  step(dt) {
    if (this.leave > 0 && (this.leave -= dt) <= 0) this._throw();
    if (this.live > 0 && (this.live -= dt) <= 0) this.hide();
    if (this.shut && this.z.x < 0.02) {
      this.txt.textContent = '';
      this.shut = 'done';
    }
    return this.rope.step(dt) || this.live > 0 || this.leave > 0;
  }
  paint(g) {
    const W = this.W,
      z = Math.max(0, this.z.x),
      sx = lerp(0.4, 1, clamp(z, 0, 1.4)) * clamp(z * 3);
    this.marks('puff', 'arcs');
    if (z > 0.03) {
      g.save();
      g.translate(W / 2, TH2 / 2);
      g.scale(sx, z);
      g.translate(-W / 2, -TH2 / 2);
      const p = slab(
        0,
        0,
        W,
        TH2,
        18,
        (x) => this.rope.at(x),
        (x) => -this.rope.at(x) * 0.2,
      );
      box(g, p, 4.6);
      g.save();
      g.clip(p);
      dots(g, 0, 0, W, TH2 + 4, (x, y) => 1.1 * (y / TH2 - 0.1) * (Math.abs(x - W / 2) / (W / 2) - 0.5) * 1.5);
      g.restore();
      edge(g, p);
      g.restore();
    }
    this.txt.style.transform = z > 0.03 ? `scale(${sx.toFixed(3)},${z.toFixed(3)})` : 'scale(0)';
    this.standing();
    this.loose();
    this.marks('ticks');
  }
}
define('loud-toast', LoudToast);
