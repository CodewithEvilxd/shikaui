// Builds all 100 Z-Crayon standalone Web Components, solo demo pages, registry.json, llms.txt
// & the 100% original ShikaUI Artbook Studio Dashboard (`packages/z-crayon/index.html`).
// Zero third-party assets or references — pure MIT craft by codewithevilxd.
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

const MASCOTS = [
  { id: 'fox',    name: 'Milo Fox',   color: 'yellow', role: 'Sunburst · #FFCB12', img: 'assets/mascots/fox-yellow.webp', bg: '#FFF4B8' },
  { id: 'bunny',  name: 'Pip Bunny',  color: 'pink',   role: 'Bubblegum · #FF4095', img: 'assets/mascots/bunny-pink.webp', bg: '#FFE4EF' },
  { id: 'owl',    name: 'Barn Owl',   color: 'blue',   role: 'Cobalt · #105EDC', img: 'assets/mascots/owl-blue.webp', bg: '#E3F1FF' },
  { id: 'cat',    name: 'Nora Cat',   color: 'purple', role: 'Grape · #7838CD', img: 'assets/mascots/cat-purple.webp', bg: '#EFE6FF' },
  { id: 'frog',   name: 'Kip Frog',   color: 'teal',   role: 'Lagoon · #00B7A3', img: 'assets/mascots/frog-teal.webp', bg: '#E0F7F3' },
]

for (let i = 0; i < ALL.length; i++) {
  const sp = ALL[i]
  const num = String(i + 1).padStart(2, '0')
  const dir = resolve(ROOT, sp.id)
  mkdirSync(dir, { recursive: true })

  const js = `// Z-Crayon #${num} · ${sp.name} (<${sp.id === 'crayon-picker' ? 'crayon-picker' : 'crayon-' + sp.id}>) — ShikaUI Vol. 03 (MIT, by codewithevilxd).
// Zero dependencies. Load <script src="${sp.id}.js"></script>.
${CORE.trim()}
(() => {
  const fx = window.CrayonFX;
  if (!fx) return;
${sp.code.trim()}
})();
`
  writeFileSync(resolve(dir, `${sp.id}.js`), js, 'utf8')

  const install = `npx shadcn@latest add ${SITE}r/z-crayon-${sp.id}.json`
  const soloHtml = `<!doctype html>
<html lang="en" data-crayon="yellow">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(sp.name)} · Z-Crayon · ShikaUI</title>
<link rel="icon" type="image/webp" href="../assets/mascots/fox-yellow.webp">
<style>
@font-face{font-family:"CrayonHand";src:url("../fonts/patrick-hand.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"CrayonMarker";src:url("../fonts/kalam-bold.woff2") format("woff2");font-weight:700;font-display:swap}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:28px 16px 60px;background:#fcf9f2 url("../assets/paper.webp") center/320px;color:#171d2b;font:400 18px/1.4 "CrayonHand","Comic Sans MS",cursive}
main{width:min(700px,100%);display:grid;gap:18px}
.nav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:12px;border-bottom:2px dashed rgba(23,29,43,.25)}
.nav a{padding:6px 14px;border:2px solid #171d2b;border-radius:999px;background:#fffef8;color:#171d2b;text-decoration:none;font:700 15px/1 "CrayonMarker",cursive;box-shadow:0 2px 0 rgba(23,29,43,.12)}
.nav a:hover{background:#ffda2b;transform:rotate(-2deg)}
.tag{font:700 13px/1 "CrayonMarker",cursive;color:#48506a}
h1{margin:0;font:700 clamp(28px,5vw,40px)/1.05 "CrayonMarker",cursive}
.sub{margin:4px 0 0;color:#48506a}
.stage{display:grid;place-items:center;min-height:220px;padding:34px 20px;border:.35rem solid transparent;border-image:url("../assets/frame.webp") 36 / 1rem stretch;border-radius:16px;background:#fffef8;box-shadow:0 3px 0 rgba(23,29,43,.09),0 10px 24px rgba(23,29,43,.07)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 14px;border:2px solid #171d2b;border-radius:12px;background:#fffef8}
.bar code{font:600 13px/1.3 ui-monospace,monospace;word-break:break-all}
.cp{border:2px solid #171d2b;border-radius:999px;background:#ffda2b;padding:5px 14px;font:700 14px/1 "CrayonMarker",cursive;cursor:pointer}
.embed .nav,.embed h1,.embed .sub,.embed .bar,.embed .pick{display:none}
</style>
<script>if(new URLSearchParams(location.search).get('embed')==='1')document.documentElement.classList.add('embed')</script>
</head>
<body>
<main>
  <nav class="nav"><a href="../">← Z-Crayon Studio</a><span class="tag">#${num} · ${esc(sp.cat.toUpperCase())}</span><a href="../../">Home</a></nav>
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

writeFileSync(
  resolve(ROOT, 'registry.json'),
  JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'z-crayon', homepage: `${SITE}z-crayon/`, author: 'codewithevilxd', items }, null, 2) + '\n',
  'utf8',
)
writeFileSync(
  resolve(ROOT, 'llms.txt'),
  `# Z-Crayon · Vol. 03 · ShikaUI\n\n> 100 original zero-dependency hand-drawn wax-crayon Web Components on cream sketchbook paper with 5 illustrated mascots, 9 live theme crayons, 48 inline vector icons, 16 doodle stickers & Web Audio SFX.\n\nStudio: ${SITE}z-crayon/\nInstall: npx shadcn@latest add ${SITE}r/z-crayon-<slug>.json\n\n## Components (100)\n\n${toc.join('\n')}\n`,
  'utf8',
)

