// Builds all 100 Z-Crayon standalone Web Components, solo demo pages, registry.json, llms.txt & Vol. 03 Vault (index.html).
// 100% original ShikaUI MIT build by codewithevilxd.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SPECS_A } from './specs-a.mjs'
import { SPECS_B } from './specs-b.mjs'

const ALL = [...SPECS_A, ...SPECS_B]
if (ALL.length !== 100) throw new Error(`Expected 100 Z-Crayon components, got ${ALL.length}`)

const ROOT = resolve('packages/z-crayon')
const SITE = 'https://shikaui.vercel.app/'
const CORE = readFileSync(resolve('src/tools/crayon/core.js'), 'utf8')
mkdirSync(ROOT, { recursive: true })
writeFileSync(resolve(ROOT, 'core.js'), CORE, 'utf8')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const items = []
const toc = []

for (let i = 0; i < ALL.length; i++) {
  const sp = ALL[i]
  const num = String(i + 1).padStart(2, '0')
  const dir = resolve(ROOT, sp.id)
  mkdirSync(dir, { recursive: true })

  // 1. Standalone self-contained component file (<slug>.js)
  const js = `// Z-Crayon #${num} · ${sp.name} (<crayon-${sp.id}>) — ShikaUI Vol. 03 (MIT, by codewithevilxd).
// Zero dependencies. Load <script src="${sp.id}.js"></script> and insert <crayon-${sp.id}></crayon-${sp.id}>.
${CORE.trim()}
(() => {
  const fx = window.CrayonFX;
  if (!fx) return;
${sp.code.trim()}
})();
`
  writeFileSync(resolve(dir, `${sp.id}.js`), js, 'utf8')

  // 2. Interactive solo demo page (<slug>/index.html)
  const install = `npx shadcn@latest add ${SITE}r/z-crayon-${sp.id}.json`
  const soloHtml = `<!doctype html>
<html lang="en" data-crayon="yellow">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(sp.name)} · Z-Crayon · ShikaUI</title>
<link rel="icon" type="image/webp" href="../../gallery/nano/nb-shikaui-logo.webp">
<style>
@font-face{font-family:"CrayonHand";src:url("../fonts/patrick-hand.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"CrayonMarker";src:url("../fonts/kalam-bold.woff2") format("woff2");font-weight:700;font-display:swap}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:28px 16px 60px;background:#fffaf0 url("../assets/paper.svg") center/240px;color:#171d2b;font:400 18px/1.4 "CrayonHand","Comic Sans MS",cursive}
main{width:min(680px,100%);display:grid;gap:18px}
.nav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:12px;border-bottom:2px dashed rgba(23,29,43,.25)}
.nav a{padding:6px 14px;border:2px solid #171d2b;border-radius:999px;background:#fffef8;color:#171d2b;text-decoration:none;font:700 15px/1 "CrayonMarker",cursive;box-shadow:2px 2px 0 #171d2b}
.nav a:hover{background:#ffda2b;transform:rotate(-2deg)}
.tag{font:700 13px/1 "CrayonMarker",cursive;color:#48506a}
h1{margin:0;font:700 clamp(28px,5vw,40px)/1.05 "CrayonMarker",cursive}
.sub{margin:4px 0 0;color:#48506a}
.stage{display:grid;place-items:center;min-height:220px;padding:34px 20px;border:.35rem solid transparent;border-image:url("../assets/frame.svg") 26 / 1rem stretch;border-radius:16px;background:#fffef8;box-shadow:4px 5px 0 #171d2b}
.bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 14px;border:2px solid #171d2b;border-radius:12px;background:#fffef8}
.bar code{font:600 13px/1.3 ui-monospace,monospace;word-break:break-all}
.cp{border:2px solid #171d2b;border-radius:999px;background:#ffda2b;padding:5px 14px;font:700 14px/1 "CrayonMarker",cursive;cursor:pointer}
.embed .nav,.embed h1,.embed .sub,.embed .bar,.embed .pick{display:none}
</style>
<script>if(new URLSearchParams(location.search).get('embed')==='1')document.documentElement.classList.add('embed')</script>
</head>
<body>
<main>
  <nav class="nav"><a href="../">← Z-Crayon (100)</a><span class="tag">#${num} · ${esc(sp.cat.toUpperCase())}</span><a href="../../">Home</a></nav>
  <div><h1>${esc(sp.name)}</h1><p class="sub">${esc(sp.how)}</p></div>
  <div class="pick"><crayon-picker></crayon-picker></div>
  <div class="stage">${sp.demoHtml}</div>
  <div class="bar"><code>${esc(install)}</code><button class="cp" type="button" id="cp">Copy install</button></div>
</main>
${sp.id === 'crayon-picker' ? '' : '<script src="../crayon-picker/crayon-picker.js"></script>\n'}<script src="${sp.id}.js"></script>
<script>document.getElementById('cp').onclick=async function(){try{await navigator.clipboard.writeText(${JSON.stringify(install)});this.textContent='Copied!';setTimeout(()=>this.textContent='Copy install',1400)}catch{}}</script>
</body>
</html>
`
  writeFileSync(resolve(dir, 'index.html'), soloHtml, 'utf8')

  items.push({
    name: `z-crayon-${sp.id}`,
    type: 'registry:component',
    title: sp.name,
    description: sp.how,
    author: 'codewithevilxd',
    files: [{ path: `z-crayon/${sp.id}/${sp.id}.js`, type: 'registry:component' }],
  })
  toc.push(`- [${sp.name}](${SITE}z-crayon/${sp.id}/) — ${sp.how}`)
}

