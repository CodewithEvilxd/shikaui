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
    how: 'Taped sketchbook player with 3 original synthesized Web Audio tracks, tapered crayon scrubber & transport.',
    demoHtml: `<crayon-audio-player></crayon-audio-player>`,
    code: `
class CrayonAudioPlayer extends fx.Base {
  static css = \`
    .card{max-width:21.5rem;width:100%;text-align:center;padding:1.15rem 1.25rem}
    .stk{position:absolute;top:-.95rem;right:-.65rem;font-size:2.4rem;transform:rotate(14deg);pointer-events:none}
    .title{font:700 1.48rem/1.15 var(--cr-marker);transform:rotate(-.6deg);margin:0 0 .12rem;display:inline-block}
    .sub{font-size:.94rem;color:var(--cr-muted);margin:.15rem 0 .7rem}
    .tl{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.55rem;font-variant-numeric:tabular-nums;font-size:.9rem;margin-bottom:.75rem}
    .rail{position:relative;height:1.55rem;display:flex;align-items:center;cursor:pointer;touch-action:none}
    .rail::before{content:"";position:absolute;inset:0;background:var(--cr-ink);-webkit-mask:var(--cr-rail) center/100% 78% no-repeat;mask:var(--cr-rail) center/100% 78% no-repeat}
    .fill{position:absolute;left:0;top:0;bottom:0;width:var(--p,0%);background:var(--cr-paint);-webkit-mask:var(--cr-rail) left center/260px 80% no-repeat;mask:var(--cr-rail) left center/260px 80% no-repeat;pointer-events:none}
    .knob{position:absolute;left:var(--p,0%);top:50%;width:1.25rem;height:1.25rem;margin:-.625rem 0 0 -.625rem;border-radius:50%;border:0;background:var(--cr-paint) var(--cr-wax) center/110px;pointer-events:none;box-shadow:0 2px 3px rgba(23,29,43,.22)}
    .knob::after{content:"";position:absolute;inset:-14%;background:var(--cr-disc) center/contain no-repeat}
    .tr{display:flex;align-items:center;justify-content:center;gap:.5rem}
  \`;
  render() {
    return \`<div class="cr-card cr-taped card">
      \${fx.stickerHtml('note', 'stk')}
      <h4 class="title cr-hl" id="tt">Sketchbook Jam</h4>
      <p class="sub" id="ar">ShikaFM Studio · Track 1/3</p>
      <div class="tl"><span id="cur">0:00</span><div class="rail" id="rail" role="slider" aria-label="Seek" tabindex="0" style="--p:0%"><div class="fill" id="fl"></div><i class="knob" id="kn"></i></div><span id="dur">0:16</span></div>
      <div class="tr">
        <button class="cr-ibtn is-ghost is-sm" id="shuf" type="button" aria-label="Shuffle" aria-pressed="false">\${fx.iconHtml('shuffle')}</button>
        <button class="cr-ibtn is-ghost is-sm" id="prev" type="button" aria-label="Previous">\${fx.iconHtml('previous')}</button>
        <button class="cr-play is-sm" id="play" type="button" aria-label="Play">\${fx.iconHtml('play')}</button>
        <button class="cr-ibtn is-ghost is-sm" id="next" type="button" aria-label="Next">\${fx.iconHtml('next')}</button>
        <button class="cr-ibtn is-ghost is-sm" id="mute" type="button" aria-label="Mute">\${fx.iconHtml('volume')}</button>
      </div>
    </div>\`;
  }
  setup() {
    const tracks = [
      ['Sketchbook Jam', 'ShikaFM Studio · Track 1/3', 16],
      ['Rainy Notebook', 'ShikaFM Lo-Fi · Track 2/3', 16],
      ['Sunbeam Tape', 'ShikaFM Synth · Track 3/3', 16],
    ];
    let idx = 0, playing = false, sec = 0, step = 0, shuf = false, volMuted = false, iv = null;
    const tt = this.$('#tt'), ar = this.$('#ar'), cur = this.$('#cur'), rail = this.$('#rail'), play = this.$('#play'), mute = this.$('#mute');
    const fmt = (s) => '0:' + String(Math.floor(s)).padStart(2, '0');
    const draw = () => {
      tt.textContent = tracks[idx][0]; ar.textContent = tracks[idx][1];
      cur.textContent = fmt(sec);
      const pct = fx.clamp((sec / tracks[idx][2]) * 100, 0, 100);
      rail.style.setProperty('--p', pct + '%');
      play.classList.toggle('is-playing', playing);
      play.innerHTML = fx.iconHtml(playing ? 'pause' : 'play');
    };
    const stop = () => { playing = false; if (iv) { clearInterval(iv); iv = null; } draw(); };
    const start = () => {
      playing = true;
      if (iv) clearInterval(iv);
      iv = setInterval(() => {
        sec += 0.5;
        if (!volMuted) fx.playNote(idx, step++, 0.65);
        if (sec >= tracks[idx][2]) { sec = 0; idx = shuf ? Math.floor(Math.random() * tracks.length) : (idx + 1) % tracks.length; }
        draw();
      }, 500);
      if (!volMuted) fx.playNote(idx, step++, 0.65);
      draw();
    };
    play.addEventListener('click', () => { playing ? stop() : start(); this.emit(playing ? 'play' : 'pause', { track: tracks[idx][0] }); });
    this.$('#prev').addEventListener('click', () => { idx = (idx - 1 + tracks.length) % tracks.length; sec = 0; step = 0; fx.sfx('tap'); draw(); this.emit('track', { track: tracks[idx][0] }); });
    this.$('#next').addEventListener('click', () => { idx = shuf ? (idx + 1 + Math.floor(Math.random() * 2)) % tracks.length : (idx + 1) % tracks.length; sec = 0; step = 0; fx.sfx('tap'); draw(); this.emit('track', { track: tracks[idx][0] }); });
    this.$('#shuf').addEventListener('click', (e) => { shuf = !shuf; e.currentTarget.setAttribute('aria-pressed', String(shuf)); e.currentTarget.classList.toggle('is-solid', shuf); fx.sfx('tick'); });
    mute.addEventListener('click', () => { volMuted = !volMuted; mute.innerHTML = fx.iconHtml(volMuted ? 'mute' : 'volume'); fx.sfx('tick'); });
    rail.addEventListener('pointerdown', (e) => {
      const r = rail.getBoundingClientRect();
      sec = fx.clamp((e.clientX - r.left) / r.width, 0, 1) * tracks[idx][2];
      draw(); fx.sfx('tick');
    });
    this.onCleanup(() => { if (iv) clearInterval(iv); });
    draw();
  }
}
fx.define('crayon-audio-player', CrayonAudioPlayer);`
  },
  {
    id: 'avatar-builder', cat: 'Core Craft', name: 'Avatar Sketch Studio',
    how: 'Full wax-textured portrait studio with Face/Hair/Mood/Extras tabs, undo/redo history, shuffle & SVG/PNG export.',
    demoHtml: `<crayon-avatar-builder></crayon-avatar-builder>`,
    code: `
class CrayonAvatarBuilder extends fx.Base {
  static css = \`
    .wrap{display:grid;grid-template-columns:116px 1fr;gap:.85rem;align-items:center;width:100%}
    @media(max-width:460px){.wrap{grid-template-columns:1fr;justify-items:center}}
    .pic{width:112px;height:112px;border-radius:16px;overflow:hidden}
    .pic svg{width:100%;height:100%;display:block}
    .side{display:grid;gap:.42rem;min-width:0;width:100%}
    .tbs{display:flex;gap:.2rem;flex-wrap:wrap}
    .tb{appearance:none;border:0;background:transparent;padding:.18rem .52rem;font:700 .88rem/1 var(--cr-marker);color:var(--cr-muted);cursor:pointer;position:relative;isolation:isolate}
    .tb.on{color:var(--cr-ink)}
    .tb.on::before{content:"";position:absolute;inset:-4% -4%;z-index:-1;background:var(--cr-fill) var(--cr-wax) center/140px;-webkit-mask:var(--cr-mark) center/100% 100% no-repeat;mask:var(--cr-mark) center/100% 100% no-repeat}
    .sws{display:flex;gap:.35rem;flex-wrap:wrap;min-height:1.8rem;align-items:center}
    .dot{width:1.48rem;height:1.48rem;border-radius:50%;border:0;cursor:pointer;position:relative;background:var(--c) var(--cr-wax) center/100px}
    .dot::after{content:"";position:absolute;inset:-10%;background:var(--cr-disc) center/contain no-repeat}
    .dot.on{transform:scale(1.14)}
  \`;
  render() {
    return \`<div class="cr-card wrap">
      <div style="display:grid;gap:.4rem;justify-items:center">
        <div class="pic" id="pic"></div>
        <div class="cr-row" style="gap:.28rem;justify-content:center">
          <button class="cr-ibtn is-ghost is-sm" id="un" type="button" aria-label="Undo">\${fx.iconHtml('undo')}</button>
          <button class="cr-btn is-solid is-sm" id="rnd" type="button">\${fx.iconHtml('shuffle')} Shuffle</button>
          <button class="cr-ibtn is-ghost is-sm" id="re" type="button" aria-label="Redo">\${fx.iconHtml('redo')}</button>
        </div>
      </div>
      <div class="side">
        <div class="tbs" role="tablist">
          <button class="tb on" data-t="face" type="button">Face</button>
          <button class="tb" data-t="hair" type="button">Hair</button>
          <button class="tb" data-t="mood" type="button">Mood</button>
          <button class="tb" data-t="extra" type="button">Extras</button>
        </div>
        <div class="sws" id="sws"></div>
        <div class="cr-row" style="gap:.38rem">
          <button class="cr-btn is-outline is-sm" id="dl" type="button">\${fx.iconHtml('download')} SVG</button>
          <button class="cr-btn is-outline is-sm" id="png" type="button">\${fx.iconHtml('download')} PNG</button>
        </div>
      </div>
    </div>\`;
  }
  setup() {
    const skins = ['#f9e0cc','#f2cbb0','#e3b08a','#c98e63','#a0643d','#6d4129'];
    const hairs = ['#1e2230','#633c22','#c87e28','#d9444c','#7448c8','#158278'];
    let tab = 'face';
    let hist = [{ seed: 'shika', skin: 1, hairColor: 0, hairStyle: 0, expr: 0, face: 0, cheeks: 1, shirt: 0, bg: 0, glasses: true, extra: 1 }];
    let hi = 0;
    const cur = () => hist[hi];
    const push = (next) => { hist = hist.slice(0, hi + 1); hist.push(next); hi = hist.length - 1; draw(); };
    const pic = this.$('#pic'), sws = this.$('#sws');
    const draw = () => {
      pic.innerHTML = fx.avatarSvg(cur());
      this.$$('.tb').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
      if (tab === 'face') {
        sws.innerHTML = skins.map((c, i) => \`<button class="dot\${cur().skin === i ? ' on' : ''}" data-k="skin" data-v="\${i}" style="--c:\${c}" type="button" aria-label="Skin \${i+1}"></button>\`).join('') + \`<button class="cr-btn is-outline is-sm" id="sh" type="button">Shape</button>\`;
      } else if (tab === 'hair') {
        sws.innerHTML = hairs.map((c, i) => \`<button class="dot\${cur().hairColor === i ? ' on' : ''}" data-k="hairColor" data-v="\${i}" style="--c:\${c}" type="button" aria-label="Hair \${i+1}"></button>\`).join('') + \`<button class="cr-btn is-outline is-sm" id="hs" type="button">Style</button>\`;
      } else if (tab === 'mood') {
        sws.innerHTML = \`<button class="cr-btn is-outline is-sm" id="ex" type="button">Smile</button><button class="cr-btn is-outline is-sm" id="ch" type="button">Cheeks</button>\`;
      } else {
        sws.innerHTML = \`<button class="cr-btn is-outline is-sm" id="gl" type="button">Specs</button><button class="cr-btn is-outline is-sm" id="xr" type="button">Sticker</button><button class="cr-btn is-outline is-sm" id="bg" type="button">Paper</button>\`;
      }
      sws.querySelectorAll('.dot').forEach((d) => d.addEventListener('click', () => { push({ ...cur(), [d.dataset.k]: Number(d.dataset.v) }); fx.sfx('tick'); }));
      const sh = sws.querySelector('#sh'); if (sh) sh.onclick = () => { push({ ...cur(), face: (cur().face + 1) % 4 }); fx.sfx('pop'); };
      const hs = sws.querySelector('#hs'); if (hs) hs.onclick = () => { push({ ...cur(), hairStyle: (cur().hairStyle + 1) % 5 }); fx.sfx('pop'); };
      const ex = sws.querySelector('#ex'); if (ex) ex.onclick = () => { push({ ...cur(), expr: (cur().expr + 1) % 4 }); fx.sfx('pop'); };
      const ch = sws.querySelector('#ch'); if (ch) ch.onclick = () => { push({ ...cur(), cheeks: (cur().cheeks + 1) % 5 }); fx.sfx('pop'); };
      const gl = sws.querySelector('#gl'); if (gl) gl.onclick = () => { push({ ...cur(), glasses: !cur().glasses }); fx.sfx('tick'); };
      const xr = sws.querySelector('#xr'); if (xr) xr.onclick = () => { push({ ...cur(), extra: (cur().extra + 1) % 4 }); fx.sfx('pop'); };
      const bg = sws.querySelector('#bg'); if (bg) bg.onclick = () => { push({ ...cur(), bg: (cur().bg + 1) % 7 }); fx.sfx('tick'); };
    };
    this.$$('.tb').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.t; fx.sfx('tap'); draw(); }));
    this.$('#rnd').addEventListener('click', () => {
      push({ seed: String(Math.random()), skin: Math.floor(Math.random()*6), hairColor: Math.floor(Math.random()*6), hairStyle: Math.floor(Math.random()*5), expr: Math.floor(Math.random()*4), face: Math.floor(Math.random()*4), cheeks: Math.floor(Math.random()*5), shirt: Math.floor(Math.random()*7), bg: Math.floor(Math.random()*7), glasses: Math.random() > .45, extra: Math.floor(Math.random()*4) });
      fx.sfx('pop'); this.emit('shuffle', cur());
    });
    this.$('#un').addEventListener('click', () => { if (hi > 0) { hi--; fx.sfx('tap'); draw(); } });
    this.$('#re').addEventListener('click', () => { if (hi < hist.length - 1) { hi++; fx.sfx('tap'); draw(); } });
    this.$('#dl').addEventListener('click', () => {
      const b = new Blob([fx.avatarSvg(cur())], { type: 'image/svg+xml' });
      const u = URL.createObjectURL(b); const el = document.createElement('a');
      el.href = u; el.download = 'crayon-avatar.svg'; el.click(); setTimeout(() => URL.revokeObjectURL(u), 800);
      fx.sfx('chime'); this.emit('export', { format: 'svg' });
    });
    this.$('#png').addEventListener('click', () => {
      const img = new Image();
      const svgBlob = new Blob([fx.avatarSvg(cur())], { type: 'image/svg+xml;charset=utf-8' });
      const u = URL.createObjectURL(svgBlob);
      img.onload = () => {
        const cv = document.createElement('canvas'); cv.width = 400; cv.height = 400;
        cv.getContext('2d').drawImage(img, 0, 0, 400, 400);
        URL.revokeObjectURL(u);
        const el = document.createElement('a'); el.href = cv.toDataURL('image/png'); el.download = 'crayon-avatar.png'; el.click();
        fx.sfx('chime'); this.emit('export', { format: 'png' });
      };
      img.src = u;
    });
    draw();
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
    how: 'Angled airmail postcard with striped border, torn masking tape, rich wax sky, postmark stamp & remixable stickers.',
    demoHtml: `<crayon-sticker-postcard></crayon-sticker-postcard>`,
    code: `
class CrayonStickerPostcard extends fx.Base {
  static css = \`
    .pc{position:relative;max-width:22rem;width:100%;padding:12px 12px 10px;background:var(--cr-sheet);border-radius:8px;transform:rotate(-1.2deg);
      box-shadow:0 4px 0 rgba(23,29,43,.09),0 12px 26px rgba(23,29,43,.10);
      background-image:repeating-linear-gradient(-45deg,#ec273b 0 9px,transparent 9px 16px,#105edc 16px 25px,transparent 25px 32px),repeating-linear-gradient(-45deg,#ec273b 0 9px,transparent 9px 16px,#105edc 16px 25px,transparent 25px 32px);
      background-size:100% 7px,100% 7px;background-position:top left,bottom left;background-repeat:repeat-x}
    .sky{position:relative;display:flex;justify-content:center;align-items:center;gap:.45rem;padding:18px 10px;border:.28rem solid transparent;border-image:var(--cr-frame) 36 / .8rem stretch;border-radius:8px;background:color-mix(in srgb,var(--cr-fill) 58%,var(--cr-sheet)) var(--cr-wax) center/190px;cursor:pointer;min-height:86px;overflow:hidden}
    .stamp{position:absolute;right:8px;top:6px;display:flex;align-items:center;gap:2px;opacity:.75;pointer-events:none;font-size:.7rem;color:var(--cr-ink)}
    .stamp b{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;border:1.8px solid var(--cr-ink);font-size:.95rem}
    .msg{width:100%;text-align:center;border:0;background:transparent;font:700 1.24rem/1.2 var(--cr-marker);color:var(--cr-ink);margin:9px 0 3px;outline:0;cursor:text}
    .msg:focus{background:color-mix(in srgb,var(--cr-fill) 24%,transparent);border-radius:6px}
    .ctr{display:flex;justify-content:center;gap:.4rem;margin-top:4px;font-size:.82rem;color:var(--cr-muted)}
  \`;
  render() {
    return \`<div class="pc cr-taped">
      <div class="sky" id="sky" title="Click to remix stickers">
        <span class="stamp" id="st">~~~ <b>&#9733;</b></span>
        <span id="sk" style="display:flex;gap:.35rem">\${fx.stickerHtml('star','2.4rem')}\${fx.stickerHtml('rainbow','3.1rem')}\${fx.stickerHtml('heart','2.2rem')}</span>
      </div>
      <input class="msg" id="msg" value="Drawn in ShikaUI!" aria-label="Postcard message">
      <div class="ctr"><span>Click sky to remix · Edit message</span></div>
    </div>\`;
  }
  setup() {
    const sets = [
      ['star', 'rainbow', 'heart'],
      ['planet', 'sparkle', 'kite'],
      ['cassette', 'note', 'sun'],
      ['flower', 'burst', 'swirl'],
    ];
    let i = 0;
    this.$('#sky').addEventListener('click', () => {
      i = (i + 1) % sets.length;
      this.$('#sk').innerHTML = sets[i].map((k, j) => fx.stickerHtml(k, j === 1 ? '3.1rem' : '2.35rem')).join('');
      fx.sfx('pop'); this.emit('remix', { set: sets[i] });
    });
    this.$('#msg').addEventListener('input', (e) => this.emit('message', { text: e.target.value }));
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
  static css = \`.co{display:flex;gap:.65rem;align-items:flex-start;padding:.75rem .95rem;border:2px solid transparent;border-image:url("\${fx.assets}frame.webp") 36 / .8rem stretch;border-radius:.8rem;background:color-mix(in srgb,var(--cr-fill) 32%,var(--cr-sheet)) var(--cr-wax) center/160px;cursor:pointer}.co .cr-icon{font-size:1.35rem;color:var(--cr-accent);margin-top:.1rem}\`;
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
    how: 'Hand-drawn vertical flowchart featuring a nested parallel fork box with tinted wax nodes.',
    demoHtml: `<crayon-flow></crayon-flow>`,
    code: `
class CrayonFlow extends fx.Base {
  static css = \`
    .fl{display:grid;justify-items:center;gap:.2rem;width:100%;font:700 .9rem/1.15 var(--cr-marker)}
    .nd{appearance:none;cursor:pointer;padding:.34rem .82rem;border:0;border-radius:.62rem;position:relative;isolation:isolate;background:var(--nb,color-mix(in srgb,var(--cr-fill) 62%,var(--cr-sheet))) var(--cr-wax) center/140px;color:var(--cr-ink);display:inline-flex;align-items:center;gap:.3rem}
    .nd::before{content:"";position:absolute;inset:-.18rem;border:0 solid transparent;border-image:var(--cr-frame) 36 / .6rem stretch;pointer-events:none}
    .nd.on{transform:rotate(-2deg) scale(1.04)}
    .grp{padding:.55rem .65rem;border:.26rem solid transparent;border-image:var(--cr-frame) 36 / .72rem stretch;background:var(--cr-sheet);border-radius:.7rem;display:grid;justify-items:center;gap:.35rem}
    .two{display:grid;grid-template-columns:1fr 1fr;gap:.55rem}
    .col{display:grid;justify-items:center;gap:.16rem}
    .ar{color:var(--cr-accent);font-size:.92rem;line-height:1;font-weight:700}
  \`;
  render() {
    return \`<div class="fl">
      <button type="button" class="nd on" data-s="Count in">\${fx.iconHtml('play')} Count in</button>
      <span class="ar">&darr;</span>
      <div class="grp">
        <span class="cr-hl" style="font-size:.82rem">Sketch together</span>
        <div class="two">
          <div class="col"><button type="button" class="nd" style="--nb:#ffd6e8" data-s="Draw">\${fx.iconHtml('pencil')} Draw</button><span class="ar">&darr;</span><button type="button" class="nd" style="--nb:#ffd6e8" data-s="Ink">Ink</button></div>
          <div class="col"><button type="button" class="nd" style="--nb:#cceaff" data-s="Color">\${fx.iconHtml('sparkle')} Color</button><span class="ar">&darr;</span><button type="button" class="nd" style="--nb:#cceaff" data-s="Tape">Tape</button></div>
        </div>
      </div>
      <span class="ar">&darr;</span>
      <button type="button" class="nd" data-s="Ship it!">\${fx.iconHtml('check')} Ship it!</button>
    </div>\`;
  }
  setup() {
    this.$$('.nd').forEach((n) => n.addEventListener('click', () => {
      this.$$('.nd').forEach((x) => x.classList.toggle('on', x === n));
      fx.sfx('pop'); this.emit('select', { step: n.dataset.s });
    }));
  }
}
fx.define('crayon-flow', CrayonFlow);`
  },
  {
    id: 'layer-card', cat: 'Core Craft', name: 'Layered Wax Card',
    how: 'Colored wax outer tray cradling a crisp cream paper card with masking tape & live Side A/B flip.',
    demoHtml: `<crayon-layer-card title="Field Notes"></crayon-layer-card>`,
    code: `
class CrayonLayerCard extends fx.Base {
  static css = \`
    .tray{padding:.48rem;border-radius:.92rem;background:color-mix(in srgb,var(--cr-fill) 58%,var(--cr-sheet)) var(--cr-wax) center/170px;
      border:.3rem solid transparent;border-image:var(--cr-frame) 36 / .95rem stretch;
      box-shadow:0 3px 0 rgba(23,29,43,.09),0 8px 18px rgba(23,29,43,.07);min-width:14.5rem}
    .hd{font:700 1.05rem/1.2 var(--cr-marker);padding:.16rem .38rem .42rem;display:flex;justify-content:space-between;align-items:center}
    .bd{padding:.68rem .85rem;background:var(--cr-sheet);border:.24rem solid transparent;border-image:var(--cr-frame) 36 / .72rem stretch;border-radius:.62rem;font-size:.96rem}
    .ft{padding:.45rem .18rem .05rem;display:flex;justify-content:flex-start}
  \`;
  render() {
    return \`<div class="tray cr-taped" id="tr">
      <div class="hd" id="hd" style="cursor:pointer"><span>\${fx.esc(this.getAttribute('title') || 'Field Notes')}</span><span class="cr-badge" id="sd">Side A</span></div>
      <div class="bd" id="bd">1. Felt Tips &middot; 2. Lunch Break</div>
      <div class="ft"><button class="cr-btn is-outline is-sm" id="fl" type="button">\${fx.iconHtml('repeat')} Flip note</button></div>
    </div>\`;
  }
  setup() {
    let side = 'A';
    const flip = () => {
      side = side === 'A' ? 'B' : 'A';
      this.$('#sd').textContent = 'Side ' + side;
      this.$('#bd').textContent = side === 'A' ? '1. Felt Tips · 2. Lunch Break' : '3. Paper Planes · 4. Sunbeam';
      fx.sfx('pop'); this.emit('pin', { side, pinned: side === 'B' });
    };
    this.$('#fl').addEventListener('click', flip);
    this.$('#hd').addEventListener('click', flip);
  }
}
fx.define('crayon-layer-card', CrayonLayerCard);`
  },
  {
    id: 'layer-dialog', cat: 'Core Craft', name: 'Layered Sketch Modal',
    how: 'Multi-layered wax modal sheet cradling a crisp paper card with live checklist items & Cancel/Save.',
    demoHtml: `<crayon-layer-dialog></crayon-layer-dialog>`,
    code: `
class CrayonLayerDialog extends fx.Base {
  render() {
    return \`<div class="cr-row"><button class="cr-btn is-solid" id="open" type="button">\${fx.iconHtml('list')} Open Layer Modal</button><span class="cr-muted" id="st">2 picked</span></div>\`;
  }
  setup() {
    const st = this.$('#st');
    const items = ['Claps', 'Synth', 'Cowbell', 'Bass', 'Chimes', 'Shaker'];
    let picked = new Set(['Claps', 'Bass']);
    this.$('#open').addEventListener('click', () => {
      fx.sfx('pop');
      this.emit('open', { portal: true });
      const draft = new Set(picked);
      fx.openPortal(this,
        \`.ov{position:fixed;inset:0;background:rgba(23,29,43,.42);display:grid;place-items:center;padding:1rem;animation:fd .16s ease-out}@keyframes fd{from{opacity:0}to{opacity:1}}
        .tray{width:min(24rem,100%);padding:.6rem;border-radius:1rem;background:color-mix(in srgb,var(--cr-fill) 58%,var(--cr-sheet)) var(--cr-wax) center/180px;border:.38rem solid transparent;border-image:var(--cr-frame) 36 / 1.05rem stretch;box-shadow:0 8px 34px rgba(23,29,43,.24)}
        .hd{display:flex;align-items:center;justify-content:space-between;padding:.15rem .45rem .55rem;font:700 1.28rem/1.15 var(--cr-marker)}
        .bd{background:var(--cr-sheet);border-radius:.7rem;padding:.75rem .9rem;border:.28rem solid transparent;border-image:var(--cr-frame) 36 / .8rem stretch;display:grid;gap:.45rem}
        .rw{display:flex;align-items:center;gap:.65rem;cursor:pointer;padding:.15rem 0;border:0;background:transparent;text-align:left;width:100%}
        .ft{display:flex;justify-content:flex-end;gap:.5rem;padding:.65rem .25rem .1rem}\`,
        \`<div class="ov" role="dialog" aria-modal="true"><div class="tray">
          <div class="hd"><div><div>Edit mix</div><div class="cr-muted" style="font:400 .92rem/1.2 var(--cr-hand)">Pick the sounds you want to hear.</div></div><button class="cr-ibtn is-ghost is-sm" id="x" type="button" aria-label="Close">\${fx.iconHtml('close')}</button></div>
          <div class="bd">\${items.map((n) => \`<button class="rw" type="button" data-n="\${n}"><span class="cr-check-box\${draft.has(n) ? ' on' : ''}">\${draft.has(n) ? fx.iconHtml('check') : ''}</span><span>\${n}</span></button>\`).join('')}</div>
          <div class="ft"><button class="cr-btn is-outline is-sm" id="c" type="button">Cancel</button><button class="cr-btn is-solid is-sm" id="ok" type="button">Save mix</button></div>
        </div></div>\`,
        ({ close, $, $$, root }) => {
          $$('.rw').forEach((r) => r.addEventListener('click', () => {
            const n = r.dataset.n;
            const on = !draft.has(n);
            on ? draft.add(n) : draft.delete(n);
            const bx = r.querySelector('.cr-check-box');
            bx.classList.toggle('on', on);
            bx.innerHTML = on ? fx.iconHtml('check') : '';
            fx.sfx('tick');
          }));
          $('#x').addEventListener('click', () => { fx.sfx('tap'); close('x'); });
          $('#c').addEventListener('click', () => { fx.sfx('tap'); close('cancel'); });
          $('#ok').addEventListener('click', () => { picked = new Set(draft); st.textContent = picked.size + ' picked'; fx.sfx('chime'); this.emit('confirm', { ok: true, count: picked.size }); close('save'); });
          root.querySelector('.ov').addEventListener('click', (e) => { if (e.target.classList.contains('ov')) { fx.sfx('tap'); close('backdrop'); } });
        },
        (reason) => this.emit('close', { reason })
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
  static css = \`.bx{display:flex;align-items:center;gap:.5rem;padding:.45rem .65rem;border:.22rem solid transparent;border-image:url("\${fx.assets}frame.webp") 36 / .8rem stretch;background:var(--cr-sheet);border-radius:.7rem}code{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:.88rem/1.3 var(--cr-mono)}\`;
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
  static css = \`fieldset{margin:0;padding:.75rem .9rem .9rem;border:2px solid transparent;border-image:url("\${fx.assets}frame.webp") 36 / .8rem stretch;border-radius:.8rem;display:grid;gap:.5rem;background:var(--cr-sheet)}legend{font:700 1.05rem/1 var(--cr-marker);padding:0 .35rem}\`;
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
  static css = \`.ig{display:flex;align-items:center;gap:.4rem;padding:.2rem .35rem .2rem .6rem;border:.24rem solid transparent;border-image:url("\${fx.assets}frame.webp") 36 / .8rem stretch;background:var(--cr-sheet);border-radius:.7rem}.ig input{flex:1;min-width:0;border:0;background:transparent;outline:0;font:400 1.05rem/1.2 var(--cr-hand)}\`;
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
  static css = \`.ig{display:flex;align-items:center;gap:.35rem;padding:.2rem .3rem .2rem .6rem;border:.24rem solid transparent;border-image:url("\${fx.assets}frame.webp") 36 / .8rem stretch;background:var(--cr-sheet);border-radius:.7rem}.ig input{flex:1;min-width:0;border:0;background:transparent;outline:0;font:.92rem/1.2 var(--cr-mono)}\`;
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
  static css = \`.lb{display:inline-flex;align-items:center;gap:.65rem;cursor:pointer;user-select:none;font-size:1.08rem;position:relative;isolation:isolate}.ck{font-size:1.05rem;transform:rotate(-4deg)}.tx{position:relative;z-index:1}\`;
  render() {
    const on = this.hasAttribute('checked');
    return \`<label class="lb" tabindex="0" role="checkbox" aria-checked="\${on}"><span class="cr-check-box\${on ? ' on' : ''}" id="bx">\${on ? fx.iconHtml('check', 'ck') : ''}</span><span class="tx"><slot>Doodles</slot></span></label>\`;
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
    input[type=range]::-webkit-slider-thumb{appearance:none;width:1.45rem;height:1.45rem;border-radius:50%;border:2.2px solid var(--cr-ink);background:var(--cr-paint) var(--cr-wax) center/120px;box-shadow:0 2px 0 rgba(23,29,43,.16)}
    input[type=range]::-moz-range-thumb{width:1.45rem;height:1.45rem;border-radius:50%;border:2.2px solid var(--cr-ink);background:var(--cr-paint) var(--cr-wax) center/120px;box-shadow:0 2px 0 rgba(23,29,43,.16)}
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
  static css = \`.mt{display:flex;justify-content:space-between;align-items:baseline;gap:1.1rem;min-width:13rem;margin-bottom:.28rem;font:700 .98rem/1 var(--cr-marker)}.trk{position:relative;height:1.45rem;display:flex;align-items:center;min-width:13rem}.bg{position:absolute;inset:.38rem 0;border-radius:99px;background:color-mix(in srgb,var(--cr-ink) 20%,transparent)}.hi{position:absolute;top:.28rem;bottom:.28rem;border-radius:99px;background:var(--cr-paint) var(--cr-wax) center/140px;border:1.6px solid var(--cr-ink)}input{position:absolute;inset:0;width:100%;appearance:none;background:transparent;pointer-events:none}input::-webkit-slider-thumb{pointer-events:auto;appearance:none;width:1.3rem;height:1.3rem;border-radius:50%;border:2px solid var(--cr-ink);background:var(--cr-fill) var(--cr-wax) center/100px;cursor:grab}\`;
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
  static css = \`.box{display:flex;flex-wrap:wrap;gap:.35rem;align-items:center;padding:.35rem .5rem;border:.24rem solid transparent;border-image:url("\${fx.assets}frame.webp") 36 / .8rem stretch;background:var(--cr-sheet);border-radius:.7rem}.chip{display:inline-flex;align-items:center;gap:.25rem;padding:.1rem .45rem;border:1.6px solid var(--cr-ink);border-radius:.45rem;background:color-mix(in srgb,var(--cr-fill) 55%,var(--cr-sheet));font:700 .88rem/1.1 var(--cr-marker)}.chip button{border:0;background:transparent;padding:0;cursor:pointer;display:inline-grid;place-items:center;font-size:.9rem}input{flex:1;min-width:90px;border:0;outline:0;background:transparent;font:400 1rem/1.2 var(--cr-hand)}\`;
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
    how: 'Full interactive month calendar with overflow muted days, wax scribble selected date, Clear, Today & close.',
    demoHtml: `<crayon-date-picker></crayon-date-picker>`,
    code: `
class CrayonDatePicker extends fx.Base {
  static css = \`
    .wrap{position:relative;width:100%}
    .tg{display:flex;align-items:center;gap:.5rem;width:100%;cursor:pointer;text-align:left}
    .tg span:last-of-type{margin-left:auto}
    .pop{position:relative;margin-top:.45rem;padding:.7rem .8rem;width:100%}
    .pop[hidden]{display:none}
    .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:.42rem;font:700 1.05rem/1 var(--cr-marker)}
    .gd{display:grid;grid-template-columns:repeat(7,1fr);gap:.12rem;text-align:center;font-size:.9rem}
    .gd b{color:var(--cr-accent);font:700 .86rem/1.4 var(--cr-marker)}
    .dy{border:0;background:transparent;padding:.28rem 0;cursor:pointer;position:relative;isolation:isolate;font-size:.92rem}
    .dy.dim{color:color-mix(in srgb,var(--cr-muted) 55%,transparent)}
    .dy.on{font-weight:700;color:var(--cr-ink)}
    .dy.on::before{content:"";position:absolute;inset:-4% 6%;z-index:-1;background:var(--cr-fill) var(--cr-wax) center/120px;-webkit-mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;transform:rotate(-4deg)}
    .ft{display:flex;justify-content:space-between;align-items:center;margin-top:.55rem;padding-top:.4rem}
  \`;
  render() {
    return \`<div class="wrap">
      <button class="cr-input tg" id="tg" type="button">\${fx.iconHtml('calendar')}<span id="lbl">Dec 24, 2026</span><span>\${fx.iconHtml('chevron-down')}</span></button>
      <div class="cr-popup pop" id="pop" hidden>
        <div class="hd"><button class="cr-ibtn is-ghost is-sm" id="p" type="button">\${fx.iconHtml('chevron-left')}</button><span id="mo"></span><button class="cr-ibtn is-ghost is-sm" id="n" type="button">\${fx.iconHtml('chevron-right')}</button></div>
        <div class="gd" id="gd"></div>
        <div class="ft"><button class="cr-btn is-ghost is-sm" id="cl" type="button">Clear</button><button class="cr-btn is-solid is-sm" id="td" type="button">Today</button><button class="cr-ibtn is-ghost is-sm" id="x" type="button" aria-label="Close">\${fx.iconHtml('close')}</button></div>
      </div>
    </div>\`;
  }
  setup() {
    let yr = 2026, mo = 11, sel = 24, selM = 11, selY = 2026;
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const shortM = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const pop = this.$('#pop'), lbl = this.$('#lbl');
    const draw = () => {
      this.$('#mo').textContent = months[mo] + ' ' + yr;
      const first = new Date(yr, mo, 1).getDay();
      const dim = new Date(yr, mo + 1, 0).getDate();
      const prevDim = new Date(yr, mo, 0).getDate();
      let h = ['S','M','T','W','T','F','S'].map((d) => '<b>' + d + '</b>').join('');
      for (let i = first - 1; i >= 0; i--) h += \`<span class="dy dim">\${prevDim - i}</span>\`;
      for (let d = 1; d <= dim; d++) h += \`<button class="dy\${d === sel && mo === selM && yr === selY ? ' on' : ''}" data-d="\${d}" type="button">\${d}</button>\`;
      const rem = (first + dim) % 7;
      if (rem) for (let i = 1; i <= 7 - rem; i++) h += \`<span class="dy dim">\${i}</span>\`;
      this.$('#gd').innerHTML = h;
      this.$$('.dy[data-d]').forEach((b) => b.addEventListener('click', () => {
        sel = Number(b.dataset.d); selM = mo; selY = yr;
        lbl.textContent = shortM[mo] + ' ' + sel + ', ' + yr;
        pop.hidden = true; fx.sfx('pop'); this.emit('change', { date: lbl.textContent });
      }));
    };
    this.$('#tg').addEventListener('click', () => { pop.hidden = !pop.hidden; draw(); fx.sfx('tap'); });
    this.$('#p').addEventListener('click', () => { mo--; if (mo < 0) { mo = 11; yr--; } draw(); fx.sfx('tick'); });
    this.$('#n').addEventListener('click', () => { mo++; if (mo > 11) { mo = 0; yr++; } draw(); fx.sfx('tick'); });
    this.$('#cl').addEventListener('click', () => { lbl.textContent = 'Pick a date'; pop.hidden = true; fx.sfx('tap'); });
    this.$('#td').addEventListener('click', () => { const now = new Date(); yr = selY = now.getFullYear(); mo = selM = now.getMonth(); sel = now.getDate(); lbl.textContent = shortM[mo] + ' ' + sel + ', ' + yr; pop.hidden = true; fx.sfx('pop'); draw(); });
    this.$('#x').addEventListener('click', () => { pop.hidden = true; fx.sfx('tap'); });
    this.onCleanup(fx.bindDismiss(this, () => { pop.hidden = true; }));
    draw();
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