const catCounts = {
  All: ALL.length,
  'Core Craft': ALL.filter((s) => s.cat === 'Core Craft').length,
  'Forms & Inputs': ALL.filter((s) => s.cat === 'Forms & Inputs').length,
  'Feedback & Overlays': ALL.filter((s) => s.cat === 'Feedback & Overlays').length,
  'Nav, Data & Widgets': ALL.filter((s) => s.cat === 'Nav, Data & Widgets').length,
}
const cats = Object.keys(catCounts)

const cardsHtml = ALL.map((sp, i) => {
  const num = String(i + 1).padStart(2, '0')
  const tag = sp.id === 'crayon-picker' ? 'crayon-picker' : `crayon-${sp.id}`
  const install = `npx shadcn@latest add ${SITE}r/z-crayon-${sp.id}.json`
  const prompt = `Add Z-Crayon "${sp.name}" (<${tag}>) from ShikaUI (${SITE}z-crayon/${sp.id}/). Run ${install} or load ${sp.id}.js as a classic script. ${sp.how}`
  return `<article class="card" id="c-${esc(sp.id)}" data-cat="${esc(sp.cat)}" data-search="${esc((sp.name + ' ' + sp.id + ' ' + sp.cat + ' ' + sp.how).toLowerCase())}">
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

const mascotCardsHtml = MASCOTS.map((m, i) => `
  <button type="button" class="m-card${i === 0 ? ' on' : ''}" data-mascot="${m.color}" data-name="${m.name}" data-role="${m.role}" style="--mbg:${m.bg};--mr:${[-7,-3,0,3,7][i]}deg" aria-pressed="${i === 0}">
    <img src="${m.img}" alt="${m.name}" width="180" height="180" decoding="async">
    <span class="m-tag">${m.name.split(' ')[0]}</span>
  </button>`).join('')

const indexHtml = `<!doctype html>
<html lang="en" data-crayon="yellow">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Z-Crayon Studio · Vol. 03 · 100 Sketchbook Web Components · ShikaUI</title>
<link rel="icon" type="image/webp" href="assets/mascots/fox-yellow.webp">
<meta name="description" content="100 original zero-dependency wax-crayon Web Components by codewithevilxd — 5 hand-drawn mascots, 9 live themes, body-level Shadow DOM modals, live event monitor & Web Audio SFX.">
<link rel="canonical" href="https://shikaui.vercel.app/z-crayon/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ShikaUI">
<meta property="og:title" content="Z-Crayon Studio · Vol. 03 · 100 Sketchbook Web Components · ShikaUI">
<meta property="og:description" content="100 original zero-dependency wax-crayon Web Components by codewithevilxd — 5 hand-drawn mascots, 9 live themes & Web Audio SFX.">
<meta property="og:url" content="https://shikaui.vercel.app/z-crayon/">
<meta property="og:image" content="https://shikaui.vercel.app/gallery/og-preview.jpg?v=5">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Z-Crayon Studio · Vol. 03 · ShikaUI">
<meta name="twitter:description" content="100 original zero-dependency wax-crayon Web Components by codewithevilxd.">
<meta name="twitter:image" content="https://shikaui.vercel.app/gallery/og-preview.jpg?v=5">
<meta name="theme-color" content="#0057FF">
<style>
@font-face{font-family:"CrayonHand";src:url("fonts/patrick-hand.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"CrayonMarker";src:url("fonts/kalam-bold.woff2") format("woff2");font-weight:700;font-display:swap}
@font-face{font-family:"ShikaGeistMono";src:url("../fonts/geist-mono.woff2") format("woff2");font-weight:100 900;font-display:swap}

:root{
  --ink:#171d2b;--muted:#4a5368;--paper:#fffaf0;--sheet:#fffef8;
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
  background:var(--paper) url("assets/paper.webp") center/320px;
  font:400 17px/1.42 "CrayonHand","Comic Sans MS",cursive;
  overflow-x:clip;-webkit-font-smoothing:antialiased;
}
a{color:inherit}

/* === 1. Studio Top Bar (distinct dashboard navigation) === */
.bar{
  position:sticky;top:0;z-index:200;
  background:color-mix(in srgb,var(--paper) 94%,transparent);
  backdrop-filter:blur(10px);
  border-bottom:2px solid var(--ink);
}
.bar-in{
  max-width:1320px;margin:0 auto;padding:9px 20px;
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
}
.brand{display:inline-flex;align-items:center;gap:9px;text-decoration:none}
.brand img{width:34px;height:34px;border-radius:10px;border:2px solid var(--ink);object-fit:cover;background:#fff4b8}
.brand b{font:700 21px/1 "CrayonMarker",cursive;letter-spacing:.01em}
.brand small{
  padding:3px 8px;border:1.6px solid var(--ink);border-radius:6px;
  background:var(--fill) url("assets/wax.webp") center/192px;
  font:700 11px/1 "ShikaGeistMono",monospace;
}
.bar-search{
  flex:1;min-width:180px;max-width:300px;display:flex;align-items:center;gap:6px;
  padding:5px 11px;border:2px solid var(--ink);border-radius:999px;background:var(--sheet);
}
.bar-search input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:400 15.5px/1.2 "CrayonHand",cursive;color:var(--ink)}
.bar-nav{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.nav-btn{
  appearance:none;padding:6px 12px;border:2px solid var(--ink);border-radius:999px;
  background:var(--sheet);color:var(--ink);text-decoration:none;cursor:pointer;
  font:700 13.5px/1 "CrayonMarker",cursive;box-shadow:0 2px 0 rgba(23,29,43,.10);
  transition:transform .13s,background .13s;
}
.nav-btn.pri{background:var(--fill) url("assets/wax.webp") center/140px}
.nav-btn:hover{transform:translateY(-1px)}

/* === 2. Editorial Split Hero + Interactive 5-Mascot Deck === */
.wrap{max-width:1320px;margin:0 auto;padding:28px 20px 84px}
.hero{
  display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);
  gap:28px;align-items:center;padding:26px 28px;margin-bottom:28px;
  border:.38rem solid transparent;border-image:url("assets/frame.webp") 36 / 1.05rem stretch;
  border-radius:20px;background:var(--sheet);box-shadow:0 4px 0 rgba(23,29,43,.09),0 14px 32px rgba(23,29,43,.07);
  position:relative;overflow:hidden;
}
.hero::before{
  content:"";position:absolute;inset:0;pointer-events:none;opacity:.45;
  background-image:linear-gradient(to right,rgba(23,29,43,.045) 1px,transparent 1px),linear-gradient(to bottom,rgba(23,29,43,.045) 1px,transparent 1px);
  background-size:22px 22px;
}
.hero-l,.hero-r{position:relative;z-index:1;min-width:0}
.eye{
  display:inline-flex;align-items:center;gap:6px;padding:4px 12px;
  border:2px solid var(--ink);border-radius:999px;
  background:var(--fill) url("assets/wax.webp") center/192px;
  font:700 11.5px/1 "ShikaGeistMono",monospace;letter-spacing:.04em;
}
.hero h1{
  margin:14px 0 10px;font:700 clamp(32px,4.4vw,52px)/1.02 "CrayonMarker",cursive;
  letter-spacing:-.02em;text-wrap:balance;
}
.hl{
  position:relative;display:inline-block;isolation:isolate;
}
.hl::before{
  content:"";position:absolute;inset:26% -.18em 4%;z-index:-1;
  background:var(--fill);-webkit-mask:url("assets/mark.webp") center/100% 100% no-repeat;mask:url("assets/mark.webp") center/100% 100% no-repeat;
  transform:rotate(-1.2deg);
}
.hero-lead{margin:0 0 18px;font-size:18.5px;line-height:1.45;color:var(--muted);max-width:54ch}
.hero-acts{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.cta{
  appearance:none;display:inline-flex;align-items:center;gap:7px;padding:10px 20px;
  border:.28rem solid transparent;border-image:url("assets/frame.webp") 36 / .85rem stretch;border-radius:999px;background:var(--fill) url("assets/wax.webp") center/192px;
  color:var(--ink);text-decoration:none;cursor:pointer;font:700 16px/1 "CrayonMarker",cursive;
  box-shadow:0 3px 0 rgba(23,29,43,.10),0 8px 18px rgba(23,29,43,.08);transition:transform .14s;
}
.cta.alt{background:var(--paper)}
.cta:hover{transform:translate(-1px,-1px)}
.cli{
  display:flex;align-items:center;gap:8px;max-width:540px;padding:7px 8px 7px 12px;
  border:2px solid var(--ink);border-radius:12px;background:var(--paper);
}
.cli code{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:600 12.5px/1.2 "ShikaGeistMono",monospace}
.cli button{
  border:1.8px solid var(--ink);border-radius:8px;background:var(--fill);padding:5px 11px;
  font:700 12.5px/1 "CrayonMarker",cursive;cursor:pointer;flex:none;
}
.stats{display:flex;flex-wrap:wrap;gap:12px 20px;margin-top:16px;padding-top:14px;border-top:2px dashed rgba(23,29,43,.2)}
.stat b{display:block;font:700 19px/1 "CrayonMarker",cursive}
.stat span{font-size:13px;color:var(--muted)}

/* Right Column: 5-Mascot Interactive Theme Deck */
.deck-box{
  display:grid;gap:12px;justify-items:center;padding:18px 14px 16px;
  border:2px solid var(--ink);border-radius:18px;
  background:var(--paper) url("assets/paper.webp") center/320px;
  box-shadow:0 3px 0 rgba(23,29,43,.08),0 8px 18px rgba(23,29,43,.06);
}
.deck-cap{display:flex;align-items:center;justify-content:space-between;width:100%;gap:8px;padding:0 4px;margin-bottom:10px}
.deck-cap b{font:700 16px/1 "CrayonMarker",cursive}
.deck-cap span{font:600 11.5px/1 "ShikaGeistMono",monospace;color:var(--accent)}
.m-fan{display:flex;justify-content:center;align-items:flex-end;gap:0;width:100%;padding:22px 4px 10px}
.m-card{
  appearance:none;padding:4px 4px 7px;border:.28rem solid transparent;border-image:url("assets/frame.webp") 36 / .85rem stretch;border-radius:14px;
  background:var(--mbg);width:clamp(74px,11vw,106px);margin-inline:-8px;cursor:pointer;
  box-shadow:2px 4px 0 var(--ink);transform:rotate(var(--mr)) translateY(0);
  transition:transform .22s cubic-bezier(.3,1.5,.4,1),z-index 0s;position:relative;z-index:1;
}
.m-card img{width:100%;aspect-ratio:1;object-fit:cover;display:block;border-radius:9px;border:1.5px solid var(--ink)}
.m-tag{display:block;margin-top:4px;font:700 11px/1 "CrayonMarker",cursive;color:var(--ink);text-align:center}
.m-card:hover{transform:rotate(0deg) translateY(-10px) scale(1.06);z-index:8}
.m-card.on{transform:rotate(0deg) translateY(-14px) scale(1.1);z-index:9;box-shadow:0 0 0 3px var(--ink),4px 6px 0 var(--paint)}
.deck-hint{font-size:13.5px;color:var(--muted);margin:0;text-align:center}

/* === 3. 2-Column Studio App Shell (Left Rail + Main Workbench) === */
.shell{display:grid;grid-template-columns:256px minmax(0,1fr);gap:24px;align-items:start}
.rail{position:sticky;top:76px;display:grid;gap:14px}
.panel{
  padding:14px;border:.28rem solid transparent;border-image:url("assets/frame.webp") 36 / .85rem stretch;border-radius:16px;
  background:var(--sheet);box-shadow:0 3px 0 rgba(23,29,43,.08),0 8px 18px rgba(23,29,43,.06);display:grid;gap:10px;
}
.panel-h{margin:0;font:700 15.5px/1 "CrayonMarker",cursive;display:flex;align-items:center;justify-content:space-between}
.cat-list{display:grid;gap:5px}
.cat-btn{
  appearance:none;width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;
  border:1.8px solid transparent;border-radius:10px;background:transparent;padding:7px 10px;
  cursor:pointer;text-align:left;font:700 14.5px/1.1 "CrayonMarker",cursive;color:var(--ink);
  transition:background .12s,border-color .12s;
}
.cat-btn:hover{background:var(--paper);border-color:rgba(23,29,43,.22)}
.cat-btn.on{background:var(--fill) url("assets/wax.webp") center/150px;border-color:var(--ink)}
.cat-btn small{font:700 11.5px/1 "ShikaGeistMono",monospace;color:var(--ink);opacity:.78}
.ev-log{
  max-height:170px;overflow:auto;display:grid;gap:5px;padding:8px;
  border:1.6px dashed rgba(23,29,43,.28);border-radius:10px;background:var(--paper);
  font:500 11.5px/1.35 "ShikaGeistMono",monospace;
}
.ev-item{padding:4px 6px;border-radius:6px;background:var(--sheet);border:1px solid rgba(23,29,43,.16);word-break:break-word}
.ev-item b{color:var(--accent)}
.clr-btn{border:0;background:transparent;cursor:pointer;font:700 12px/1 "ShikaGeistMono",monospace;color:var(--accent);text-decoration:underline;padding:0}

/* Spotlight 2x2 Bento */
.sec-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0 0 12px;flex-wrap:wrap}
.sec-h h2{margin:0;font:700 25px/1.1 "CrayonMarker",cursive}
.sec-h span{font:600 13px/1 "ShikaGeistMono",monospace;color:var(--accent)}
.spot{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-bottom:28px}
.spot-card{
  padding:16px;border:.28rem solid transparent;border-image:url("assets/frame.webp") 36 / .85rem stretch;border-radius:16px;background:var(--sheet);
  box-shadow:0 3px 0 rgba(23,29,43,.08),0 8px 18px rgba(23,29,43,.06);display:grid;gap:10px;min-width:0;
}
.spot-stage{
  min-height:164px;padding:16px;border-radius:12px;background:var(--paper) url("assets/paper.webp") center/320px;
  border:1.6px dashed rgba(23,29,43,.22);display:flex;align-items:center;justify-content:center;
}

/* 100 Component Grid — NO transform on :hover so fixed/absolute overlays never trap */
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.card{
  display:flex;flex-direction:column;gap:10px;padding:16px;min-width:0;
  border:.28rem solid transparent;border-image:url("assets/frame.webp") 36 / .85rem stretch;border-radius:15px;background:var(--sheet);
  box-shadow:0 3px 0 rgba(23,29,43,.08),0 8px 18px rgba(23,29,43,.06);transition:box-shadow .14s;
}
.card:hover{box-shadow:5px 7px 0 var(--ink)}
.card[hidden]{display:none}
.card-hd{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.num{font:700 12.5px/1 "ShikaGeistMono",monospace;color:var(--accent)}
.card-hd h3{margin:0;font:700 20px/1.12 "CrayonMarker",cursive;flex:1;min-width:120px}
.cat-pill{
  padding:3px 8px;border:1.6px solid var(--ink);border-radius:999px;
  background:color-mix(in srgb,var(--fill) 36%,var(--sheet));font:700 11px/1 "CrayonMarker",cursive;white-space:nowrap;
}
.how{margin:0;font-size:15.5px;line-height:1.35;color:var(--muted)}
.tag-row code{
  display:inline-block;padding:2px 7px;border-radius:6px;background:var(--paper);
  border:1.4px dashed rgba(23,29,43,.32);font:600 12px/1.3 "ShikaGeistMono",monospace;
}
.stage{
  flex:1;min-height:112px;padding:16px 12px;border-radius:10px;
  background:var(--paper) url("assets/paper.webp") center/320px;
  border:1.5px dashed rgba(23,29,43,.22);
  display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px;
}
.acts{display:flex;gap:7px;flex-wrap:wrap;margin-top:auto}
.pill{
  appearance:none;border:1.8px solid var(--ink);border-radius:999px;padding:5px 12px;
  background:var(--sheet);color:var(--ink);text-decoration:none;cursor:pointer;
  font:700 12.5px/1 "CrayonMarker",cursive;transition:background .12s;
}
.pill.pri{background:var(--fill) url("assets/wax.webp") center/150px}
.pill:hover{background:color-mix(in srgb,var(--fill) 55%,var(--sheet))}

.foot{
  margin-top:46px;padding-top:18px;border-top:2px dashed rgba(23,29,43,.24);
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
  font-size:15px;color:var(--muted);
}
.foot a{color:var(--accent);text-decoration:underline}
.toast{
  position:fixed;left:50%;bottom:22px;transform:translateX(-50%) translateY(calc(100% + 48px));opacity:0;
  padding:9px 18px;border:2px solid var(--ink);border-radius:999px;
  background:var(--fill) url("assets/wax.webp") center/192px;box-shadow:0 3px 0 rgba(23,29,43,.10),0 8px 18px rgba(23,29,43,.08);
  font:700 15px/1 "CrayonMarker",cursive;transition:transform .2s,opacity .2s;z-index:999;pointer-events:none;
}
.toast.on{transform:translateX(-50%) translateY(0);opacity:1}

@media(max-width:1024px){
  .hero{grid-template-columns:1fr}
  .shell{grid-template-columns:1fr}
  .rail{position:static;grid-template-columns:1fr}
  .cat-list{grid-template-columns:repeat(auto-fit,minmax(145px,1fr))}
}
.card,.spot-card,#catalog,#spotlight{scroll-margin-top:86px}
@media(max-width:720px){
  .spot,.grid{grid-template-columns:1fr}
  .m-card{width:64px;margin-inline:-7px}
  .bar-in{justify-content:center}
  .bar-search{max-width:none;order:3;flex-basis:100%}
  .eye{font-size:10.5px;padding:4px 10px;white-space:nowrap}
}
</style>
</head>
<body>
<header class="bar">
  <div class="bar-in">
    <a class="brand" href="../" aria-label="ShikaUI Home">
      <img src="assets/mascots/fox-yellow.webp" alt="Z-Crayon Fox" width="34" height="34">
      <b>Z-CRAYON</b>
      <small>VOL. 03</small>
    </a>
    <label class="bar-search" aria-label="Search 100 Z-Crayon components">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2l4.8 4.8"/></svg>
      <input id="q" type="search" placeholder="Search 100 crayon controls...">
    </label>
    <nav class="bar-nav" aria-label="Studio navigation">
      <a class="nav-btn pri" href="#catalog">100 Controls</a>
      <a class="nav-btn" href="../">Home</a>
      <a class="nav-btn" href="../z-capsule/">Z-Capsule</a>
      <a class="nav-btn" href="../z-sakuga/">Z-Sakuga</a>
      <button class="nav-btn" type="button" id="sfx-btn">SFX: On</button>
    </nav>
  </div>
</header>

<main class="wrap">
  <section class="hero" aria-label="Z-Crayon Studio overview">
    <div class="hero-l">
      <span class="eye">VOL. 03 &middot; ORIGINAL &middot; ZERO DEPS</span>
      <h1>Sketch UI with <span class="hl">real wax</span> &amp; paper.</h1>
      <p class="hero-lead">One hundred standalone Shadow DOM Web Components crafted from scratch with procedural SVG paper grain, 5 illustrated crayon mascots, 48 vector icons, 16 doodle stickers &amp; body-level portals.</p>
      <div class="hero-acts">
        <a class="cta" href="#catalog">Browse 100 Controls &darr;</a>
        <a class="cta alt" href="#spotlight">Try Live Studio</a>
      </div>
      <div class="cli">
        <code>npx shadcn@latest add https://shikaui.vercel.app/r/z-crayon-button.json</code>
        <button type="button" data-copy="npx shadcn@latest add https://shikaui.vercel.app/r/z-crayon-button.json">Copy</button>
      </div>
      <div class="stats">
        <div class="stat"><b>100</b><span>Web Components</span></div>
        <div class="stat"><b>5 Mascots</b><span>Hand-Drawn Art</span></div>
        <div class="stat"><b>9 Crayons</b><span>Live Global Themes</span></div>
        <div class="stat"><b>0 Deps</b><span>Pure ES + MIT</span></div>
      </div>
    </div>

    <div class="hero-r">
      <div class="deck-box">
        <div class="deck-cap">
          <b id="mascot-name">Milo Fox</b>
          <span id="mascot-role">Sunburst &middot; #FFCB12</span>
        </div>
        <div class="m-fan" role="group" aria-label="Pick a mascot crayon theme">
          ${mascotCardsHtml}
        </div>
        <p class="deck-hint">Click any crayon mascot to re-theme all 100 controls live!</p>
      </div>
    </div>
  </section>

  <div class="shell">
    <aside class="rail" aria-label="Category filter, palette, and live event monitor">
      <div class="panel">
        <h3 class="panel-h"><span>Categories</span><small id="cnt">100 / 100</small></h3>
        <div class="cat-list" role="tablist">
          ${cats.map((c, i) => `<button class="cat-btn${i === 0 ? ' on' : ''}" type="button" data-cat="${esc(c)}"><span>${esc(c)}</span><small>${catCounts[c]}</small></button>`).join('\n          ')}
        </div>
      </div>

      <div class="panel">
        <h3 class="panel-h"><span>9-Crayon Box</span></h3>
        <crayon-picker></crayon-picker>
      </div>

      <div class="panel">
        <h3 class="panel-h"><span>Live Events</span><button class="clr-btn" type="button" id="ev-clr">Clear</button></h3>
        <div class="ev-log" id="ev-log" aria-live="polite">
          <div class="ev-item">Click any control to watch live events here.</div>
        </div>
      </div>
    </aside>

    <div>
      <section id="spotlight" aria-label="Spotlight live studio">
        <div class="sec-h"><h2>Featured Studio Shelf</h2><span>4 interactive highlights</span></div>
        <div class="spot">
          <div class="spot-card"><strong style="font-family:'CrayonMarker',cursive">Sketchbook Audio Player</strong><div class="spot-stage"><crayon-audio-player></crayon-audio-player></div></div>
          <div class="spot-card"><strong style="font-family:'CrayonMarker',cursive">Avatar Sketch Studio</strong><div class="spot-stage"><crayon-avatar-builder></crayon-avatar-builder></div></div>
          <div class="spot-card"><strong style="font-family:'CrayonMarker',cursive">Mini Sketch Kanban</strong><div class="spot-stage"><crayon-kanban></crayon-kanban></div></div>
          <div class="spot-card"><strong style="font-family:'CrayonMarker',cursive">Airmail Postcard</strong><div class="spot-stage"><crayon-sticker-postcard></crayon-sticker-postcard></div></div>
        </div>
      </section>

      <section id="catalog" aria-label="Complete 100 component catalog">
        <div class="sec-h"><h2>All 100 Components</h2><span id="cnt-top">Showing 100</span></div>
        <div class="grid" id="grid">
          ${cardsHtml}
        </div>
      </section>
    </div>
  </div>

  <footer class="foot">
    <span>&copy; 2026 ShikaUI &middot; Z-Crayon Studio Vol. 03 (100 Original Controls) &middot; Built by codewithevilxd &middot; MIT</span>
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

  // Mascot Deck -> global crayon theme switcher
  const mCards = [...document.querySelectorAll('.m-card')];
  const mName = document.getElementById('mascot-name');
  const mRole = document.getElementById('mascot-role');
  const syncMascot = (col) => {
    mCards.forEach((b) => {
      const on = b.dataset.mascot === col;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
      if (on && mName && mRole) { mName.textContent = b.dataset.name; mRole.textContent = b.dataset.role; }
    });
  };
  mCards.forEach((b) => b.addEventListener('click', () => {
    window.CrayonFX?.setColor(b.dataset.mascot);
    window.CrayonFX?.sfx('pop');
    syncMascot(b.dataset.mascot);
  }));
  window.addEventListener('crayonchange', (e) => syncMascot(e.detail?.color));

  // Sound toggle
  const sfxBtn = document.getElementById('sfx-btn');
  sfxBtn.addEventListener('click', () => {
    const next = !window.CrayonFX?.isMuted();
    window.CrayonFX?.setMuted(next);
    sfxBtn.textContent = next ? 'SFX: Off' : 'SFX: On';
  });

  // Live Event Log monitor (proof every single component fires real events)
  const evLog = document.getElementById('ev-log');
  document.getElementById('ev-clr').addEventListener('click', () => {
    evLog.innerHTML = '<div class="ev-item">Cleared — click any control!</div>';
  });
  let evCount = 0;
  window.addEventListener('crayon-event', (e) => {
    const d = e.detail || {};
    if (evCount === 0) evLog.innerHTML = '';
    evCount++;
    const div = document.createElement('div');
    div.className = 'ev-item';
    const payload = d.data && Object.keys(d.data).length ? ' ' + JSON.stringify(d.data).slice(0, 48) : '';
    div.innerHTML = '<b>' + d.tag + '</b> · ' + d.event + payload;
    evLog.prepend(div);
    while (evLog.children.length > 10) evLog.lastElementChild.remove();
  });

  // Search & category filters
  const cards = [...document.querySelectorAll('.card')];
  const tabs = [...document.querySelectorAll('.cat-btn')];
  const q = document.getElementById('q');
  const cnt = document.getElementById('cnt');
  const cntTop = document.getElementById('cnt-top');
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
    cntTop.textContent = 'Showing ' + shown;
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
console.log(`Built Z-Crayon Studio Vol. 03: ${ALL.length} components, 5 mascots, solo demos, registry.json & index.html`)
