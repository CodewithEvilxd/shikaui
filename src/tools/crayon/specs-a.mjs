// Z-Crayon Component Specs #1-#50: Core Crayon Craft (25) + Forms, Fields & Inputs (25)
// Every entry compiles into a standalone zero-dependency Shadow DOM Web Component (`<crayon-<slug>>`).

export const SPECS_A = [
  // ===== GROUP A: CORE CRAYON CRAFT (#1-#25) =====
  {
    id: 'button', cat: 'Core Craft', name: 'Crayon Pill Button',
    how: 'Nine-slice wax pill button (solid/outline/ghost) with playful tilt, press squish & busy spinner.',
    demoHtml: `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><crayon-button>Press me</crayon-button><crayon-button variant="outline" icon="help">How to play</crayon-button><crayon-button variant="ghost" icon="sparkle">Ghost</crayon-button></div>`,
    code: `
class CrayonButton extends fx.Base {
  static css = \`.busy{display:inline-flex;align-items:center;gap:.35em}.busy .cr-icon{font-size:1.15em}\`;
  render() {
    const v = this.getAttribute('variant') || 'solid';
    const sz = this.getAttribute('size') || '';
    const ico = this.getAttribute('icon');
    const dis = this.hasAttribute('disabled') ? ' disabled' : '';
    const cls = \`cr-btn is-\${v}\${sz ? ' is-' + sz : ''}\`;
    return \`<button class="\${cls}" type="button"\${dis}>\${ico ? fx.iconHtml(ico) : ''}<span><slot>Press me</slot></span></button>\`;
  }
  setup() {
    const b = this.$('button');
    let busy = false;
    b.addEventListener('click', () => {
      if (busy || b.disabled) return;
      fx.sfx('tap');
      this.emit('press', { label: this.textContent.trim() });
      if (this.hasAttribute('loading-demo')) {
        busy = true;
        const old = b.innerHTML;
        b.innerHTML = \`<span class="busy">\${fx.iconHtml('loading', 'cr-spin')} Working...</span>\`;
        setTimeout(() => { b.innerHTML = old; busy = false; fx.sfx('chime'); }, 900);
      }
    });
  }
}
fx.define('crayon-button', CrayonButton);`
  },
  {
    id: 'icon-button', cat: 'Core Craft', name: 'Disc Icon Button',
    how: 'Hand-drawn circular wax disc icon trigger with toggleable aria-pressed state.',
    demoHtml: `<div style="display:flex;gap:12px;align-items:center"><crayon-icon-button icon="heart" toggle label="Favorite"></crayon-icon-button><crayon-icon-button icon="previous" variant="outline" label="Prev"></crayon-icon-button><crayon-icon-button icon="next" variant="solid" label="Next"></crayon-icon-button><crayon-icon-button icon="help" variant="ghost" label="Help"></crayon-icon-button></div>`,
    code: `
class CrayonIconButton extends fx.Base {
  render() {
    const v = this.getAttribute('variant') || 'outline';
    const ico = this.getAttribute('icon') || 'heart';
    const sz = this.getAttribute('size') || '';
    const lbl = this.getAttribute('label') || ico;
    const pressed = this.hasAttribute('pressed') ? 'true' : 'false';
    return \`<button class="cr-ibtn is-\${v}\${sz ? ' is-' + sz : ''}" type="button" aria-label="\${fx.esc(lbl)}" aria-pressed="\${pressed}">\${fx.iconHtml(ico)}</button>\`;
  }
  setup() {
    const b = this.$('button');
    b.addEventListener('click', () => {
      const next = b.getAttribute('aria-pressed') !== 'true';
      if (this.hasAttribute('toggle')) b.setAttribute('aria-pressed', String(next));
      fx.sfx(next ? 'pop' : 'tap');
      this.emit('change', { icon: this.getAttribute('icon') || 'heart', pressed: next });
    });
  }
}
fx.define('crayon-icon-button', CrayonIconButton);`
  },
  {
    id: 'button-group', cat: 'Core Craft', name: 'Crayon Button Group',
    how: 'Coordinated horizontal or vertical row of wax buttons with active selection highlight.',
    demoHtml: `<crayon-button-group></crayon-button-group>`,
    code: `
class CrayonButtonGroup extends fx.Base {
  static css = \`.grp{display:inline-flex;flex-wrap:wrap;gap:.5rem}.grp.vert{flex-direction:column}\`;
  render() {
    const items = (this.getAttribute('items') || 'Sketch,Color,Frame,Share').split(',').map((s) => s.trim()).filter(Boolean);
    const active = this.getAttribute('value') || items[0];
    return \`<div class="grp\${this.getAttribute('orientation') === 'vertical' ? ' vert' : ''}" role="group">
      \${items.map((x) => \`<button class="cr-btn \${x === active ? 'is-solid' : 'is-outline'} is-sm" data-v="\${fx.esc(x)}" aria-pressed="\${x === active}" type="button">\${fx.esc(x)}</button>\`).join('')}
    </div>\`;
  }
  setup() {
    this.$$('button').forEach((btn) => btn.addEventListener('click', () => {
      this.$$('button').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-solid', on);
        b.classList.toggle('is-outline', !on);
        b.setAttribute('aria-pressed', String(on));
      });
      fx.sfx('tap');
      this.emit('change', { value: btn.dataset.v });
    }));
  }
}
fx.define('crayon-button-group', CrayonButtonGroup);`
  },
  {
    id: 'play-button', cat: 'Core Craft', name: 'Wax Play Disc',
    how: 'Iconic saturated wax disc with white crayon glint that morphs between play & pause.',
    demoHtml: `<div style="display:flex;gap:16px;align-items:center"><crayon-play-button size="sm"></crayon-play-button><crayon-play-button></crayon-play-button></div>`,
    code: `
class CrayonPlayButton extends fx.Base {
  render() {
    const sz = this.getAttribute('size') || '';
    const on = this.hasAttribute('playing');
    return \`<button class="cr-play\${sz ? ' is-' + sz : ''}\${on ? ' is-playing' : ''}" type="button" aria-label="\${on ? 'Pause' : 'Play'}" aria-pressed="\${on}">\${fx.iconHtml(on ? 'pause' : 'play')}</button>\`;
  }
  setup() {
    const b = this.$('button');
    let playing = this.hasAttribute('playing');
    b.addEventListener('click', () => {
      playing = !playing;
      b.classList.toggle('is-playing', playing);
      b.setAttribute('aria-pressed', String(playing));
      b.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      b.innerHTML = fx.iconHtml(playing ? 'pause' : 'play');
      fx.sfx(playing ? 'pop' : 'tap');
      this.emit('change', { playing });
    });
  }
}
fx.define('crayon-play-button', CrayonPlayButton);`
  },
  {
    id: 'audio-player', cat: 'Core Craft', name: 'Sketchbook Audio Player',
    how: 'Taped sketchbook audio card with live Web Audio synth melody loop, seek rail & transport.',
    demoHtml: `<crayon-audio-player></crayon-audio-player>`,
    code: `
class CrayonAudioPlayer extends fx.Base {
  static css = \`
    .card{max-width:21rem;width:100%;text-align:center}
    .stk{position:absolute;top:-.85rem;right:-.6rem;font-size:2.3rem;transform:rotate(14deg);pointer-events:none}
    .title{font:700 1.4rem/1.15 var(--cr-marker);transform:rotate(-.6deg);margin:0 0 .15rem}
    .sub{font-size:.95rem;color:var(--cr-muted);margin:0 0 .65rem}
    .tl{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.55rem;font-variant-numeric:tabular-nums;font-size:.92rem;margin-bottom:.65rem}
    .rail{position:relative;height:1.5rem;display:flex;align-items:center;cursor:pointer}
    .rail::before{content:"";position:absolute;inset:0;background:var(--cr-ink);-webkit-mask:var(--cr-rail) center/100% 72% no-repeat;mask:var(--cr-rail) center/100% 72% no-repeat}
    .fill{position:relative;height:100%;width:var(--p,0%);background:var(--cr-paint);-webkit-mask:var(--cr-rail) left center/220px 120% no-repeat;mask:var(--cr-rail) left center/220px 120% no-repeat;pointer-events:none}
    .knob{position:absolute;left:var(--p,0%);top:50%;width:1.1rem;height:1.1rem;margin:-.55rem 0 0 -.55rem;border-radius:50%;border:2px solid var(--cr-ink);background:var(--cr-paint) var(--cr-wax) center/120px;pointer-events:none}
    .tr{display:flex;align-items:center;justify-content:center;gap:.5rem}
  \`;
  render() {
    return \`<div class="cr-card cr-taped card">
      \${fx.stickerHtml('note', 'stk')}
      <h4 class="title"><span class="cr-hl" id="ttl">Sketchbook Jam</span></h4>
      <p class="sub" id="art">ShikaFM Studio</p>
      <div class="tl"><span id="cur">0:00</span><div class="rail" id="rail" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="16" aria-valuenow="0" tabindex="0"><div class="fill" id="fill"></div><span class="knob" id="knob"></span></div><span>0:16</span></div>
      <div class="tr">
        <button class="cr-ibtn is-ghost is-sm" id="rep" type="button" aria-label="Repeat" aria-pressed="true">\${fx.iconHtml('repeat')}</button>
        <button class="cr-ibtn is-sm" id="prev" type="button" aria-label="Previous">\${fx.iconHtml('previous')}</button>
        <button class="cr-play is-sm" id="pp" type="button" aria-label="Play">\${fx.iconHtml('play')}</button>
        <button class="cr-ibtn is-sm" id="next" type="button" aria-label="Next">\${fx.iconHtml('next')}</button>
        <button class="cr-ibtn is-ghost is-sm" id="mut" type="button" aria-label="Mute">\${fx.iconHtml('volume')}</button>
      </div>
    </div>\`;
  }
  setup() {
    const tracks = [
      { title: 'Sketchbook Jam', artist: 'ShikaFM Studio', notes: [523,659,784,659,587,698,880,698] },
      { title: 'Wax & Paper', artist: 'Sketchbook Beats', notes: [440,523,659,784,659,523,587,494] },
      { title: 'Sunday Doodles', artist: 'Lo-Fi Marker', notes: [392,494,587,659,784,659,587,494] },
    ];
    let idx = 0, sec = 0, playing = false, muted = false, timer = null, ac = null;
    const ttl = this.$('#ttl'), art = this.$('#art'), cur = this.$('#cur'), rail = this.$('#rail'), pp = this.$('#pp'), mut = this.$('#mut'), rep = this.$('#rep');
    const sync = () => {
      const p = (sec / 16) * 100;
      rail.style.setProperty('--p', p.toFixed(1) + '%');
      rail.setAttribute('aria-valuenow', String(Math.round(sec)));
      cur.textContent = '0:' + String(Math.floor(sec)).padStart(2, '0');
    };
    const tone = (freq) => {
      if (muted || fx.isMuted()) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ac) ac = new AC();
        if (ac.state === 'suspended') ac.resume().catch(() => {});
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.type = 'triangle'; o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.38);
      } catch {}
    };
    const load = (n) => { idx = (n + tracks.length) % tracks.length; ttl.textContent = tracks[idx].title; art.textContent = tracks[idx].artist; sec = 0; sync(); };
    const setPlay = (on) => {
      playing = on;
      pp.classList.toggle('is-playing', on);
      pp.innerHTML = fx.iconHtml(on ? 'pause' : 'play');
      clearInterval(timer);
      if (on) {
        let step = 0;
        timer = setInterval(() => {
          tone(tracks[idx].notes[step++ % 8]);
          sec += 0.5;
          if (sec >= 16) {
            if (rep.getAttribute('aria-pressed') === 'true') sec = 0;
            else { setPlay(false); sec = 0; }
          }
          sync();
        }, 500);
      }
      this.emit('change', { playing, track: tracks[idx].title });
    };
    pp.addEventListener('click', () => setPlay(!playing));
    this.$('#prev').addEventListener('click', () => { load(idx - 1); fx.sfx('tap'); });
    this.$('#next').addEventListener('click', () => { load(idx + 1); fx.sfx('tap'); });
    rep.addEventListener('click', () => { const on = rep.getAttribute('aria-pressed') !== 'true'; rep.setAttribute('aria-pressed', String(on)); fx.sfx('tap'); });
    mut.addEventListener('click', () => { muted = !muted; mut.innerHTML = fx.iconHtml(muted ? 'mute' : 'volume'); fx.sfx('tap'); });
    rail.addEventListener('click', (e) => {
      const r = rail.getBoundingClientRect();
      sec = fx.clamp((e.clientX - r.left) / r.width) * 16;
      sync(); fx.sfx('tick');
    });
    this.teardown = () => clearInterval(timer);
  }
}
fx.define('crayon-audio-player', CrayonAudioPlayer);`
  },
  {
    id: 'avatar-builder', cat: 'Core Craft', name: 'Avatar Sketch Studio',
    how: 'Interactive hand-drawn portrait studio — randomize hair, mood, shirt, glasses & download SVG.',
    demoHtml: `<crayon-avatar-builder></crayon-avatar-builder>`,
    code: `
class CrayonAvatarBuilder extends fx.Base {
  static css = \`.wrap{display:flex;gap:.9rem;align-items:center;flex-wrap:wrap}.pic{width:104px;height:104px;flex:none}.pic svg{width:100%;height:100%;display:block}.ctrls{display:grid;gap:.45rem;flex:1;min-width:140px}\`;
  render() {
    return \`<div class="cr-card wrap">
      <div class="pic" id="pic"></div>
      <div class="ctrls">
        <div class="cr-row"><button class="cr-btn is-solid is-sm" id="rnd" type="button">\${fx.iconHtml('shuffle')} Shuffle</button><button class="cr-btn is-outline is-sm" id="dl" type="button">\${fx.iconHtml('download')} SVG</button></div>
        <div class="cr-row"><button class="cr-btn is-outline is-sm" id="hair" type="button">Hair</button><button class="cr-btn is-outline is-sm" id="expr" type="button">Mood</button><button class="cr-btn is-outline is-sm" id="gl" type="button">Specs</button></div>
      </div>
    </div>\`;
  }
  setup() {
    let st = { seed: 'studio', skin: 1, hairColor: 0, hairStyle: 0, expr: 0, shirt: 0, bg: 0, glasses: true };
    const pic = this.$('#pic');
    const draw = () => { pic.innerHTML = fx.avatarSvg(st); };
    draw();
    this.$('#rnd').addEventListener('click', () => {
      st = { seed: String(Math.random()), skin: Math.floor(Math.random()*5), hairColor: Math.floor(Math.random()*6), hairStyle: Math.floor(Math.random()*4), expr: Math.floor(Math.random()*4), shirt: Math.floor(Math.random()*7), bg: Math.floor(Math.random()*7), glasses: Math.random() > 0.5 };
      draw(); fx.sfx('pop'); this.emit('change', st);
    });
    this.$('#hair').addEventListener('click', () => { st.hairStyle = (st.hairStyle + 1) % 4; st.hairColor = (st.hairColor + 1) % 6; draw(); fx.sfx('tap'); });
    this.$('#expr').addEventListener('click', () => { st.expr = (st.expr + 1) % 4; draw(); fx.sfx('tap'); });
    this.$('#gl').addEventListener('click', () => { st.glasses = !st.glasses; draw(); fx.sfx('tap'); });
    this.$('#dl').addEventListener('click', () => {
      const blob = new Blob([fx.avatarSvg(st)], { type: 'image/svg+xml' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'crayon-avatar.svg'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 500);
      fx.sfx('chime');
    });
  }
}
fx.define('crayon-avatar-builder', CrayonAvatarBuilder);`
  },
  {
    id: 'avatar-portrait', cat: 'Core Craft', name: 'Sketch Avatar Portrait',
    how: 'Deterministic hand-drawn character avatar stack with wax tint rings.',
    demoHtml: `<div style="display:flex;gap:10px;align-items:center"><crayon-avatar-portrait seed="maya"></crayon-avatar-portrait><crayon-avatar-portrait seed="arjun"></crayon-avatar-portrait><crayon-avatar-portrait seed="sana"></crayon-avatar-portrait></div>`,
    code: `
class CrayonAvatarPortrait extends fx.Base {
  static css = \`.p{width:64px;height:64px;border-radius:16px;overflow:hidden;box-shadow:2px 3px 0 var(--cr-ink);cursor:pointer;transition:transform .15s}.p:hover{transform:rotate(-4deg) scale(1.06)}.p svg{width:100%;height:100%;display:block}\`;
  render() { return \`<div class="p" title="Click to regenerate">\${fx.avatarSvg({ seed: this.getAttribute('seed') || 'crayon' })}</div>\`; }
  setup() {
    this.$('.p').addEventListener('click', () => {
      const next = String(Math.random()).slice(2, 8);
      this.$('.p').innerHTML = fx.avatarSvg({ seed: next });
      fx.sfx('pop'); this.emit('change', { seed: next });
    });
  }
}
fx.define('crayon-avatar-portrait', CrayonAvatarPortrait);`
  },
  {
    id: 'crayon-picker', cat: 'Core Craft', name: '9-Crayon Color Picker',
    how: 'The signature interactive 9-wax-crayon selector — click any crayon to re-theme globally.',
    demoHtml: `<crayon-picker></crayon-picker>`,
    code: `
class CrayonPicker extends fx.Base {
  static css = \`
    .row{display:inline-flex;flex-wrap:wrap;gap:.2rem;align-items:end;padding:.55rem .2rem .35rem}
    button{position:relative;border:0;background:transparent;padding:0 .12rem .42rem;cursor:pointer;touch-action:manipulation;min-width:1.65rem}
    button.on .cr-crayon-w{transform:translateY(-.45rem) rotate(-5deg)}
    button.on::after{content:"";position:absolute;inset:auto 0 -.08rem;height:.48rem;background:var(--cp) var(--cr-wax);-webkit-mask:var(--cr-mark) center/100% 100% no-repeat;mask:var(--cr-mark) center/100% 100% no-repeat;transform:rotate(-5deg)}
    button:hover:not(.on) .cr-crayon-w{transform:translateY(-.22rem) rotate(5deg)}
  \`;
  render() {
    const cur = this.getAttribute('value') || fx.getColor();
    return \`<div class="row" role="radiogroup" aria-label="Pick a crayon">
      \${fx.crayons.map((c) => \`<button type="button" role="radio" data-c="\${c}" aria-label="\${c}" aria-checked="\${c === cur}" class="\${c === cur ? 'on' : ''}" style="--cp:\${fx.palette[c].paint}"><span class="cr-crayon-w" style="--cr-sz:1.65rem"></span></button>\`).join('')}
    </div>\`;
  }
  setup() {
    const sync = (val) => this.$$('button').forEach((b) => { const on = b.dataset.c === val; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
    this.$$('button').forEach((b) => b.addEventListener('click', () => {
      sync(b.dataset.c); fx.sfx('pop');
      if (!this.hasAttribute('local')) fx.setColor(b.dataset.c);
      this.emit('change', { value: b.dataset.c });
    }));
    const onTheme = (e) => { if (!this.hasAttribute('local')) sync(e.detail.color); };
    window.addEventListener('crayonchange', onTheme);
    this.teardown = () => window.removeEventListener('crayonchange', onTheme);
  }
}
fx.define('crayon-picker', CrayonPicker);`
  },
  {
    id: 'sticker', cat: 'Core Craft', name: 'Peelable Crayon Sticker',
    how: '16 authentic doodle stickers (planet, cassette, rainbow, sun, burst) with tilt bounce.',
    demoHtml: `<div style="display:flex;gap:12px;align-items:center"><crayon-sticker name="planet"></crayon-sticker><crayon-sticker name="cassette"></crayon-sticker><crayon-sticker name="rainbow"></crayon-sticker><crayon-sticker name="burst"></crayon-sticker></div>`,
    code: `
class CrayonSticker extends fx.Base {
  static css = \`.s{cursor:pointer;display:inline-grid;place-items:center;transition:transform .2s cubic-bezier(.3,1.5,.4,1)}.s:hover{transform:rotate(-10deg) scale(1.14)}.s:active{transform:rotate(8deg) scale(.92)}\`;
  render() {
    const n = this.getAttribute('name') || 'planet';
    return \`<span class="s" role="button" tabindex="0" title="Click to swap sticker">\${fx.stickerHtml(n)}</span>\`;
  }
  setup() {
    let i = Math.max(0, fx.stickers.indexOf(this.getAttribute('name') || 'planet'));
    const s = this.$('.s');
    const next = () => { i = (i + 1) % fx.stickers.length; const nm = fx.stickers[i]; s.innerHTML = fx.stickerHtml(nm); fx.sfx('pop'); this.emit('change', { name: nm }); };
    s.addEventListener('click', next);
    s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
  }
}
fx.define('crayon-sticker', CrayonSticker);`
  },
  {
    id: 'sticker-postcard', cat: 'Core Craft', name: 'Airmail Postcard',
    how: 'Hand-drawn airmail postcard with striped border, masking tape & interactive sticker remix.',
    demoHtml: `<crayon-sticker-postcard></crayon-sticker-postcard>`,
    code: `
class CrayonStickerPostcard extends fx.Base {
  static css = \`
    .pc{position:relative;max-width:21rem;width:100%;padding:12px;background:var(--cr-sheet);box-shadow:3px 4px 0 var(--cr-ink);border-radius:6px;
      background-image:repeating-linear-gradient(-45deg,#ec273b 0 8px,#fffef8 8px 15px,#105edc 15px 23px,#fffef8 23px 30px);background-size:100% 7px;background-repeat:repeat-x}
    .pc-b{border-top:7px solid transparent;padding:12px 10px 6px;background:var(--cr-sheet);border-radius:4px;text-align:center}
    .sky{display:flex;justify-content:center;align-items:center;gap:.4rem;padding:14px 8px;border:2px solid var(--cr-ink);border-radius:8px;background:color-mix(in srgb,var(--cr-fill) 32%,#e8f2ff) var(--cr-wax) center/180px;cursor:pointer}
    .cap{margin:10px 0 2px;font:700 1.25rem/1.15 var(--cr-marker)}
  \`;
  render() {
    return \`<div class="pc cr-taped"><div class="pc-b"><div class="sky" id="sky" title="Click to decorate">\${fx.stickerHtml('star')}\${fx.stickerHtml('planet')}\${fx.stickerHtml('heart')}</div><p class="cap">Drawn in ShikaUI!</p><span class="cr-muted">Click sky to remix stickers</span></div></div>\`;
  }
  setup() {
    this.$('#sky').addEventListener('click', () => {
      const picks = [0,1,2].map(() => fx.stickers[Math.floor(Math.random() * fx.stickers.length)]);
      this.$('#sky').innerHTML = picks.map((p) => fx.stickerHtml(p)).join('');
      fx.sfx('pop'); this.emit('remix', { stickers: picks });
    });
  }
}
fx.define('crayon-sticker-postcard', CrayonStickerPostcard);`
  },
  {
    id: 'icon', cat: 'Core Craft', name: '48-Icon Crayon Atlas',
    how: 'Hand-drawn 48-icon sprite atlas — click any icon to copy its name.',
    demoHtml: `<crayon-icon></crayon-icon>`,
    code: `
class CrayonIcon extends fx.Base {
  static css = \`.g{display:grid;grid-template-columns:repeat(6,1fr);gap:.32rem}.ic{appearance:none;border:1.5px solid transparent;border-radius:8px;background:var(--cr-sheet);padding:.35rem;cursor:pointer;font-size:1.35rem;display:grid;place-items:center}.ic:hover{border-color:var(--cr-ink);background:color-mix(in srgb,var(--cr-fill) 40%,var(--cr-sheet))}.st{margin-top:.35rem;font-size:.86rem;color:var(--cr-accent);min-height:1.2em}\`;
  render() {
    const sample = fx.icons.slice(0, 18);
    return \`<div class="g">\${sample.map((n) => \`<button class="ic" type="button" data-n="\${n}" title="\${n}">\${fx.iconHtml(n)}</button>\`).join('')}</div><div class="st" id="st">Click an icon to copy name (48 total)</div>\`;
  }
  setup() {
    this.$$('.ic').forEach((b) => b.addEventListener('click', async () => {
      await fx.copyText(b.dataset.n);
      this.$('#st').textContent = 'Copied "' + b.dataset.n + '"';
      fx.sfx('tick'); this.emit('select', { name: b.dataset.n });
    }));
  }
}
fx.define('crayon-icon', CrayonIcon);`
  },
  {
    id: 'paper', cat: 'Core Craft', name: 'Textured Paper Sheet',
    how: 'Warm grain sketchbook paper card with optional masking tape strip and pencil note.',
    demoHtml: `<crayon-paper tape>Sketched ideas stay warmer on cream paper.</crayon-paper>`,
    code: `
class CrayonPaper extends fx.Base {
  render() {
    const tape = this.hasAttribute('tape') ? ' cr-taped' : '';
    return \`<div class="cr-paper\${tape}" id="p" style="cursor:pointer" title="Click to toggle tape"><strong>Sketch Note</strong><div style="margin-top:.25rem"><slot>Warm textured paper sheet.</slot></div></div>\`;
  }
  setup() {
    this.$('#p').addEventListener('click', () => {
      const has = this.$('#p').classList.toggle('cr-taped');
      fx.sfx('tap'); this.emit('toggle-tape', { tape: has });
    });
  }
}
fx.define('crayon-paper', CrayonPaper);`
  },
  {
    id: 'callout', cat: 'Core Craft', name: 'Wax Callout Box',
    how: 'Framed crayon-tinted callout card with matching icon for tips, info & warnings.',
    demoHtml: `<crayon-callout kind="tip" title="Quick tip">Pick any wax crayon above to re-color the whole notebook live.</crayon-callout>`,
    code: `
class CrayonCallout extends fx.Base {
  static css = \`.co{display:flex;gap:.65rem;align-items:flex-start;padding:.75rem .95rem;border:2px solid transparent;border-image:url("\${fx.assets}frame.svg") 26 / .8rem stretch;border-radius:.8rem;background:color-mix(in srgb,var(--cr-fill) 32%,var(--cr-sheet)) var(--cr-wax) center/160px;cursor:pointer}.co .cr-icon{font-size:1.35rem;color:var(--cr-accent);margin-top:.1rem}\`;
  render() {
    const k = this.getAttribute('kind') || 'info';
    const ico = k === 'warn' ? 'warning' : k === 'tip' ? 'sparkle' : 'info';
    return \`<div class="co" id="co" title="Click to cycle callout tone">\${fx.iconHtml(ico)}<div><strong class="cr-lbl" id="tt" style="margin:0">\${fx.esc(this.getAttribute('title') || 'Note')}</strong><div><slot>Helpful sketchbook callout note.</slot></div></div></div>\`;
  }
  setup() {
    const kinds = [['Quick tip','yellow'],['Heads up','orange'],['Watch out','red'],['All set','green']];
    let i = 0;
    this.$('#co').addEventListener('click', () => {
      i = (i + 1) % kinds.length;
      this.$('#tt').textContent = kinds[i][0];
      this.setAttribute('data-crayon', kinds[i][1]);
      fx.sfx('tap'); this.emit('change', { tone: kinds[i][0] });
    });
  }
}
fx.define('crayon-callout', CrayonCallout);`
  },
  {
    id: 'highlight', cat: 'Core Craft', name: 'Marker Highlighter',
    how: 'Hand-drawn wax highlighter mark behind text — click to cycle highlight styles.',
    demoHtml: `<crayon-highlight>Highlighted with real wax!</crayon-highlight>`,
    code: `
class CrayonHighlight extends fx.Base {
  static css = \`.t{font:700 1.25rem/1.3 var(--cr-marker);cursor:pointer;user-select:none}\`;
  render() { return \`<span class="t"><span class="cr-hl" id="h"><slot>Highlighted note</slot></span></span>\`; }
  setup() {
    let i = 0;
    this.$('#h').addEventListener('click', () => {
      i = (i + 1) % fx.crayons.length;
      const c = fx.crayons[i];
      this.setAttribute('data-crayon', c);
      fx.sfx('tap'); this.emit('change', { color: c });
    });
  }
}
fx.define('crayon-highlight', CrayonHighlight);`
  },
  {
    id: 'heading', cat: 'Core Craft', name: 'Kalam Marker Heading',
    how: 'Expressive Kalam Bold heading primitive with crayon accent and underline mark.',
    demoHtml: `<crayon-heading>Notebook Heading</crayon-heading>`,
    code: `
class CrayonHeading extends fx.Base {
  static css = \`h2{margin:0;font:700 1.65rem/1.15 var(--cr-marker);color:var(--cr-ink);cursor:pointer;display:inline-flex;align-items:center;gap:.3em}h2:hover{color:var(--cr-accent)}.u{display:block;height:.48rem;margin-top:.1rem;background:var(--cr-paint);-webkit-mask:var(--cr-mark) center/100% 100% no-repeat;mask:var(--cr-mark) center/100% 100% no-repeat}\`;
  render() { return \`<h2 id="h" title="Click to cycle underline color"><slot>Notebook Heading</slot></h2><span class="u" aria-hidden="true"></span>\`; }
  setup() {
    let i = 0;
    this.$('#h').addEventListener('click', () => {
      i = (i + 1) % fx.crayons.length;
      const c = fx.crayons[i];
      this.setAttribute('data-crayon', c);
      fx.sfx('tap'); this.emit('change', { color: c });
    });
  }
}
fx.define('crayon-heading', CrayonHeading);`
  },
  {
    id: 'text', cat: 'Core Craft', name: 'Patrick Hand Copy',
    how: 'Editorial handwriting text block with lead, muted, and crayon accent variants.',
    demoHtml: `<crayon-text>Patrick Hand makes interfaces feel genuinely human and friendly.</crayon-text>`,
    code: `
class CrayonText extends fx.Base {
  static css = \`p{margin:0;font:400 1.14rem/1.45 var(--cr-hand);color:var(--cr-ink)}p.ac{color:var(--cr-accent)}p.mt{color:var(--cr-muted)}\`;
  render() {
    const cls = this.getAttribute('tone') === 'accent' ? 'ac' : this.getAttribute('tone') === 'muted' ? 'mt' : '';
    return \`<p class="\${cls}"><slot>Warm handwritten paragraph text.</slot></p>\`;
  }
}
fx.define('crayon-text', CrayonText);`
  },
  {
    id: 'link', cat: 'Core Craft', name: 'Wavy Underline Link',
    how: 'Crayon-accent link that turns into a playful wavy underline on hover.',
    demoHtml: `<crayon-link href="#components">Explore all 100 crayons</crayon-link>`,
    code: `
class CrayonLink extends fx.Base {
  static css = \`a{display:inline-flex;align-items:center;gap:.3em;color:var(--cr-accent);font:700 1.08rem/1.2 var(--cr-marker);text-decoration:underline .11em;text-underline-offset:.2em;cursor:pointer}a:hover{text-decoration-style:wavy}\`;
  render() {
    const href = this.getAttribute('href') || '#vault';
    return \`<a href="\${fx.esc(href)}" id="a"><slot>Crayon link</slot>\${fx.iconHtml('external')}</a>\`;
  }
  setup() {
    this.$('#a').addEventListener('click', (e) => {
      if (this.$('#a').getAttribute('href') === '#components') e.preventDefault();
      fx.sfx('tap'); this.emit('navigate', { href: this.$('#a').getAttribute('href') });
    });
  }
}
fx.define('crayon-link', CrayonLink);`
  },
  {
    id: 'separator', cat: 'Core Craft', name: 'Crayon Rail Divider',
    how: 'Hand-drawn horizontal crayon divider rule with ink or accent color toggle.',
    demoHtml: `<div style="width:100%;display:grid;gap:10px"><crayon-separator></crayon-separator><crayon-separator paint></crayon-separator></div>`,
    code: `
class CrayonSeparator extends fx.Base {
  render() { return \`<div role="separator" id="sp" class="cr-rail\${this.hasAttribute('paint') ? ' is-paint' : ''}" style="cursor:pointer" title="Click to toggle ink/paint"></div>\`; }
  setup() {
    this.$('#sp').addEventListener('click', () => {
      const p = this.$('#sp').classList.toggle('is-paint');
      fx.sfx('tap'); this.emit('toggle', { paint: p });
    });
  }
}
fx.define('crayon-separator', CrayonSeparator);`
  },
  {
    id: 'flow', cat: 'Core Craft', name: 'Sketch Flowchart',
    how: 'Hand-drawn vertical flow diagram with crayon arrows and parallel fork box.',
    demoHtml: `<crayon-flow></crayon-flow>`,
    code: `
class CrayonFlow extends fx.Base {
  static css = \`.fl{display:grid;justify-items:center;gap:.12rem;width:100%;font:700 .98rem/1.2 var(--cr-marker)}.nd{appearance:none;cursor:pointer;padding:.42rem .9rem;border:.22rem solid transparent;border-image:url("\${fx.assets}frame.svg") 26 / .8rem stretch;border-radius:.7rem;background:var(--cr-sheet);color:var(--cr-ink)}.nd.on{background:color-mix(in srgb,var(--cr-fill) 65%,var(--cr-sheet)) var(--cr-wax) center/160px}.ar{color:var(--cr-accent);font-size:1.25rem;transform:rotate(90deg)}\`;
  render() {
    const steps = (this.getAttribute('steps') || 'Idea,Sketch,Ship!').split(',').map((s) => s.trim());
    return \`<div class="fl">\${steps.map((s, i) => \`\${i ? \`<span class="ar">\${fx.iconHtml('arrow-right')}</span>\` : ''}<button type="button" class="nd\${i === 0 ? ' on' : ''}" data-i="\${i}">\${fx.esc(s)}</button>\`).join('')}</div>\`;
  }
  setup() {
    this.$$('.nd').forEach((n) => n.addEventListener('click', () => {
      this.$$('.nd').forEach((x) => x.classList.toggle('on', x === n));
      fx.sfx('pop'); this.emit('select', { step: n.textContent });
    }));
  }
}
fx.define('crayon-flow', CrayonFlow);`
  },
  {
    id: 'layer-card', cat: 'Core Craft', name: 'Layered Wax Card',
    how: 'Colored wax outer tray cradling a crisp cream paper card with masking tape.',
    demoHtml: `<crayon-layer-card title="Field Notes">Layered card with tinted outer frame and tape.</crayon-layer-card>`,
    code: `
class CrayonLayerCard extends fx.Base {
  static css = \`.tray{padding:.38rem;border-radius:.85rem;background:color-mix(in srgb,var(--cr-fill) 58%,var(--cr-sheet)) var(--cr-wax) center/168px;transition:background-color .15s}.hd{font:700 1rem/1.2 var(--cr-marker);padding:.32rem .55rem .42rem;display:flex;justify-content:space-between;align-items:center;cursor:pointer;user-select:none}.bd{padding:.7rem .85rem;background:var(--cr-sheet);border:.2rem solid transparent;border-image:url("\${fx.assets}frame.svg") 26 / .75rem stretch;border-radius:.62rem}.tray.is-pin .bd{border-color:var(--cr-accent)}\`;
  render() {
    return \`<div class="tray cr-taped" id="tr"><div class="hd" id="hd" title="Click to pin note"><span>\${fx.esc(this.getAttribute('title') || 'Layered Card')}</span>\${fx.iconHtml('sparkle')}</div><div class="bd"><slot>Inside sheet body.</slot></div></div>\`;
  }
  setup() {
    this.$('#hd').addEventListener('click', () => {
      const pinned = this.$('#tr').classList.toggle('is-pin');
      fx.sfx('pop'); this.emit('pin', { pinned });
    });
  }
}
fx.define('crayon-layer-card', CrayonLayerCard);`
  },
  {
    id: 'layer-dialog', cat: 'Core Craft', name: 'Layered Sketch Modal',
    how: 'Multi-layered wax modal sheet with header bar, body scroll & action footer.',
    demoHtml: `<crayon-layer-dialog></crayon-layer-dialog>`,
    code: `
class CrayonLayerDialog extends fx.Base {
  render() {
    return \`<div class="cr-row"><button class="cr-btn is-solid" id="open" type="button">\${fx.iconHtml('list')} Open Layer Modal</button><span class="cr-muted" id="st">Ready</span></div>\`;
  }
  setup() {
    const st = this.$('#st');
    this.$('#open').addEventListener('click', () => {
      fx.sfx('pop');
      this.emit('open', { portal: true });
      fx.openPortal(this,
        \`.ov{position:fixed;inset:0;background:rgba(23,29,43,.45);display:grid;place-items:center;padding:1rem;animation:fd .15s ease-out}@keyframes fd{from{opacity:0}to{opacity:1}}.tray{width:min(24rem,100%);padding:.48rem;border-radius:1rem;background:color-mix(in srgb,var(--cr-fill) 55%,var(--cr-sheet)) var(--cr-wax) center/168px;box-shadow:5px 6px 0 var(--cr-ink);border:2.5px solid var(--cr-ink)}.hd{display:flex;align-items:center;justify-content:space-between;padding:.45rem .65rem;font:700 1.2rem/1.2 var(--cr-marker)}.bd{background:var(--cr-sheet);border-radius:.65rem;padding:.9rem 1rem;border:2px solid var(--cr-ink)}.ft{display:flex;justify-content:flex-end;gap:.5rem;padding:.6rem .45rem .25rem}\`,
        \`<div class="ov" role="dialog" aria-modal="true"><div class="tray"><div class="hd"><span>Layered Sheet</span><button class="cr-ibtn is-sm" id="x" type="button" aria-label="Close">\${fx.iconHtml('close')}</button></div><div class="bd">Header and footer sit on the tinted wax frame around a crisp paper card. Press Esc or click outside to close.</div><div class="ft"><button class="cr-btn is-outline is-sm" id="c" type="button">Close</button><button class="cr-btn is-solid is-sm" id="ok" type="button">Got it!</button></div></div></div>\`,
        ({ close, $, root }) => {
          $('#x').addEventListener('click', () => { fx.sfx('tap'); this.emit('close', { reason: 'x' }); close(); });
          $('#c').addEventListener('click', () => { fx.sfx('tap'); st.textContent = 'Closed'; this.emit('close', { reason: 'cancel' }); close(); });
          $('#ok').addEventListener('click', () => { fx.sfx('chime'); st.textContent = 'Confirmed!'; this.emit('confirm', { ok: true }); close(); });
          root.querySelector('.ov').addEventListener('click', (e) => { if (e.target.classList.contains('ov')) { fx.sfx('tap'); this.emit('close', { reason: 'backdrop' }); close(); } });
        }
      );
    });
  }
}
fx.define('crayon-layer-dialog', CrayonLayerDialog);`
  },
  {
    id: 'clipboard-text', cat: 'Core Craft', name: 'Clipboard Snippet',
    how: 'Inline or framed scrawl-highlighted command snippet with one-click copy.',
    demoHtml: `<crayon-clipboard-text text="npx shadcn add https://shikaui.vercel.app/r/z-crayon-button.json"></crayon-clipboard-text>`,
    code: `
class CrayonClipboardText extends fx.Base {
  static css = \`.bx{display:flex;align-items:center;gap:.5rem;padding:.45rem .65rem;border:.22rem solid transparent;border-image:url("\${fx.assets}frame.svg") 26 / .8rem stretch;background:var(--cr-sheet);border-radius:.7rem}code{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:.88rem/1.3 var(--cr-mono)}\`;
  render() {
    const txt = this.getAttribute('text') || 'npm i @rajdevxd/shikaui';
    return \`<div class="bx"><code id="t">\${fx.esc(txt)}</code><button class="cr-btn is-solid is-sm" id="cp" type="button">\${fx.iconHtml('copy')} Copy</button></div>\`;
  }
  setup() {
    const btn = this.$('#cp');
    btn.addEventListener('click', async () => {
      await fx.copyText(this.$('#t').textContent);
      btn.innerHTML = fx.iconHtml('check') + ' Copied';
      fx.sfx('chime');
      setTimeout(() => { btn.innerHTML = fx.iconHtml('copy') + ' Copy'; }, 1400);
    });
  }
}
fx.define('crayon-clipboard-text', CrayonClipboardText);`
  },
  {
    id: 'fieldset', cat: 'Core Craft', name: 'Hand-Framed Fieldset',
    how: 'Grouped form fieldset inside a rough crayon frame with marker legend.',
    demoHtml: `<crayon-fieldset></crayon-fieldset>`,
    code: `
class CrayonFieldset extends fx.Base {
  static css = \`fieldset{margin:0;padding:.75rem .9rem .9rem;border:2px solid transparent;border-image:url("\${fx.assets}frame.svg") 26 / .8rem stretch;border-radius:.8rem;display:grid;gap:.5rem;background:var(--cr-sheet)}legend{font:700 1.05rem/1 var(--cr-marker);padding:0 .35rem}\`;
  render() {
    return \`<fieldset><legend>Profile Card</legend><input class="cr-input" id="n" placeholder="Display name" value="Crayon Kid"><input class="cr-input" id="c" placeholder="Favorite color" value="Sunburst Yellow"><span class="cr-muted" id="st">Edit fields live</span></fieldset>\`;
  }
  setup() {
    const upd = () => { this.$('#st').textContent = (this.$('#n').value || 'Anon') + ' · ' + (this.$('#c').value || 'Yellow'); this.emit('change', { name: this.$('#n').value, color: this.$('#c').value }); };
    this.$('#n').addEventListener('input', upd);
    this.$('#c').addEventListener('input', upd);
  }
}
fx.define('crayon-fieldset', CrayonFieldset);`
  },
  {
    id: 'toc', cat: 'Core Craft', name: 'Table of Contents Rail',
    how: 'Sticky-ready section outline with scrawl highlight following the active link.',
    demoHtml: `<crayon-toc></crayon-toc>`,
    code: `
class CrayonToc extends fx.Base {
  static css = \`.t{display:grid;gap:.2rem}.k{font:700 .95rem/1.2 var(--cr-marker);color:var(--cr-accent);margin-bottom:.15rem}button{position:relative;isolation:isolate;appearance:none;border:0;background:transparent;text-align:left;padding:.28rem .58rem;cursor:pointer;font:400 1rem/1.2 var(--cr-hand)}button.on{font:700 1rem/1.2 var(--cr-marker)}button.on::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--cr-fill) var(--cr-wax) center/160px;-webkit-mask:var(--cr-scrawl) center/100% 100% no-repeat;mask:var(--cr-scrawl) center/100% 100% no-repeat}\`;
  render() {
    const items = (this.getAttribute('items') || 'Overview,Palette,Forms,Overlays').split(',').map((s) => s.trim());
    return \`<nav class="t" aria-label="On this page"><span class="k">On this page</span>\${items.map((x, i) => \`<button type="button" class="\${i === 0 ? 'on' : ''}" data-i="\${i}">\${fx.esc(x)}</button>\`).join('')}</nav>\`;
  }
  setup() {
    this.$$('button').forEach((b) => b.addEventListener('click', () => {
      this.$$('button').forEach((o) => o.classList.toggle('on', o === b));
      fx.sfx('tap'); this.emit('select', { label: b.textContent });
    }));
  }
}
fx.define('crayon-toc', CrayonToc);`
  },
  {
    id: 'grid', cat: 'Core Craft', name: 'Sketch Auto-Grid',
    how: 'Responsive grid container with live 2 / 3 / 4 column switch.',
    demoHtml: `<crayon-grid></crayon-grid>`,
    code: `
class CrayonGrid extends fx.Base {
  static css = \`.g{display:grid;grid-template-columns:repeat(var(--c,3),1fr);gap:.45rem;margin-top:.5rem}.cell{padding:.55rem;text-align:center;border:2px solid var(--cr-ink);border-radius:.55rem;background:color-mix(in srgb,var(--cr-fill) 32%,var(--cr-sheet));font:700 .9rem/1 var(--cr-marker)}\`;
  render() {
    return \`<div class="cr-seg">\${[2,3,4].map((n) => \`<button type="button" class="\${n === 3 ? 'on' : ''}" data-c="\${n}">\${n} col</button>\`).join('')}</div><div class="g" id="g">\${[1,2,3,4,5,6].map((n) => \`<div class="cell">#\${n}</div>\`).join('')}</div>\`;
  }
  setup() {
    this.$$('button').forEach((b) => b.addEventListener('click', () => {
      this.$$('button').forEach((o) => o.classList.toggle('on', o === b));
      this.$('#g').style.setProperty('--c', b.dataset.c);
      fx.sfx('tap');
    }));
  }
}
fx.define('crayon-grid', CrayonGrid);`
  },

  // ===== GROUP B: FORMS, FIELDS & INPUTS (#26-#50) =====
  {
    id: 'input', cat: 'Forms & Inputs', name: 'Sketch Text Input',
    how: 'Hand-framed input with crayon focus underline and invalid state feedback.',
    demoHtml: `<crayon-input label="Track title" value="Sketchbook Jam"></crayon-input>`,
    code: `
class CrayonInput extends fx.Base {
  render() {
    return \`<label class="cr-stack" style="gap:.2rem"><span class="cr-lbl">\${fx.esc(this.getAttribute('label') || 'Label')}</span><input class="cr-input" placeholder="\${fx.esc(this.getAttribute('placeholder') || 'Type here...')}" value="\${fx.esc(this.getAttribute('value') || '')}"></label>\`;
  }
  setup() {
    const i = this.$('input');
    i.addEventListener('input', () => this.emit('change', { value: i.value }));
  }
}
fx.define('crayon-input', CrayonInput);`
  },
  {
    id: 'input-group', cat: 'Forms & Inputs', name: 'Framed Input Group',
    how: 'Input wrapped inside one crayon frame with leading icon and action pill.',
    demoHtml: `<crayon-input-group></crayon-input-group>`,
    code: `
class CrayonInputGroup extends fx.Base {
  static css = \`.ig{display:flex;align-items:center;gap:.4rem;padding:.2rem .35rem .2rem .6rem;border:.24rem solid transparent;border-image:url("\${fx.assets}frame.svg") 26 / .8rem stretch;background:var(--cr-sheet);border-radius:.7rem}.ig input{flex:1;min-width:0;border:0;background:transparent;outline:0;font:400 1.05rem/1.2 var(--cr-hand)}\`;
  render() {
    return \`<div class="cr-stack" style="gap:.25rem"><div class="ig">\${fx.iconHtml('search')}<input id="in" placeholder="Find a crayon..."><button class="cr-btn is-solid is-sm" id="go" type="button">Go</button></div><span class="cr-muted" id="st">Type & press Go or Enter</span></div>\`;
  }
  setup() {
    const go = () => {
      const v = this.$('#in').value.trim();
      this.$('#st').textContent = v ? 'Searched: "' + v + '"' : 'Enter a search word';
      fx.sfx(v ? 'pop' : 'tap'); this.emit('submit', { value: v });
    };
    this.$('#go').addEventListener('click', go);
    this.$('#in').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  }
}
fx.define('crayon-input-group', CrayonInputGroup);`
  },
  {
    id: 'sensitive-input', cat: 'Forms & Inputs', name: 'Secret Key Input',
    how: 'Password or API token field with inline Show/Hide toggle pill.',
    demoHtml: `<crayon-sensitive-input value="sk-crayon-9001"></crayon-sensitive-input>`,
    code: `
class CrayonSensitiveInput extends fx.Base {
  static css = \`.ig{display:flex;align-items:center;gap:.35rem;padding:.2rem .3rem .2rem .6rem;border:.24rem solid transparent;border-image:url("\${fx.assets}frame.svg") 26 / .8rem stretch;background:var(--cr-sheet);border-radius:.7rem}.ig input{flex:1;min-width:0;border:0;background:transparent;outline:0;font:.92rem/1.2 var(--cr-mono)}\`;
  render() {
    return \`<div class="ig">\${fx.iconHtml('lock')}<input id="in" type="password" value="\${fx.esc(this.getAttribute('value') || 'secret-123')}"><button class="cr-btn is-outline is-sm" id="tg" type="button" aria-pressed="false">Show</button></div>\`;
  }
  setup() {
    const inp = this.$('#in'), tg = this.$('#tg');
    tg.addEventListener('click', () => {
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      tg.textContent = show ? 'Hide' : 'Show';
      tg.setAttribute('aria-pressed', String(show));
      fx.sfx('tap');
    });
  }
}
fx.define('crayon-sensitive-input', CrayonSensitiveInput);`
  },
  {
    id: 'textarea', cat: 'Forms & Inputs', name: 'Sketch Note Textarea',
    how: 'Resizable hand-framed textarea with live character count badge.',
    demoHtml: `<crayon-textarea></crayon-textarea>`,
    code: `
class CrayonTextarea extends fx.Base {
  static css = \`.ft{display:flex;justify-content:space-between;font-size:.86rem;color:var(--cr-muted);margin-top:.2rem}\`;
  render() {
    return \`<textarea class="cr-input" rows="3" maxlength="160" placeholder="Write a warm note...">Doodled on cream paper.</textarea><div class="ft"><span>Patrick Hand notes</span><span id="c">23 / 160</span></div>\`;
  }
  setup() {
    const ta = this.$('textarea'), c = this.$('#c');
    ta.addEventListener('input', () => { c.textContent = ta.value.length + ' / 160'; this.emit('change', { value: ta.value }); });
  }
}
fx.define('crayon-textarea', CrayonTextarea);`
  },
  {
    id: 'number-field', cat: 'Forms & Inputs', name: 'Crayon Number Field',
    how: 'Round wax decrement & increment buttons flanking a centered numeric input.',
    demoHtml: `<crayon-number-field value="4" min="0" max="12"></crayon-number-field>`,
    code: `
class CrayonNumberField extends fx.Base {
  static css = \`.nf{display:inline-grid;grid-template-columns:auto 4.5rem auto;gap:.4rem;align-items:center}.st{width:2.3rem;height:2.3rem;border-radius:47% 53% 50% 45%;border:2px solid var(--cr-ink);background:var(--cr-fill) var(--cr-wax) center/150px;display:grid;place-items:center;cursor:pointer;font-size:1.15rem}.st:active{transform:translateY(1px)}input{text-align:center}\`;
  render() {
    return \`<div class="nf"><button class="st" id="dec" type="button" aria-label="Decrease">\${fx.iconHtml('minus')}</button><input class="cr-input" id="v" type="number" value="\${fx.esc(this.getAttribute('value') || '4')}"><button class="st" id="inc" type="button" aria-label="Increase">\${fx.iconHtml('plus')}</button></div>\`;
  }
  setup() {
    const min = Number(this.getAttribute('min') ?? 0), max = Number(this.getAttribute('max') ?? 99);
    const inp = this.$('#v');
    const set = (n) => { inp.value = String(fx.clamp(n, min, max)); fx.sfx('tick'); this.emit('change', { value: Number(inp.value) }); };
    this.$('#dec').addEventListener('click', () => set(Number(inp.value) - 1));
    this.$('#inc').addEventListener('click', () => set(Number(inp.value) + 1));
  }
}
fx.define('crayon-number-field', CrayonNumberField);`
  },
  {
    id: 'checkbox', cat: 'Forms & Inputs', name: 'Scribble Checkbox',
    how: 'Hand-drawn square box with scrawl-square wax fill and rotated checkmark.',
    demoHtml: `<div style="display:flex;gap:14px"><crayon-checkbox checked>Doodles</crayon-checkbox><crayon-checkbox>Paper grain</crayon-checkbox></div>`,
    code: `
class CrayonCheckbox extends fx.Base {
  static css = \`.lb{display:inline-flex;align-items:center;gap:.55rem;cursor:pointer;user-select:none;font-size:1.08rem}.ck{font-size:1.05rem;transform:rotate(-4deg)}\`;
  render() {
    const on = this.hasAttribute('checked');
    return \`<label class="lb" tabindex="0" role="checkbox" aria-checked="\${on}"><span class="cr-check-box\${on ? ' on' : ''}" id="bx">\${on ? fx.iconHtml('check', 'ck') : ''}</span><span><slot>Doodles</slot></span></label>\`;
  }
  setup() {
    let on = this.hasAttribute('checked');
    const lb = this.$('.lb'), bx = this.$('#bx');
    const toggle = () => {
      on = !on;
      bx.classList.toggle('on', on);
      bx.innerHTML = on ? fx.iconHtml('check', 'ck') : '';
      lb.setAttribute('aria-checked', String(on));
      fx.sfx(on ? 'pop' : 'tap');
      this.emit('change', { checked: on });
    };
    lb.addEventListener('click', toggle);
    lb.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
  }
}
fx.define('crayon-checkbox', CrayonCheckbox);`
  },
  {
    id: 'checkbox-group', cat: 'Forms & Inputs', name: 'Checklist Group',
    how: 'Grouped scribble checkboxes with live selected count badge.',
    demoHtml: `<crayon-checkbox-group></crayon-checkbox-group>`,
    code: `
class CrayonCheckboxGroup extends fx.Base {
  static css = \`.hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:.4rem}.lb{display:flex;align-items:center;gap:.5rem;padding:.2rem 0;cursor:pointer}\`;
  render() {
    const items = ['Wax fill', 'Masking tape', 'Stickers'];
    return \`<div class="hd"><span class="cr-lbl" style="margin:0">Extras</span><span class="cr-badge" id="cnt">2 / 3</span></div>\${items.map((x, i) => \`<div class="lb" data-on="\${i < 2 ? 1 : 0}" role="checkbox" aria-checked="\${i < 2}" tabindex="0"><span class="cr-check-box\${i < 2 ? ' on' : ''}">\${i < 2 ? fx.iconHtml('check') : ''}</span><span>\${x}</span></div>\`).join('')}\`;
  }
  setup() {
    const upd = () => {
      const n = this.$$('.lb[data-on="1"]').length;
      this.$('#cnt').textContent = n + ' / 3';
      this.emit('change', { count: n });
    };
    this.$$('.lb').forEach((row) => row.addEventListener('click', () => {
      const on = row.dataset.on !== '1';
      row.dataset.on = on ? '1' : '0';
      row.setAttribute('aria-checked', String(on));
      const bx = row.querySelector('.cr-check-box');
      bx.classList.toggle('on', on);
      bx.innerHTML = on ? fx.iconHtml('check') : '';
      fx.sfx(on ? 'pop' : 'tap'); upd();
    }));
  }
}
fx.define('crayon-checkbox-group', CrayonCheckboxGroup);`
  },
  {
    id: 'radio', cat: 'Forms & Inputs', name: 'Hand-Drawn Radio',
    how: 'Circular crayon disc outline with wax inner dot when selected.',
    demoHtml: `<crayon-radio checked>Notebook Paper</crayon-radio>`,
    code: `
class CrayonRadio extends fx.Base {
  static css = \`.lb{display:inline-flex;align-items:center;gap:.5rem;cursor:pointer;font-size:1.08rem}\`;
  render() {
    const on = this.hasAttribute('checked');
    return \`<div class="lb" role="radio" aria-checked="\${on}" tabindex="0"><span class="cr-rd-dot\${on ? ' on' : ''}" id="d"></span><span><slot>Option</slot></span></div>\`;
  }
  setup() {
    let on = this.hasAttribute('checked');
    this.$('.lb').addEventListener('click', () => {
      on = true; this.$('#d').classList.add('on'); this.$('.lb').setAttribute('aria-checked', 'true');
      fx.sfx('tap'); this.emit('change', { checked: on });
    });
  }
}
fx.define('crayon-radio', CrayonRadio);`
  },
  {
    id: 'radio-group', cat: 'Forms & Inputs', name: 'Sketch Radio Group',
    how: 'Accessible single-choice group using authentic disc radio dots.',
    demoHtml: `<crayon-radio-group></crayon-radio-group>`,
    code: `
class CrayonRadioGroup extends fx.Base {
  static css = \`.lb{display:flex;align-items:center;gap:.55rem;padding:.2rem 0;cursor:pointer;user-select:none}\`;
  render() {
    const items = (this.getAttribute('items') || 'Fine nib,Brush tip,Chisel marker').split(',').map((s) => s.trim());
    return \`<div role="radiogroup">\${items.map((x, i) => \`<div class="lb" data-v="\${fx.esc(x)}" role="radio" aria-checked="\${i === 1}" tabindex="0"><span class="cr-rd-dot\${i === 1 ? ' on' : ''}"></span><span>\${fx.esc(x)}</span></div>\`).join('')}</div>\`;
  }
  setup() {
    this.$$('.lb').forEach((row) => row.addEventListener('click', () => {
      this.$$('.lb').forEach((r) => {
        const on = r === row;
        r.setAttribute('aria-checked', String(on));
        r.querySelector('.cr-rd-dot').classList.toggle('on', on);
      });
      fx.sfx('tap'); this.emit('change', { value: row.dataset.v });
    }));
  }
}
fx.define('crayon-radio-group', CrayonRadioGroup);`
  },
  {
    id: 'switch', cat: 'Forms & Inputs', name: 'Wax Pill Switch',
    how: 'Hand-inked toggle track with sliding wax thumb and scrawl color fill.',
    demoHtml: `<div style="display:flex;gap:14px;align-items:center"><crayon-switch checked>Tape</crayon-switch><crayon-switch>Sound</crayon-switch></div>`,
    code: `
class CrayonSwitch extends fx.Base {
  static css = \`.lb{display:inline-flex;align-items:center;gap:.55rem;cursor:pointer;user-select:none;font-size:1.08rem}\`;
  render() {
    const on = this.hasAttribute('checked');
    return \`<label class="lb"><button type="button" role="switch" aria-checked="\${on}" class="cr-sw-track\${on ? ' on' : ''}" id="sw"><span class="cr-sw-thumb"></span></button><span><slot>Toggle</slot></span></label>\`;
  }
  setup() {
    const sw = this.$('#sw');
    sw.addEventListener('click', () => {
      const on = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(on));
      sw.classList.toggle('on', on);
      fx.sfx(on ? 'pop' : 'tap');
      this.emit('change', { checked: on });
    });
  }
}
fx.define('crayon-switch', CrayonSwitch);`
  },
  {
    id: 'slider', cat: 'Forms & Inputs', name: 'Crayon Rail Slider',
    how: 'Range input drawn over a textured hand-inked crayon rail with live wax fill.',
    demoHtml: `<crayon-slider label="Ink level" value="72"></crayon-slider>`,
    code: `
class CrayonSlider extends fx.Base {
  static css = \`
    .mt{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:.15rem}
    .val{color:var(--cr-accent);font:700 1rem/1 var(--cr-marker)}
    .wrap{position:relative;height:2.2rem;display:flex;align-items:center}
    .wrap::before{content:"";position:absolute;inset:0;background:var(--cr-ink);-webkit-mask:var(--cr-rail) center/100% 72% no-repeat;mask:var(--cr-rail) center/100% 72% no-repeat}
    .fill{position:absolute;left:0;top:0;bottom:0;width:var(--p,72%);background:var(--cr-paint);-webkit-mask:var(--cr-rail) left center/360px 100% no-repeat;mask:var(--cr-rail) left center/360px 100% no-repeat;pointer-events:none}
    input[type=range]{position:relative;z-index:2;width:100%;margin:0;appearance:none;background:transparent;cursor:pointer}
    input[type=range]::-webkit-slider-thumb{appearance:none;width:1.45rem;height:1.45rem;border-radius:50%;border:2.2px solid var(--cr-ink);background:var(--cr-paint) var(--cr-wax) center/120px;box-shadow:1px 2px 0 var(--cr-ink)}
    input[type=range]::-moz-range-thumb{width:1.45rem;height:1.45rem;border-radius:50%;border:2.2px solid var(--cr-ink);background:var(--cr-paint) var(--cr-wax) center/120px;box-shadow:1px 2px 0 var(--cr-ink)}
  \`;
  render() {
    const v = Number(this.getAttribute('value') ?? 72);
    return \`<div class="mt"><span class="cr-lbl" style="margin:0">\${fx.esc(this.getAttribute('label') || 'Ink level')}</span><span class="val" id="out">\${v}%</span></div><div class="wrap" id="w" style="--p:\${v}%"><div class="fill"></div><input type="range" min="0" max="100" value="\${v}"></div>\`;
  }
  setup() {
    const r = this.$('input'), out = this.$('#out'), w = this.$('#w');
    r.addEventListener('input', () => { out.textContent = r.value + '%'; w.style.setProperty('--p', r.value + '%'); this.emit('change', { value: Number(r.value) }); });
  }
}
fx.define('crayon-slider', CrayonSlider);`
  },
  {
    id: 'range', cat: 'Forms & Inputs', name: 'Dual-Thumb Wax Range',
    how: 'Min/Max price or volume band drawn with two handles over one crayon rail.',
    demoHtml: `<crayon-range></crayon-range>`,
    code: `
class CrayonRange extends fx.Base {
  static css = \`.mt{display:flex;justify-content:space-between;margin-bottom:.25rem;font:700 .98rem/1 var(--cr-marker)}.trk{position:relative;height:1.3rem;display:flex;align-items:center}.bg{position:absolute;inset:.35rem 0;border-radius:99px;background:color-mix(in srgb,var(--cr-ink) 20%,transparent)}.hi{position:absolute;top:.25rem;bottom:.25rem;border-radius:99px;background:var(--cr-paint) var(--cr-wax) center/140px;border:1.5px solid var(--cr-ink)}input{position:absolute;inset:0;width:100%;appearance:none;background:transparent;pointer-events:none}input::-webkit-slider-thumb{pointer-events:auto;appearance:none;width:1.25rem;height:1.25rem;border-radius:50%;border:2px solid var(--cr-ink);background:var(--cr-fill);cursor:grab}\`;
  render() {
    return \`<div class="mt"><span>Range</span><span class="cr-accent" id="out">20 – 75</span></div><div class="trk"><div class="bg"></div><div class="hi" id="hi"></div><input type="range" id="a" min="0" max="100" value="20"><input type="range" id="b" min="0" max="100" value="75"></div>\`;
  }
  setup() {
    const a = this.$('#a'), b = this.$('#b'), hi = this.$('#hi'), out = this.$('#out');
    const sync = () => {
      const lo = Math.min(Number(a.value), Number(b.value)), up = Math.max(Number(a.value), Number(b.value));
      hi.style.left = lo + '%'; hi.style.width = (up - lo) + '%';
      out.textContent = lo + ' – ' + up;
      this.emit('change', { min: lo, max: up });
    };
    sync(); a.addEventListener('input', sync); b.addEventListener('input', sync);
  }
}
fx.define('crayon-range', CrayonRange);`
  },
  {
    id: 'segmented', cat: 'Forms & Inputs', name: 'Scrawl Segmented Control',
    how: 'Framed option group with animated crayon scrawl fill moving to the chosen item.',
    demoHtml: `<crayon-segmented items="Small,Medium,Large" value="Medium"></crayon-segmented>`,
    code: `
class CrayonSegmented extends fx.Base {
  render() {
    const items = (this.getAttribute('items') || 'Small,Medium,Large').split(',').map((s) => s.trim());
    const val = this.getAttribute('value') || items[1] || items[0];
    return \`<div class="cr-seg" role="radiogroup">\${items.map((x) => \`<button type="button" role="radio" data-v="\${fx.esc(x)}" aria-checked="\${x === val}" class="\${x === val ? 'on' : ''}">\${fx.esc(x)}</button>\`).join('')}</div>\`;
  }
  setup() {
    this.$$('button').forEach((btn) => btn.addEventListener('click', () => {
      this.$$('button').forEach((b) => { const on = b === btn; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
      fx.sfx('tap'); this.emit('change', { value: btn.dataset.v });
    }));
  }
}
fx.define('crayon-segmented', CrayonSegmented);`
  },
  {
    id: 'select', cat: 'Forms & Inputs', name: 'Sketch Dropdown Select',
    how: 'Custom crayon listbox select with textured paper menu & scrawl hover.',
    demoHtml: `<crayon-select label="Tune" items="Sketchbook Jam,Wax & Paper,Sunday Doodles"></crayon-select>`,
    code: `
class CrayonSelect extends fx.Base {
  static css = \`.wrap{position:relative}.tg{display:flex;align-items:center;justify-content:space-between;width:100%;cursor:pointer;text-align:left}.menu{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:40;display:grid;gap:.12rem;padding:.3rem}.menu[hidden]{display:none}.opt{appearance:none;border:0;background:transparent;text-align:left;padding:.35rem .55rem;border-radius:.45rem;cursor:pointer;font:400 1rem/1.2 var(--cr-hand)}.opt:hover,.opt.on{background:var(--cr-fill) var(--cr-wax) center/160px;font-weight:700}\`;
  render() {
    const items = (this.getAttribute('items') || 'Sketchbook Jam,Wax & Paper,Sunday Doodles').split(',').map((s) => s.trim());
    return \`<div class="wrap"><span class="cr-lbl">\${fx.esc(this.getAttribute('label') || 'Choose')}</span><button class="cr-input tg" id="tg" type="button" aria-expanded="false"><span id="val">\${fx.esc(items[0])}</span>\${fx.iconHtml('chevron-down')}</button><div class="cr-popup menu" id="m" hidden role="listbox">\${items.map((x, i) => \`<button class="opt\${i === 0 ? ' on' : ''}" type="button" role="option" data-v="\${fx.esc(x)}">\${fx.esc(x)}</button>\`).join('')}</div></div>\`;
  }
  setup() {
    const tg = this.$('#tg'), m = this.$('#m'), val = this.$('#val');
    const shut = () => { m.hidden = true; tg.setAttribute('aria-expanded', 'false'); };
    tg.addEventListener('click', () => { m.hidden = !m.hidden; tg.setAttribute('aria-expanded', String(!m.hidden)); fx.sfx('tap'); });
    this.$$('.opt').forEach((o) => o.addEventListener('click', () => {
      val.textContent = o.dataset.v;
      this.$$('.opt').forEach((x) => x.classList.toggle('on', x === o));
      shut(); fx.sfx('pop'); this.emit('change', { value: o.dataset.v });
    }));
    this.onCleanup(fx.bindDismiss(this, shut));
  }
}
fx.define('crayon-select', CrayonSelect);`
  },
  {
    id: 'combobox', cat: 'Forms & Inputs', name: 'Searchable Combobox',
    how: 'Type-to-filter paper dropdown with instant matching and clear button.',
    demoHtml: `<crayon-combobox></crayon-combobox>`,
    code: `
class CrayonCombobox extends fx.Base {
  static css = \`.wrap{position:relative}.menu{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:40;display:grid;gap:.12rem;padding:.3rem;max-height:10rem;overflow:auto}.menu[hidden]{display:none}.opt{border:0;background:transparent;text-align:left;padding:.32rem .55rem;border-radius:.45rem;cursor:pointer}.opt:hover{background:var(--cr-fill)}\`;
  render() {
    return \`<div class="wrap"><input class="cr-input" id="in" placeholder="Pick a crayon color..." autocomplete="off"><div class="cr-popup menu" id="m" hidden></div></div>\`;
  }
  setup() {
    const inp = this.$('#in'), m = this.$('#m');
    const draw = () => {
      const q = inp.value.trim().toLowerCase();
      const hits = fx.crayons.filter((c) => c.includes(q));
      m.innerHTML = hits.length ? hits.map((c) => \`<button class="opt" type="button" data-v="\${c}">\${c}</button>\`).join('') : '<span class="cr-muted" style="padding:.3rem">No match</span>';
      m.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => { inp.value = b.dataset.v; m.hidden = true; fx.sfx('pop'); this.emit('change', { value: b.dataset.v }); }));
    };
    inp.addEventListener('focus', () => { draw(); m.hidden = false; });
    inp.addEventListener('input', () => { draw(); m.hidden = false; });
    inp.addEventListener('blur', () => setTimeout(() => { m.hidden = true; }, 160));
  }
}
fx.define('crayon-combobox', CrayonCombobox);`
  },
  {
    id: 'autocomplete', cat: 'Forms & Inputs', name: 'Typeahead Autocomplete',
    how: 'Fast inline typeahead that completes component names on click or Enter.',
    demoHtml: `<crayon-autocomplete></crayon-autocomplete>`,
    code: `
class CrayonAutocomplete extends fx.Base {
  static css = \`.list{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.4rem}\`;
  render() {
    return \`<input class="cr-input" id="in" placeholder="Search: button, slider, kanban..."><div class="list" id="ls"></div>\`;
  }
  setup() {
    const all = ['Button','Slider','Audio Player','Avatar Builder','Kanban','Date Picker','Command Palette','Postcard','Sticker','Switch'];
    const inp = this.$('#in'), ls = this.$('#ls');
    const draw = () => {
      const q = inp.value.trim().toLowerCase();
      const hits = all.filter((x) => x.toLowerCase().includes(q)).slice(0, 4);
      ls.innerHTML = hits.map((x) => \`<button class="cr-badge" type="button" style="cursor:pointer">\${x}</button>\`).join('');
      ls.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { inp.value = b.textContent; fx.sfx('tap'); this.emit('select', { value: b.textContent }); }));
    };
    draw(); inp.addEventListener('input', draw);
  }
}
fx.define('crayon-autocomplete', CrayonAutocomplete);`
  },
  {
    id: 'tags', cat: 'Forms & Inputs', name: 'Crayon Tag Input',
    how: 'Add framed chip tags with Enter and remove them with × or Backspace.',
    demoHtml: `<crayon-tags></crayon-tags>`,
    code: `
class CrayonTags extends fx.Base {
  static css = \`.box{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;padding:.35rem .5rem;border:.24rem solid transparent;border-image:url("\${fx.assets}frame.svg") 26 / .8rem stretch;background:var(--cr-sheet);border-radius:.7rem}.chip{display:inline-flex;align-items:center;gap:.25rem;padding:.1rem .45rem;border:1.6px solid var(--cr-ink);border-radius:.45rem;background:color-mix(in srgb,var(--cr-fill) 55%,var(--cr-sheet));font:700 .88rem/1.1 var(--cr-marker)}.chip button{border:0;background:transparent;padding:0;cursor:pointer;display:inline-grid;place-items:center;font-size:.9rem}input{flex:1;min-width:90px;border:0;outline:0;background:transparent;font:400 1rem/1.2 var(--cr-hand)}\`;
  render() { return \`<div class="box" id="box"><input id="in" placeholder="Add tag + Enter"></div>\`; }
  setup() {
    let tags = ['sketch', 'wax', 'zero-dep'];
    const box = this.$('#box'), inp = this.$('#in');
    const draw = () => {
      box.querySelectorAll('.chip').forEach((c) => c.remove());
      tags.forEach((t, i) => {
        const sp = document.createElement('span'); sp.className = 'chip';
        sp.innerHTML = \`\${fx.esc(t)}<button type="button" aria-label="Remove">\${fx.iconHtml('close')}</button>\`;
        sp.querySelector('button').addEventListener('click', () => { tags.splice(i, 1); draw(); fx.sfx('tap'); });
        box.insertBefore(sp, inp);
      });
      this.emit('change', { value: [...tags] });
    };
    draw();
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && inp.value.trim()) { e.preventDefault(); tags.push(inp.value.trim().slice(0, 18)); inp.value = ''; draw(); fx.sfx('pop'); }
      if (e.key === 'Backspace' && !inp.value && tags.length) { tags.pop(); draw(); }
    });
  }
}
fx.define('crayon-tags', CrayonTags);`
  },
  {
    id: 'date-picker', cat: 'Forms & Inputs', name: 'Sketch Date Picker',
    how: 'Calendar trigger opening a crayon-drawn month grid with scrawl day selection.',
    demoHtml: `<crayon-date-picker></crayon-date-picker>`,
    code: `
class CrayonDatePicker extends fx.Base {
  static css = \`.wrap{position:relative}.tg{display:flex;align-items:center;gap:.5rem;width:100%;cursor:pointer}.tg span:last-of-type{margin-left:auto}.pop{position:relative;margin-top:.4rem;padding:.6rem}.pop[hidden]{display:none}.hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:.35rem;font:700 1.02rem/1 var(--cr-marker)}.gd{display:grid;grid-template-columns:repeat(7,1fr);gap:.15rem;text-align:center;font-size:.9rem}.gd b{color:var(--cr-accent);font-family:var(--cr-marker)}.dy{border:0;background:transparent;padding:.24rem 0;border-radius:6px;cursor:pointer}.dy.on{background:var(--cr-fill) var(--cr-wax) center/120px;font-weight:700;outline:1.6px solid var(--cr-ink)}\`;
  render() {
    return \`<div class="wrap"><button class="cr-input tg" id="tg" type="button">\${fx.iconHtml('calendar')}<span id="lbl">Dec 24, 2026</span><span>\${fx.iconHtml('chevron-down')}</span></button><div class="cr-popup pop" id="pop" hidden><div class="hd"><button class="cr-ibtn is-sm" id="p" type="button">\${fx.iconHtml('chevron-left')}</button><span id="mo"></span><button class="cr-ibtn is-sm" id="n" type="button">\${fx.iconHtml('chevron-right')}</button></div><div class="gd" id="gd"></div></div></div>\`;
  }
  setup() {
    let yr = 2026, mo = 11, sel = 24;
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const draw = () => {
      this.$('#mo').textContent = months[mo] + ' ' + yr;
      const first = new Date(yr, mo, 1).getDay(), days = new Date(yr, mo + 1, 0).getDate();
      const gd = this.$('#gd');
      gd.innerHTML = ['S','M','T','W','T','F','S'].map((d) => \`<b>\${d}</b>\`).join('') + '<span></span>'.repeat(first) + Array.from({ length: days }, (_, i) => \`<button type="button" class="dy\${i + 1 === sel ? ' on' : ''}" data-d="\${i + 1}">\${i + 1}</button>\`).join('');
      gd.querySelectorAll('.dy').forEach((b) => b.addEventListener('click', () => {
        sel = Number(b.dataset.d); this.$('#lbl').textContent = \`\${months[mo]} \${sel}, \${yr}\`;
        this.$('#pop').hidden = true; fx.sfx('pop'); this.emit('change', { date: this.$('#lbl').textContent });
      }));
    };
    draw();
    this.$('#tg').addEventListener('click', () => { this.$('#pop').hidden = !this.$('#pop').hidden; fx.sfx('tap'); });
    this.$('#p').addEventListener('click', () => { mo--; if (mo < 0) { mo = 11; yr--; } draw(); });
    this.$('#n').addEventListener('click', () => { mo++; if (mo > 11) { mo = 0; yr++; } draw(); });
    this.onCleanup(fx.bindDismiss(this, () => { this.$('#pop').hidden = true; }));
  }
}
fx.define('crayon-date-picker', CrayonDatePicker);`
  },
  {
    id: 'color-picker', cat: 'Forms & Inputs', name: 'Swatch Color Picker',
    how: '9-crayon wax swatch dots with live hex readout and copy button.',
    demoHtml: `<crayon-color-picker></crayon-color-picker>`,
    code: `
class CrayonColorPicker extends fx.Base {
  static css = \`.sw{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.5rem}.dot{width:1.75rem;height:1.75rem;border-radius:50%;border:2px solid var(--cr-ink);cursor:pointer;transition:transform .12s}.dot.on{transform:scale(1.18);box-shadow:0 0 0 2px var(--cr-sheet),0 0 0 4px var(--cr-ink)}\`;
  render() {
    return \`<div class="sw">\${fx.crayons.map((c, i) => \`<button type="button" class="dot\${i === 0 ? ' on' : ''}" data-c="\${c}" style="background:\${fx.palette[c].paint}" aria-label="\${c}"></button>\`).join('')}</div><div class="cr-row"><span class="cr-badge" id="hex">#ffcb12</span><button class="cr-btn is-outline is-sm" id="cp" type="button">\${fx.iconHtml('copy')} Copy</button></div>\`;
  }
  setup() {
    let hex = fx.palette.yellow.paint;
    this.$$('.dot').forEach((d) => d.addEventListener('click', () => {
      this.$$('.dot').forEach((o) => o.classList.toggle('on', o === d));
      hex = fx.palette[d.dataset.c].paint;
      this.$('#hex').textContent = hex;
      fx.sfx('tap'); this.emit('change', { color: d.dataset.c, hex });
    }));
    this.$('#cp').addEventListener('click', async () => { await fx.copyText(hex); this.$('#cp').textContent = 'Copied!'; fx.sfx('chime'); setTimeout(() => { this.$('#cp').innerHTML = fx.iconHtml('copy') + ' Copy'; }, 1200); });
  }
}
fx.define('crayon-color-picker', CrayonColorPicker);`
  },
  {
    id: 'otp', cat: 'Forms & Inputs', name: 'Sketch OTP Passcode',
    how: 'Six-digit crayon vault boxes with auto-advance, paste & verify cue.',
    demoHtml: `<crayon-otp></crayon-otp>`,
    code: `
class CrayonOtp extends fx.Base {
  static css = \`.row{display:flex;gap:.35rem;margin-bottom:.4rem}input{width:2.2rem;height:2.6rem;text-align:center;font:700 1.2rem/1 var(--cr-marker);padding:0}\`;
  render() {
    return \`<div class="row">\${[0,1,2,3,4,5].map((i) => \`<input class="cr-input" maxlength="1" inputmode="numeric" aria-label="Digit \${i + 1}">\`).join('')}</div><span class="cr-muted" id="st">Enter 6 digits (try 123456)</span>\`;
  }
  setup() {
    const ins = this.$$('input'), st = this.$('#st');
    ins.forEach((el, i) => {
      el.addEventListener('input', () => {
        el.value = el.value.replace(/[^0-9]/g, '').slice(0, 1);
        if (el.value && ins[i + 1]) ins[i + 1].focus();
        const code = ins.map((x) => x.value).join('');
        if (code.length === 6) { st.textContent = 'Unlocked: ' + code; st.className = 'cr-accent'; fx.sfx('chime'); this.emit('complete', { code }); }
      });
      el.addEventListener('paste', (e) => {
        e.preventDefault();
        const digits = (e.clipboardData?.getData('text') || '').replace(/[^0-9]/g, '').slice(0, 6);
        digits.split('').forEach((d, j) => { if (ins[j]) ins[j].value = d; });
        if (digits.length === 6) { st.textContent = 'Unlocked: ' + digits; st.className = 'cr-accent'; fx.sfx('chime'); this.emit('complete', { code: digits }); }
      });
      el.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !el.value && ins[i - 1]) ins[i - 1].focus(); });
    });
  }
}
fx.define('crayon-otp', CrayonOtp);`
  },
  {
    id: 'strength-meter', cat: 'Forms & Inputs', name: 'Password Strength Meter',
    how: 'Live password field paired with a 5-segment diagonal wax strength gauge.',
    demoHtml: `<crayon-strength-meter></crayon-strength-meter>`,
    code: `
class CrayonStrengthMeter extends fx.Base {
  static css = \`.segs{display:grid;grid-template-columns:repeat(5,1fr);gap:.25rem;margin:.45rem 0 .2rem}.s{height:.62rem;border-radius:4px;border:1.5px solid var(--cr-ink);background:var(--cr-sheet)}.s.on{background:var(--cr-paint) var(--cr-wax) center/120px}\`;
  render() {
    return \`<input class="cr-input" type="password" placeholder="Type a password..." value="crayon9"><div class="segs">\${[0,1,2,3,4].map(() => '<i class="s"></i>').join('')}</div><span class="cr-muted" id="lbl"></span>\`;
  }
  setup() {
    const inp = this.$('input'), segs = this.$$('.s'), lbl = this.$('#lbl');
    const score = (v) => {
      let n = 0; if (v.length >= 6) n++; if (v.length >= 10) n++; if (/[A-Z]/.test(v)) n++; if (/[0-9]/.test(v)) n++; if (/[^A-Za-z0-9]/.test(v)) n++;
      return n;
    };
    const names = ['Too short', 'Weak', 'Okay', 'Strong', 'Solid', 'Rock solid'];
    const upd = () => { const n = score(inp.value); segs.forEach((s, i) => s.classList.toggle('on', i < n)); lbl.textContent = names[n]; this.emit('change', { score: n }); };
    upd(); inp.addEventListener('input', upd);
  }
}
fx.define('crayon-strength-meter', CrayonStrengthMeter);`
  },
  {
    id: 'dropzone', cat: 'Forms & Inputs', name: 'Taped File Dropzone',
    how: 'Dashed paper drop target that accepts drag/drop or click and shows file details.',
    demoHtml: `<crayon-dropzone></crayon-dropzone>`,
    code: `
class CrayonDropzone extends fx.Base {
  static css = \`.dz{display:grid;place-items:center;gap:.3rem;padding:1.1rem .8rem;text-align:center;border:2.5px dashed var(--cr-ink);border-radius:.9rem;background:var(--cr-paper) var(--cr-grain) center/320px;cursor:pointer}.dz.over{background-color:color-mix(in srgb,var(--cr-fill) 32%,var(--cr-paper));transform:scale(1.01)}\`;
  render() {
    return \`<label class="dz cr-taped" id="dz"><input type="file" hidden>\${fx.iconHtml('upload')}<strong style="font-family:var(--cr-marker)">Drop a sketch here</strong><span class="cr-muted" id="st">PNG, JPG, PDF · Click to browse</span></label>\`;
  }
  setup() {
    const dz = this.$('#dz'), inp = this.$('input'), st = this.$('#st');
    const show = (f) => { if (!f) return; st.textContent = \`\${f.name} (\${Math.max(1, Math.round(f.size / 1024))} KB)\`; fx.sfx('chime'); this.emit('change', { name: f.name, size: f.size }); };
    inp.addEventListener('change', () => show(inp.files[0]));
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('over'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('over'));
    dz.addEventListener('drop', (e) => { e.preventDefault(); dz.classList.remove('over'); show(e.dataTransfer.files[0]); });
  }
}
fx.define('crayon-dropzone', CrayonDropzone);`
  },
  {
    id: 'file-upload', cat: 'Forms & Inputs', name: 'Sketch Cargo Queue',
    how: 'Upload queue list with add/remove items and animated wax progress bar.',
    demoHtml: `<crayon-file-upload></crayon-file-upload>`,
    code: `
class CrayonFileUpload extends fx.Base {
  static css = \`.it{display:flex;align-items:center;justify-content:space-between;gap:.4rem;padding:.35rem .5rem;border:1.6px solid var(--cr-ink);border-radius:.55rem;background:var(--cr-sheet);font-size:.92rem}.it button{border:0;background:transparent;cursor:pointer;display:grid;place-items:center}\`;
  render() {
    return \`<div class="cr-stack"><div class="cr-row" style="justify-content:space-between"><span class="cr-lbl" style="margin:0">Queue (<span id="n">2</span>)</span><button class="cr-btn is-outline is-sm" id="add" type="button">+ File</button></div><div class="cr-stack" id="ls"></div><div class="cr-bar"><div class="cr-bar-fill" id="bf" style="width:0%"></div></div><button class="cr-btn is-solid is-sm" id="go" type="button">\${fx.iconHtml('upload')} Upload All</button></div>\`;
  }
  setup() {
    let files = ['postcard.svg', 'doodle.svg'];
    const ls = this.$('#ls'), bf = this.$('#bf');
    const draw = () => {
      this.$('#n').textContent = String(files.length);
      ls.innerHTML = files.map((f, i) => \`<div class="it"><span>\${fx.esc(f)}</span><button type="button" data-i="\${i}">\${fx.iconHtml('close')}</button></div>\`).join('');
      ls.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { files.splice(Number(b.dataset.i), 1); draw(); fx.sfx('tap'); }));
    };
    draw();
    this.$('#add').addEventListener('click', () => { files.push('sketch-' + (files.length + 1) + '.png'); draw(); fx.sfx('pop'); });
    this.$('#go').addEventListener('click', () => {
      let p = 0; bf.style.width = '0%';
      const t = setInterval(() => { p += 20; bf.style.width = p + '%'; if (p >= 100) { clearInterval(t); fx.sfx('chime'); this.emit('complete', { count: files.length }); } }, 140);
    });
  }
}
fx.define('crayon-file-upload', CrayonFileUpload);`
  },
  {
    id: 'confirm-check', cat: 'Forms & Inputs', name: 'Consent Guard Bar',
    how: 'Scribble checkbox that safely unlocks the confirm pill once agreed.',
    demoHtml: `<crayon-confirm-check></crayon-confirm-check>`,
    code: `
class CrayonConfirmCheck extends fx.Base {
  static css = \`.rw{display:flex;align-items:center;justify-content:space-between;gap:.6rem;flex-wrap:wrap}\`;
  render() {
    return \`<div class="cr-card rw"><label class="cr-row" style="cursor:pointer"><span class="cr-check-box" id="bx"></span><span>I accept the terms</span></label><button class="cr-btn is-solid is-sm" id="go" type="button" disabled>Continue</button></div>\`;
  }
  setup() {
    let ok = false;
    const bx = this.$('#bx'), go = this.$('#go');
    this.$('label').addEventListener('click', () => {
      ok = !ok; bx.classList.toggle('on', ok); bx.innerHTML = ok ? fx.iconHtml('check') : ''; go.disabled = !ok;
      fx.sfx(ok ? 'pop' : 'tap');
    });
    go.addEventListener('click', () => { fx.sfx('chime'); this.emit('confirm'); });
  }
}
fx.define('crayon-confirm-check', CrayonConfirmCheck);`
  },
  {
    id: 'newsletter', cat: 'Forms & Inputs', name: 'Postcard Waitlist',
    how: 'Email signup card with instant validation and stamped thank-you state.',
    demoHtml: `<crayon-newsletter></crayon-newsletter>`,
    code: `
class CrayonNewsletter extends fx.Base {
  render() {
    return \`<form class="cr-paper cr-stack" id="f" novalidate><span class="cr-lbl" style="margin:0">Get fresh doodles</span><div class="cr-row" style="flex-wrap:nowrap"><input class="cr-input" type="email" id="e" placeholder="you@notebook.dev"><button class="cr-btn is-solid is-sm" type="submit">Join</button></div><span class="cr-muted" id="st">No spam — monthly sketch notes.</span></form>\`;
  }
  setup() {
    const f = this.$('#f'), e = this.$('#e'), st = this.$('#st');
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(e.value.trim())) { e.classList.add('is-bad'); st.textContent = 'Enter a valid email!'; st.className = 'cr-danger'; return; }
      e.classList.remove('is-bad'); st.textContent = 'Stamped! You are on the list.'; st.className = 'cr-accent';
      fx.sfx('chime'); this.emit('subscribe', { email: e.value.trim() });
    });
  }
}
fx.define('crayon-newsletter', CrayonNewsletter);`
  },
];