// 3. registry.json & llms.txt
writeFileSync(
  resolve(ROOT, 'registry.json'),
  JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'z-crayon', homepage: `${SITE}z-crayon/`, author: 'codewithevilxd', items }, null, 2) + '\n',
  'utf8',
)
writeFileSync(
  resolve(ROOT, 'llms.txt'),
  `# Z-Crayon · Vol. 03 · ShikaUI\n\n> 100 zero-dependency hand-drawn wax-crayon Web Components on cream sketchbook paper with 9 live theme crayons, 48 inline vector icons, 16 doodle stickers & Web Audio SFX.\n\nVault: ${SITE}z-crayon/\nInstall: npx shadcn@latest add ${SITE}r/z-crayon-<slug>.json\n\n## Components (100)\n\n${toc.join('\n')}\n`,
  'utf8',
)

// 4. Vol. 03 Vault Page (packages/z-crayon/index.html)
const cats = ['All', 'Core Craft', 'Forms & Inputs', 'Feedback & Overlays', 'Nav, Data & Widgets']
const logoColors = ['#ec273b', '#105edc', '#ffcb12', '#15bc65', '#ff7214', '#ff4095', '#7838cd', '#00b7a3']
const wordmark = [...'Z-CRAYON'].map((ch, i) => `<span style="color:${logoColors[i % logoColors.length]};transform:rotate(${i % 2 ? 4 : -4}deg)">${ch}</span>`).join('')

const cardsHtml = ALL.map((sp, i) => {
  const num = String(i + 1).padStart(2, '0')
  const install = `npx shadcn@latest add ${SITE}r/z-crayon-${sp.id}.json`
  const tag = sp.id === 'crayon-picker' ? 'crayon-picker' : `crayon-${sp.id}`
  const prompt = `Add Z-Crayon "${sp.name}" (<${tag}>) from ShikaUI (${SITE}z-crayon/${sp.id}/). Run ${install} or load ${sp.id}.js as a classic script. ${sp.how}`
  return `<article class="card" data-cat="${esc(sp.cat)}" data-search="${esc((sp.name + ' ' + sp.id + ' ' + sp.cat + ' ' + sp.how).toLowerCase())}">
  <div class="card-hd"><span class="num">#${num}</span><h3>${esc(sp.name)}</h3><span class="cat-pill">${esc(sp.cat)}</span></div>
  <p class="how">${esc(sp.how)}</p>
  <div class="tag-row"><code>&lt;${esc(tag)}&gt;</code></div>
  <div class="stage">${sp.demoHtml}</div>
  <div class="acts">
    <a class="pill pri" href="${sp.id}/">Docs &amp; Demo</a>
    <button class="pill" type="button" data-copy="${esc(install)}">Copy Install</button>
    <button class="pill" type="button" data-copy="${esc(prompt)}">Copy Prompt</button>
  </div>
</article>`
}).join('\n')

const scriptTags = ALL.map((sp) => `<script defer src="${sp.id}/${sp.id}.js"></script>`).join('\n')

const indexHtml = `<!doctype html>
<html lang="en" data-crayon="yellow">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Z-Crayon · Vol. 03 · 100 Sketchbook Web Components · ShikaUI</title>
<link rel="icon" type="image/webp" href="../gallery/nano/nb-shikaui-logo.webp">
<meta name="description" content="100 original zero-dependency hand-drawn wax-crayon Web Components on cream paper with 9 live theme crayons, 48 inline vector icons, 16 doodle stickers & Web Audio SFX.">
<style>
@font-face{font-family:"CrayonHand";src:url("fonts/patrick-hand.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"CrayonMarker";src:url("fonts/kalam-bold.woff2") format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"ShikaGeistMono";src:url("../fonts/geist-mono.woff2") format("woff2");font-weight:100 900;font-display:swap}

:root{
  --ink:#171d2b;--muted:#48506a;--paper:#fffaf0;--sheet:#fffef8;
  --fill:#ffda2b;--paint:#ffcb12;--accent:#765400;--danger:#a01d39;
}
html[data-crayon="yellow"]{--fill:#ffda2b;--paint:#ffcb12;--accent:#765400}
html[data-crayon="orange"]{--fill:#ff9945;--paint:#ff7214;--accent:#993a00}
html[data-crayon="red"]{--fill:#ff686a;--paint:#ec273b;--accent:#aa1930}
html[data-crayon="pink"]{--fill:#ff87bb;--paint:#ff4095;--accent:#a31559}
html[data-crayon="purple"]{--fill:#be9bff;--paint:#7838cd;--accent:#6723a9}
html[data-crayon="blue"]{--fill:#72b3ff;--paint:#105edc;--accent:#174eae}
html[data-crayon="teal"]{--fill:#43daca;--paint:#00b7a3;--accent:#00665c}
html[data-crayon="green"]{--fill:#68db8b;--paint:#15bc65;--accent:#006833}
html[data-crayon="graphite"]{--fill:#a8b2c6;--paint:#273048;--accent:#273048}

*{box-sizing:border-box}
html{scroll-behavior:smooth;overflow-x:clip;background:var(--paper)}
body{
  margin:0;color:var(--ink);
  background:var(--paper) url("assets/paper.svg") center/240px;
  font:400 17.5px/1.4 "CrayonHand","Comic Sans MS",cursive;
  overflow-x:clip;-webkit-font-smoothing:antialiased;
}
a{color:inherit}

/* Topbar with logo, 9 interactive crayons & nav buttons */
.top{
  position:sticky;top:0;z-index:200;
  background:color-mix(in srgb,var(--paper) 92%,transparent);
  backdrop-filter:blur(10px);
  border-bottom:2px solid color-mix(in srgb,var(--ink) 16%,transparent);
}
.top-in{
  max-width:1240px;margin:0 auto;padding:10px 18px;
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
}
.brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none}
.wordmark{
  display:inline-flex;align-items:center;gap:1px;position:relative;padding-bottom:6px;
  font:700 clamp(24px,3vw,32px)/1 "CrayonMarker",cursive;letter-spacing:.02em;
  text-shadow:2px 2px 0 #171d2b;-webkit-text-stroke:1px #171d2b;
}
.wordmark::after{
  content:"";position:absolute;left:0;right:0;bottom:0;height:6px;
  background:var(--paint);-webkit-mask:url("assets/rail.svg") center/100% 100% no-repeat;mask:url("assets/rail.svg") center/100% 100% no-repeat;
}
.wordmark span{display:inline-block}
.picker-wrap{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}
.picker-note{font:700 15px/1 "CrayonMarker",cursive;color:#105edc;transform:rotate(-3deg)}
.top-links{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.nav-pill{
  position:relative;display:inline-flex;align-items:center;gap:5px;padding:7px 14px;
  border:0;background:var(--sheet);color:var(--ink);text-decoration:none;cursor:pointer;
  font:700 14.5px/1 "CrayonMarker",cursive;border-radius:999px;
  transition:transform .15s;
}
.nav-pill::before{content:"";position:absolute;inset:-2px;pointer-events:none;border:0 solid transparent;border-image:url("assets/pill.svg") 26 36 / .72rem 1.15rem stretch}
.nav-pill.solid{background:var(--fill) url("assets/wax.svg") center/170px}
.nav-pill:hover{transform:rotate(-2.4deg) scale(1.04)}

.wrap{max-width:1240px;margin:0 auto;padding:24px 18px 80px}

/* Sampler Hero — vibrant 3-column sketchbook layout */
.sampler{
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px 28px;
  align-items:center;padding:20px 0 32px;
}
.s-block{display:grid;gap:12px;min-width:0}
.s-h{margin:0;font:700 24px/1.1 "CrayonMarker",cursive;display:flex;align-items:center;gap:8px}
.s-center{display:grid;justify-items:center}
.hero-rail{height:10px;width:100%;margin:6px 0 28px;background:var(--ink);opacity:.38;-webkit-mask:url("assets/rail.svg") center/100% 100% no-repeat;mask:url("assets/rail.svg") center/100% 100% no-repeat}

/* Filter toolbar */
.tools{
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
  margin-bottom:22px;padding:12px 16px;
  border:.28rem solid transparent;border-image:url("assets/frame.svg") 26 / .95rem stretch;
  border-radius:16px;background:var(--sheet);box-shadow:3px 4px 0 var(--ink);
}
.tabs{display:flex;gap:6px;flex-wrap:wrap}
.tab{
  position:relative;isolation:isolate;appearance:none;border:0;background:transparent;
  padding:6px 13px;border-radius:10px;cursor:pointer;font:700 15px/1.1 "CrayonMarker",cursive;color:var(--ink);
}
.tab.on::before{
  content:"";position:absolute;inset:-2px -3px;z-index:-1;
  background:var(--fill) url("assets/wax.svg") center/160px;
  -webkit-mask:url("assets/scrawl.svg") center/100% 100% no-repeat;mask:url("assets/scrawl.svg") center/100% 100% no-repeat;
  transform:rotate(-1.6deg);
}
.search{
  min-width:220px;flex:1;max-width:300px;padding:7px 12px;
  border:2px solid var(--ink);border-radius:10px;background:var(--paper);
  font:400 16px/1.2 "CrayonHand",cursive;color:var(--ink);
}
.search:focus{outline:2.5px dashed #114bbd;outline-offset:2px}
.count-lbl{font:700 14px/1 "CrayonMarker",cursive;color:var(--accent)}

/* 100 Component Grid */
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:20px}
.card{
  display:flex;flex-direction:column;gap:10px;padding:16px 16px 14px;min-width:0;
  border:.3rem solid transparent;border-image:url("assets/frame.svg") 26 / .95rem stretch;
  border-radius:14px 11px 13px 12px;background:var(--sheet);
  box-shadow:3px 4px 0 var(--ink);transition:transform .16s ease-out;
}
.card:hover{transform:translateY(-2px)}
.card[hidden]{display:none}
.card-hd{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.num{font:700 13px/1 "ShikaGeistMono",monospace;color:var(--accent)}
.card-hd h3{margin:0;font:700 20px/1.12 "CrayonMarker",cursive;flex:1;min-width:120px}
.cat-pill{
  padding:2px 8px;border:1.5px solid var(--ink);border-radius:999px;
  background:color-mix(in srgb,var(--fill) 36%,var(--sheet));font:700 11px/1.1 "CrayonMarker",cursive;white-space:nowrap;
}
.how{margin:0;font-size:15.5px;line-height:1.35;color:var(--muted)}
.tag-row code{
  display:inline-block;padding:2px 7px;border-radius:6px;background:var(--paper);
  border:1.4px dashed rgba(23,29,43,.32);font:600 12.5px/1.3 "ShikaGeistMono",monospace;
}
.stage{
  flex:1;min-height:108px;padding:16px 12px;border-radius:10px;
  background:var(--paper) url("assets/paper.svg") center/240px;
  border:1.5px dashed rgba(23,29,43,.22);
  display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px;overflow:visible;
}
.acts{display:flex;gap:7px;flex-wrap:wrap;margin-top:auto}
.pill{
  appearance:none;border:1.8px solid var(--ink);border-radius:999px;padding:5px 11px;
  background:var(--sheet);color:var(--ink);text-decoration:none;cursor:pointer;
  font:700 12.5px/1 "CrayonMarker",cursive;transition:transform .14s;
}
.pill.pri{background:var(--fill) url("assets/wax.svg") center/150px}
.pill:hover{transform:rotate(-2deg) scale(1.03)}

.foot{
  margin-top:42px;padding-top:18px;border-top:2px dashed rgba(23,29,43,.24);
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
  font-size:15px;color:var(--muted);
}
.foot a{color:var(--accent);text-decoration:underline}
.toast{
  position:fixed;left:50%;bottom:22px;transform:translateX(-50%) translateY(calc(100% + 48px));opacity:0;
  padding:9px 18px;border:2px solid var(--ink);border-radius:999px;
  background:var(--fill) url("assets/wax.svg") center/160px;box-shadow:3px 3px 0 var(--ink);
  font:700 15px/1 "CrayonMarker",cursive;transition:transform .2s,opacity .2s;z-index:999;pointer-events:none;
}
.toast.on{transform:translateX(-50%) translateY(0);opacity:1}

@media(max-width:960px){.sampler{grid-template-columns:1fr 1fr}.s-center{grid-column:1 / -1;order:-1}}
@media(max-width:640px){.sampler{grid-template-columns:1fr}.top-in{justify-content:center}.picker-note{display:none}}
</style>
</head>
<body>
<header class="top">
  <div class="top-in">
    <a class="brand" href="../" aria-label="ShikaUI Home">
      <span class="wordmark">${wordmark}</span>
    </a>
    <div class="picker-wrap">
      <span class="picker-note">Pick a color! &rarr;</span>
      <crayon-picker></crayon-picker>
    </div>
    <div class="top-links">
      <a class="nav-pill solid" href="#vault">100 Controls</a>
      <a class="nav-pill" href="../">Home</a>
      <a class="nav-pill" href="../z-capsule/">Z-Capsule</a>
      <a class="nav-pill" href="../z-sakuga/">Z-Sakuga</a>
      <button class="nav-pill" type="button" id="sfx-btn">SFX: On</button>
    </div>
  </div>
</header>

<main class="wrap">
  <section class="sampler" aria-label="Live Z-Crayon Sampler">
    <div class="s-block">
      <h2 class="s-h">Buttons <crayon-sticker name="star" style="transform:scale(.55);margin:-14px"></crayon-sticker></h2>
      <crayon-button>Press me</crayon-button>
      <crayon-button variant="outline" icon="help">How to play</crayon-button>
      <div style="display:flex;gap:10px;align-items:center">
        <crayon-toggle-button pressed>Favorite</crayon-toggle-button>
        <crayon-icon-button icon="previous" label="Prev"></crayon-icon-button>
        <crayon-icon-button icon="next" variant="solid" label="Next"></crayon-icon-button>
      </div>
    </div>
    <div class="s-center">
      <crayon-audio-player></crayon-audio-player>
    </div>
    <div class="s-block">
      <h2 class="s-h">Fields <crayon-sticker name="zigzag" style="transform:scale(.55);margin:-14px"></crayon-sticker></h2>
      <crayon-input label="Track title" value="Sketchbook Jam"></crayon-input>
      <crayon-select label="Tune" items="Sketchbook Jam,Wax & Paper,Sunday Doodles"></crayon-select>
    </div>
    <div class="s-block">
      <h2 class="s-h">Controls <crayon-sticker name="bolt" style="transform:scale(.55);margin:-14px"></crayon-sticker></h2>
      <crayon-slider label="Ink level" value="72"></crayon-slider>
      <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
        <crayon-checkbox checked>Doodles</crayon-checkbox>
        <crayon-switch checked>Tape</crayon-switch>
      </div>
      <crayon-segmented items="Small,Medium,Large" value="Medium"></crayon-segmented>
    </div>
    <div class="s-block">
      <h2 class="s-h">Menus &amp; Overlays <crayon-sticker name="heart" style="transform:scale(.55);margin:-14px"></crayon-sticker></h2>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <crayon-menu></crayon-menu>
        <crayon-toast></crayon-toast>
      </div>
      <crayon-tooltip tip="100% pure ShikaUI Shadow DOM!">Hover here</crayon-tooltip>
    </div>
    <div class="s-block">
      <h2 class="s-h">Feedback <crayon-sticker name="sparkle" style="transform:scale(.55);margin:-14px"></crayon-sticker></h2>
      <crayon-progress label="Ink remaining" value="72"></crayon-progress>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <crayon-badge color="green" icon="check">Ready</crayon-badge>
        <crayon-badge color="pink">New</crayon-badge>
        <crayon-badge color="blue">Draft</crayon-badge>
        <crayon-badge color="orange">Busy</crayon-badge>
      </div>
    </div>
  </section>

  <div class="hero-rail" aria-hidden="true"></div>

  <section id="vault">
    <div class="tools">
      <div class="tabs" role="tablist" aria-label="Filter Z-Crayon components">
        ${cats.map((c, i) => `<button class="tab${i === 0 ? ' on' : ''}" type="button" data-cat="${esc(c)}">${esc(c)}</button>`).join('\n        ')}
      </div>
      <input class="search" id="q" type="search" placeholder="Search 100 crayon controls...">
      <span class="count-lbl" id="cnt">100 / 100</span>
    </div>
    <div class="grid" id="grid">
      ${cardsHtml}
    </div>
  </section>

  <footer class="foot">
    <span>&copy; 2026 ShikaUI &middot; Z-Crayon Vol. 03 (100 Web Components) &middot; Built by codewithevilxd &middot; MIT</span>
    <span style="display:flex;gap:12px;flex-wrap:wrap">
      <a href="../">Home</a>
      <a href="../z-capsule/">Z-Capsule</a>
      <a href="../z-sakuga/">Z-Sakuga</a>
      <a href="../terms/">Terms</a>
      <a href="../privacy-policy/">Privacy</a>
      <a href="../license/">License</a>
    </span>
  </footer>
</main>
<div class="toast" id="toast" role="status" aria-live="polite">Copied!</div>
${scriptTags}
<script>
(() => {
  const toast = document.getElementById('toast');
  let tm = null;
  const flash = (msg) => {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(tm);
    tm = setTimeout(() => toast.classList.remove('on'), 1600);
  };
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ok = await window.CrayonFX?.copyText(btn.dataset.copy);
      flash(ok ? 'Copied to clipboard!' : 'Copy unavailable');
      window.CrayonFX?.sfx('chime');
    });
  });
  const sfxBtn = document.getElementById('sfx-btn');
  sfxBtn.addEventListener('click', () => {
    const next = !window.CrayonFX?.isMuted();
    window.CrayonFX?.setMuted(next);
    sfxBtn.textContent = next ? 'SFX: Off' : 'SFX: On';
  });
  const cards = [...document.querySelectorAll('.card')];
  const tabs = [...document.querySelectorAll('.tab')];
  const q = document.getElementById('q');
  const cnt = document.getElementById('cnt');
  let cat = 'All';
  const apply = () => {
    const term = q.value.trim().toLowerCase();
    let shown = 0;
    for (const c of cards) {
      const ok = (cat === 'All' || c.dataset.cat === cat) && (!term || c.dataset.search.includes(term));
      c.hidden = !ok;
      if (ok) shown++;
    }
    cnt.textContent = shown + ' / ' + cards.length;
  };
  tabs.forEach((t) => t.addEventListener('click', () => {
    cat = t.dataset.cat;
    tabs.forEach((x) => x.classList.toggle('on', x === t));
    apply();
    window.CrayonFX?.sfx('tap');
  }));
  q.addEventListener('input', apply);
})();
</script>
</body>
</html>
`
writeFileSync(resolve(ROOT, 'index.html'), indexHtml, 'utf8')
console.log(`Built Z-Crayon Vol. 03: ${ALL.length} components, demos, registry.json, llms.txt & index.html`)
