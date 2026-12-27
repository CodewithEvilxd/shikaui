// Builds ShikaUI Vol. 04: Z-IMPACT VAULT (74 100% original Manga Physics & Web Audio Web Components by codewithevilxd).
// Zero third-party code, zero external MP3s, zero external art assets.
// Outputs:
//   packages/z-impact/core.js       — Shared CanvasStage/ElasticBand/Spring/Halftone + 22-SFX Web Audio Synth (~14 KB)
//   packages/z-impact/all.js        — All 74 controls registered against window.ZImpactKit
//   packages/z-impact/<id>/<id>.js  — 74 standalone zero-dep classic scripts
//   packages/z-impact/<id>/index.html
//   packages/z-impact/registry.json
//   packages/z-impact/llms.txt
//   packages/z-impact/index.html    — Z-IMPACT VAULT matching Z-SAKUGA VAULT architecture & aesthetics
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ENGINE_SOURCE } from './engine.mjs'
import { CORE_CONTROLS } from './controls-core.mjs'
import { CONTROLS_A } from './controls-a.mjs'
import { CONTROLS_B } from './controls-b.mjs'

const ROOT = resolve('packages/z-impact')
const SITE = 'https://shikaui.vercel.app/'
mkdirSync(ROOT, { recursive: true })

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const ascii = (s) => s.replace(/[\u0080-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))

const ALL = [
  ...CORE_CONTROLS.map((c) => ({ ...c, group: 'core', badge: 'Core' })),
  ...CONTROLS_A.map((c) => ({ ...c, group: 'actions', badge: 'Action' })),
  ...CONTROLS_B.map((c) => ({ ...c, group: 'widgets', badge: 'Widget' })),
]

if (ALL.length !== 74) throw new Error(`Expected 74 Z-Impact controls, got ${ALL.length}`)

// 1. Write shared `packages/z-impact/core.js` (~14 KB, 100% original!)
const KIT_KEYS = [
  'INK', 'PAPER', 'CREAM', 'SOFT', 'RULE', 'LINE', 'TAU', 'FONT', 'MONO',
  'clamp', 'lerp', 'easeOut', 'easeIn', 'rnd', 'esc', 'reduced', 'LV',
  'ZImpact', 'ensureAudio', 'sfx', 'hum', 'Spring', 'Rope', 'ElasticBand',
  'slab', 'box', 'comicBox', 'edge', 'comicEdge', 'dots', 'halftone',
  'lens', 'spikes', 'letters', 'row', 'put', 'hush', 'drawMangaWord',
  'GLYPH', 'PIECE', 'DASH_POLYS', 'wake', 'CanvasStage', 'define',
]
const CORE_JS = `/* ShikaUI Vol. 04 · Z-IMPACT Core Engine (100% original by codewithevilxd, MIT). */\n(() => {\n'use strict';\nif (window.ZImpactKit) return;\n${ENGINE_SOURCE}\nwindow.ZImpactKit = { ${KIT_KEYS.join(', ')} };\n})();\n`
writeFileSync(resolve(ROOT, 'core.js'), ascii(CORE_JS), 'utf8')

const allChunks = []
const regItems = []
const toc = []

for (let i = 0; i < ALL.length; i++) {
  const e = ALL[i]
  const num = String(i + 1).padStart(2, '0')
  const dir = resolve(ROOT, e.id)
  mkdirSync(dir, { recursive: true })

  allChunks.push(`/* === ${e.id} === */\n(() => {\nconst { ${KIT_KEYS.join(', ')} } = window.ZImpactKit;\n${e.code}\n})();`)

  const soloJs = `/* Z-Impact #${num} · ${e.name} (<${e.tag}>) — ShikaUI Vol. 04.\n   100% original zero-dependency custom element by codewithevilxd (MIT). */\n(() => {\n'use strict';\n${ENGINE_SOURCE}\n${e.code}\n})();\n`
  writeFileSync(resolve(dir, `${e.id}.js`), ascii(soloJs), 'utf8')

  const install = `npx shadcn@latest add ${SITE}r/z-impact-${e.id}.json`
  const soloHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(e.name)} · Z-Impact Vault · ShikaUI</title>
<link rel="icon" type="image/webp" href="../assets/mascots/cat-impact.webp">
<style>
@font-face{font-family:ShikaGabarito;src:url('../../fonts/gabarito.woff2');font-weight:400 900;font-display:swap}
@font-face{font-family:ShikaGeist;src:url('../../fonts/geist.woff2');font-weight:100 900;font-display:swap}
@font-face{font-family:ShikaGeistMono;src:url('../../fonts/geist-mono.woff2');font-weight:100 900;font-display:swap}
:root{--page:#fbfaf7;--ink:#17150f;--mute:#645f54;--flat:#FFD900;--line:rgba(23,21,15,.14)}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:28px 18px 80px;background:var(--page);background-image:radial-gradient(rgba(23,21,15,.08) 1px,transparent 1px);background-size:22px 22px;color:var(--ink);font:400 15.5px/1.5 ShikaGeist,system-ui,sans-serif;overflow-x:clip}
.para-in{display:inline-flex;align-items:center;gap:6px;transform:skewX(12deg)}
main{width:min(760px,100%);display:grid;gap:20px;text-align:center}
.nav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:14px;border-bottom:1.5px solid var(--line)}
.nav a{padding:7px 14px;border:1.5px solid var(--line);background:#fff;color:var(--ink);text-decoration:none;font:700 12.5px/1 ShikaGabarito,sans-serif;transform:skewX(-12deg)}
h1{margin:0;font:900 clamp(30px,5vw,46px)/1.02 ShikaGabarito,sans-serif;letter-spacing:-.03em;text-transform:uppercase}
.sub{margin:4px 0 0;color:var(--mute)}
.wd{font:700 15px ShikaGabarito,sans-serif}.wd span{color:var(--mute);font-weight:500}
.stage{min-height:260px;padding:64px 20px;border:1.5px solid var(--line);border-radius:18px;background:#fffdf7;background-image:radial-gradient(rgba(23,21,15,.08) 1px,transparent 1px);background-size:16px 16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;overflow:visible}
.bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 16px;border:1.5px solid var(--line);border-radius:14px;background:#fff}
.bar code{font:600 12.5px/1.3 ShikaGeistMono,monospace;word-break:break-all;text-align:left}
.cp{border:1.5px solid var(--ink);background:var(--flat);padding:7px 14px;font:800 12.5px/1 ShikaGabarito,sans-serif;cursor:pointer;transform:skewX(-12deg)}
.embed .nav,.embed .hdr,.embed .bar{display:none}
</style>
<script>if(new URLSearchParams(location.search).get('embed')==='1')document.documentElement.classList.add('embed')</script>
</head>
<body>
<main>
  <nav class="nav"><a href="../"><span class="para-in">&larr; Z-Impact Vault</span></a><span style="font:700 12px ShikaGeistMono,monospace;color:var(--mute)">#${num} &middot; ${esc(e.cat.toUpperCase())}</span><a href="../../"><span class="para-in">Home</span></a></nav>
  <div class="hdr"><h1>${esc(e.name)}</h1><div class="wd">${esc(e.word)} <span>${esc(e.says)}</span></div><p class="sub">${esc(e.sub)}</p></div>
  <div class="stage">${e.demoHtml}</div>
  <div class="bar"><code>${esc(install)}</code><button class="cp" type="button" id="cp"><span class="para-in">Copy Install</span></button></div>
</main>
<script src="${e.id}.js"></script>
<script>document.getElementById('cp').onclick=async function(){try{await navigator.clipboard.writeText(${JSON.stringify(install)});this.innerHTML='<span class="para-in">Copied!</span>';setTimeout(()=>this.innerHTML='<span class="para-in">Copy Install</span>',1400)}catch{}};</script>
</body>
</html>
`
  writeFileSync(resolve(dir, 'index.html'), soloHtml, 'utf8')

  regItems.push({
    name: `z-impact-${e.id}`,
    type: 'registry:component',
    title: e.name,
    description: e.sub,
    author: 'codewithevilxd <https://github.com/codewithevilxd>',
    files: [{ path: `z-impact/${e.id}/${e.id}.js`, type: 'registry:component' }],
  })
  toc.push(`- [${e.name}](${SITE}z-impact/${e.id}/) — ${e.sub}`)
}

writeFileSync(resolve(ROOT, 'all.js'), ascii(`/* All 74 original ShikaUI Z-Impact controls (requires core.js loaded first). */\n` + allChunks.join('\n\n') + '\n'), 'utf8')
writeFileSync(
  resolve(ROOT, 'registry.json'),
  JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'z-impact', homepage: `${SITE}z-impact/`, items: regItems }, null, 2) + '\n',
  'utf8',
)
writeFileSync(
  resolve(ROOT, 'llms.txt'),
  `# Z-Impact Vault · Vol. 04 · ShikaUI\n\n> 74 original zero-dependency manga-physics Web Components by codewithevilxd featuring ElasticBand denting, Spring overshoot, halftone shading, painted Katakana impact bursts & 22 procedural Web Audio SFX.\n\nVault: ${SITE}z-impact/\nInstall: npx shadcn@latest add ${SITE}r/z-impact-<slug>.json\n\n## Components (74)\n\n${toc.join('\n')}\n`,
  'utf8',
)

const SFX_LIST = [
  ['don', 'ドン!', 'Heavy Slam'],
  ['boom', 'ドドーン!', 'Explosion'],
  ['pop', 'ポン!', 'Quick Pop'],
  ['snap', 'パチッ', 'Crisp Snap'],
  ['click', 'カチッ', 'Switch Click'],
  ['tick', 'チク', 'UI Tick'],
  ['whoosh', 'ビュン!', 'Fast Whip'],
  ['swish', 'サッ', 'Clean Swipe'],
  ['paka', 'パカッ', 'Lid Open'],
  ['spark', 'キラッ!', 'Glint Chime'],
  ['unlock', 'ジャーン!', 'Reveal'],
  ['bell', 'リン!', 'Bell Ping'],
  ['gong', 'ゴーン', 'Deep Gong'],
  ['clang', 'ガキン', 'Metal Hit'],
  ['buzz', 'ブブー', 'Error Buzz'],
  ['flip', 'クルッ', 'Coin Flip'],
  ['drop', 'ポトッ', 'Light Drop'],
  ['knock', 'トントン', 'Double Knock'],
  ['boing', 'ビヨーン', 'Spring Boing'],
  ['charge', 'ゴゴゴ', 'Rumble Charge'],
]

function renderCard(e, idx) {
  const num = String(idx + 1).padStart(2, '0')
  const install = `npx shadcn@latest add ${SITE}r/z-impact-${e.id}.json`
  const prompt = `Add Z-Impact "${e.name}" (<${e.tag}>) from ShikaUI (${SITE}z-impact/${e.id}/). Run ${install} or load ${e.id}.js as a classic script. ${e.sub}`
  const cls = [
    'card',
    ['chat', 'inbox', 'keypad', 'voice'].includes(e.id) ? 'tall' : '',
    ['dropdown', 'split-btn', 'popover'].includes(e.id) ? 'top' : '',
  ].filter(Boolean).join(' ')
  const badgeCls = e.group === 'core' ? 'new' : 'new v1'
  return `<article class="${cls}" id="c-${esc(e.id)}" data-sec="${e.group}" data-tag="${esc(e.tag)}">
  <div class="card-head">
    <h3><span class="num">${num}</span> ${esc(e.name)} <span class="${badgeCls}"><span class="para-in">${esc(e.badge)}</span></span><span class="tag">&lt;${esc(e.tag)}&gt; &middot; ${esc(e.word)}</span></h3>
    <p class="how">${esc(e.sub)}</p>
  </div>
  <div class="stage">${e.demoHtml}</div>
  <div class="said" aria-live="polite"></div>
  <div class="acts">
    <a class="pill pri" href="${e.id}/"><span class="para-in">Docs &amp; Demo</span></a>
    <button class="pill" type="button" data-copy="${esc(install)}"><span class="para-in">Copy Install</span></button>
    <button class="pill" type="button" data-copy="${esc(prompt)}"><span class="para-in">Copy Prompt</span></button>
  </div>
</article>`
}

const coreHtml = CORE_CONTROLS.map((c, i) => renderCard({ ...c, group: 'core', badge: 'Core 24' }, i)).join('\n')
const actHtml = CONTROLS_A.map((c, i) => renderCard({ ...c, group: 'actions', badge: 'Action' }, i + 24)).join('\n')
const widHtml = CONTROLS_B.map((c, i) => renderCard({ ...c, group: 'widgets', badge: 'Widget' }, i + 49)).join('\n')
const sfxHtml = SFX_LIST.map(([id, jp, lbl]) => `<button class="sfx-chip" type="button" data-sfx="${id}"><b>${jp}</b><span>${lbl}</span></button>`).join('\n')

const indexHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Z-Impact Vault · Vol. 04 · ShikaUI</title>
<link rel="icon" type="image/webp" href="../gallery/nano/nb-shikaui-logo.webp">
<meta name="description" content="Seventy-four original manga-physics Web Components crafted by codewithevilxd — zero dependencies, elastic rail denting, spring overshoot, halftone dots & 20 procedural Web Audio SFX.">
<link rel="canonical" href="https://shikaui.vercel.app/z-impact/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ShikaUI">
<meta property="og:title" content="Z-Impact Vault · Vol. 04 · 74 Manga SFX Components · ShikaUI">
<meta property="og:description" content="74 original zero-dependency manga-physics Web Components with elastic rail denting, halftone dots & 20 procedural Web Audio SFX.">
<meta property="og:url" content="https://shikaui.vercel.app/z-impact/">
<meta property="og:image" content="https://shikaui.vercel.app/gallery/og-preview.jpg?v=5">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Z-Impact Vault · Vol. 04 · ShikaUI">
<meta name="twitter:description" content="74 original zero-dependency manga-physics Web Components with procedural Web Audio SFX.">
<meta name="twitter:image" content="https://shikaui.vercel.app/gallery/og-preview.jpg?v=5">
<meta name="theme-color" content="#FFD000">
<style>
@font-face{font-family:Display;src:url('../fonts/anton.woff2');font-display:swap}
@font-face{font-family:ShikaGabarito;src:url('../fonts/gabarito.woff2');font-weight:400 900;font-display:swap}
@font-face{font-family:ShikaGeist;src:url('../fonts/geist.woff2');font-weight:100 900;font-display:swap}
@font-face{font-family:ShikaGeistMono;src:url('../fonts/geist-mono.woff2');font-weight:100 900;font-display:swap}

:root{
  --page:#fbfaf7;
  --surface:#ffffff;
  --stage-bg:#fffdf7;
  --text:#17150f;
  --mute:#645f54;
  --line:rgba(23,21,15,.13);
  --chip:#f2ede2;
  --gold:#FFD900;
  --crimson:#ff4b2b;
  --shadow:0 12px 30px rgba(23,21,15,.06);
}
html[data-theme="dark"]{
  --page:#0d0c12;
  --surface:#16141e;
  --stage-bg:#fffdf7;
  --text:#f8f5ec;
  --mute:#a99f89;
  --line:rgba(255,255,255,.14);
  --chip:#221f2d;
  --shadow:0 14px 34px rgba(0,0,0,.45);
}

*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;overflow-x:clip;background:var(--page);scroll-behavior:smooth}
body{
  margin:0;color:var(--text);background:var(--page);
  background-image:radial-gradient(color-mix(in srgb,var(--text) 8%,transparent) 1px,transparent 1px);
  background-size:24px 24px;
  font:400 15px/1.58 ShikaGeist,system-ui,-apple-system,sans-serif;
  font-feature-settings:"cv02","cv03","cv04","cv11";
  -webkit-font-smoothing:antialiased;overflow-x:clip;transition:background .2s,color .2s;
}
a{color:inherit}
button{font:inherit;color:inherit}
.para-in{display:inline-flex;align-items:center;gap:6px;transform:skewX(12deg)}

.nav{
  position:sticky;top:0;z-index:400;
  backdrop-filter:blur(12px);
  background:color-mix(in srgb,var(--page) 86%,transparent);
  border-bottom:1.5px solid var(--line);
}
.nav-in{
  max-width:1180px;margin:0 auto;padding:10px 18px;
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
}
.brand{display:inline-flex;align-items:center;gap:12px;text-decoration:none;font-weight:800;font-size:16px}
.brand-lockup-img{display:block;height:48px;width:auto;object-fit:contain;filter:drop-shadow(0 2px 5px rgba(23,21,15,.14))}
html[data-theme="dark"] .brand-lockup-img{filter:drop-shadow(0 3px 10px rgba(0,0,0,.52))}
.brand small{padding:4px 10px;background:#17150f;color:var(--gold);transform:skewX(-12deg);font:700 11.5px/1 ShikaGabarito,sans-serif;letter-spacing:.05em}
.nav-links{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.nav-pill,.btn-para{
  display:inline-flex;align-items:center;justify-content:center;
  padding:8px 14px;border:1.5px solid var(--line);background:var(--surface);
  color:var(--text);text-decoration:none;cursor:pointer;
  font:700 12.5px/1 ShikaGabarito,sans-serif;transform:skewX(-12deg);
  transition:transform .14s,border-color .14s,background .14s;
}
.nav-pill:hover,.btn-para:hover{border-color:var(--gold);transform:skewX(-12deg) translateY(-1px)}
.nav-pill.pri{background:#17150f;color:#fffdf7;border-color:#17150f}
html[data-theme="dark"] .nav-pill.pri{background:var(--gold);color:#17150f;border-color:var(--gold)}

.wrap{max-width:1180px;margin:0 auto;padding:28px 18px 88px}

.hero{
  position:relative;overflow:hidden;
  padding:28px 26px 24px;border:2px solid var(--text);border-radius:20px;
  background:var(--surface);box-shadow:6px 8px 0 color-mix(in srgb,var(--gold) 55%,transparent);
}
.hero-top{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:18px}
.eyebrow{
  display:inline-flex;align-items:center;padding:5px 12px;
  background:#17150f;color:var(--gold);transform:skewX(-12deg);
  font:700 11.5px/1 ShikaGabarito,sans-serif;letter-spacing:.055em;text-transform:uppercase;
}
h1{
  margin:12px 0 8px;font:900 clamp(32px,5vw,52px)/.98 ShikaGabarito,Display,sans-serif;
  letter-spacing:-.03em;text-transform:uppercase;
}
h1 em{font-style:italic;color:var(--crimson)}
.lede{max-width:68ch;margin:0;color:var(--mute);font:400 15.5px/1.6 ShikaGeist,sans-serif}
.hero-art{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.hero-art img{
  width:64px;height:64px;object-fit:cover;border-radius:14px;border:2px solid var(--text);background:#fff;
  box-shadow:3px 3px 0 var(--gold);transition:transform .2s cubic-bezier(.3,1.6,.5,1);
}
.hero-art img:hover{transform:translateY(-4px) scale(1.06)}

.scouter-hud{
  margin-top:20px;padding:14px 16px;border:1.5px solid var(--line);border-radius:14px;
  background:color-mix(in srgb,var(--chip) 70%,var(--surface));
  display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 18px;
}
.hud-group{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.hud-lbl{font:700 11.5px/1 ShikaGeist,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--mute);margin-right:4px}
.aura-btn{
  padding:7px 13px;border:1.5px solid var(--line);background:var(--surface);
  color:var(--text);cursor:pointer;font:700 12px/1 ShikaGabarito,sans-serif;
  transform:skewX(-12deg);transition:all .14s;
}
.aura-btn[aria-pressed="true"]{
  border-color:var(--text);background:var(--text);color:var(--page);
  box-shadow:3px 3px 0 var(--gold);
}
.aura-btn:hover{border-color:var(--text)}

.filters{display:flex;flex-wrap:wrap;gap:9px;margin:20px 0 0}
.pill{
  display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 15px;
  border:1.5px solid var(--line);background:var(--surface);color:var(--text);
  font:700 13px/1 ShikaGabarito,sans-serif;text-decoration:none;cursor:pointer;
  transform:skewX(-12deg);transition:border-color .12s,background .12s,color .12s,transform .12s;
}
.pill:hover{border-color:var(--text);transform:skewX(-12deg) translateY(-1px)}
.pill.active{border-color:var(--text);background:var(--text);color:var(--page)}
.pill.pri{background:var(--gold);color:#17150f;border-color:#17150f}

.sec-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:10px;margin:40px 0 0;padding-bottom:10px;border-bottom:1.5px solid var(--line)}
.sec-head h2{margin:0;font:900 22px/1.1 ShikaGabarito,sans-serif;letter-spacing:-.02em;text-transform:uppercase}
.sec-head span{font:500 13.5px/1.3 ShikaGeist,sans-serif;color:var(--mute)}

.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(345px,1fr));gap:20px;margin-top:18px}
.card{
  position:relative;display:flex;flex-direction:column;min-width:0;
  border:1.5px solid var(--line);border-radius:18px;background:var(--surface);
  box-shadow:var(--shadow);overflow:visible;z-index:1;
  transition:border-color .14s,box-shadow .14s,transform .14s;
}
.card:hover,.card:focus-within{border-color:var(--text);box-shadow:4px 4px 0 var(--gold);transform:translateY(-2px);z-index:45}
.card[hidden],.sec-head[hidden],.grid[hidden],.sfx-bar[hidden]{display:none}
.card-head{padding:15px 16px 0}
.card h3{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;margin:0;font:800 16px/1.2 ShikaGabarito,sans-serif;letter-spacing:-.01em}
.card h3 .num{font:700 12px/1 ShikaGeistMono,monospace;font-variant-numeric:tabular-nums;color:var(--mute)}
.card h3 .tag{color:var(--mute);font:500 12px/1.2 ShikaGeistMono,monospace;flex-basis:100%;margin-top:2px}
.card h3 .new{
  padding:3px 9px;background:#17150f;color:var(--gold);
  transform:skewX(-12deg);font:700 11px/1 ShikaGabarito,sans-serif;letter-spacing:.04em;text-transform:uppercase;
}
.card h3 .new.v1{background:var(--chip);color:var(--text);border:1px solid var(--line)}
.card .how{margin:6px 0 0;color:var(--mute);font:400 13.5px/1.48 ShikaGeist,sans-serif}

.stage{
  flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;
  min-height:224px;margin:14px 12px 0;padding:38px 14px 30px;border-radius:13px;
  background:var(--stage-bg);
  background-image:radial-gradient(rgba(23,21,15,.075) 1px,transparent 1px);
  background-size:16px 16px;
  border:1.5px solid rgba(23,21,15,.1);
  color:#17150f;overflow:visible;position:relative;
}
.card.tall .stage{min-height:310px;padding:28px 14px}
.card.top .stage{justify-content:flex-start;padding-top:46px;min-height:320px}
.stage>*{max-width:100%}
.said{min-height:1.45em;margin:9px 0 0;padding:0 16px;color:var(--text);font:600 12px/1.35 ShikaGeistMono,monospace;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.acts{display:flex;flex-wrap:wrap;gap:6px;padding:12px 14px 15px;border-top:1.5px solid var(--line);margin-top:8px}
.acts .pill{height:30px;padding:0 10px;font:700 11.5px/1 ShikaGabarito,sans-serif}

.sfx-bar{
  margin-top:16px;border:1.5px solid var(--line);border-radius:18px;
  padding:20px;background:var(--surface);box-shadow:var(--shadow);
}
.sfx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:10px}
.sfx-chip{
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;
  padding:14px 8px;border:1.5px solid rgba(23,21,15,.14);border-radius:12px;
  background:#fffdf7;color:#17150f;cursor:pointer;
  transition:border-color .12s,transform .12s,background .12s;
}
.sfx-chip b{font:900 18px/1 ShikaGabarito,sans-serif}
.sfx-chip span{font:700 11.5px/1 ShikaGeist,sans-serif;color:#5c523c}
.sfx-chip:hover{border-color:#17150f;background:var(--gold);transform:translateY(-2px)}

.foot-bar{
  margin:46px 0 0;padding:20px 22px;border:1.5px solid var(--line);border-radius:16px;
  background:var(--surface);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;
}
.foot-bar p{margin:0;color:var(--mute);font:400 14px/1.55 ShikaGeist,sans-serif;flex:1 1 280px}
.foot-bar-brand img{display:block;height:44px;width:auto;object-fit:contain}
.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%) translateY(calc(100% + 48px));opacity:0;padding:9px 18px;border:2px solid #17150f;border-radius:999px;background:var(--gold);color:#17150f;font:800 13.5px/1 ShikaGabarito,sans-serif;box-shadow:3px 3px 0 #17150f;transition:transform .18s,opacity .18s;z-index:999;pointer-events:none}
.toast.on{transform:translateX(-50%) translateY(0);opacity:1}

@media(max-width:740px){
  .grid{grid-template-columns:1fr}
  .hero{padding:20px 16px}
  .hero-art{display:none}
  .nav-in{padding:9px 14px}
}
</style>
</head>
<body>
<nav class="nav" aria-label="Collection navigation">
  <div class="nav-in">
    <a class="brand" href="../" aria-label="ShikaUI Home">
      <img class="brand-lockup-img" src="../gallery/nano/nb-shikaui-lockup.webp" alt="ShikaUI" width="600" height="354" decoding="async">
      <small><span class="para-in">VOL. 04 &middot; Z-IMPACT</span></small>
    </a>
    <div class="nav-links">
      <a class="nav-pill" href="../"><span class="para-in">&larr; All Collections</span></a>
      <a class="nav-pill" href="../z-capsule/"><span class="para-in">Z-Capsule</span></a>
      <a class="nav-pill" href="../z-sakuga/"><span class="para-in">Z-Sakuga</span></a>
      <a class="nav-pill" href="../z-crayon/"><span class="para-in">Z-Crayon</span></a>
      <button class="nav-pill" type="button" id="muteBtn" aria-pressed="false"><span class="para-in">SFX: ON</span></button>
      <button class="nav-pill pri" type="button" id="modeBtn"><span class="para-in">Night Ink</span></button>
    </div>
  </div>
</nav>

<div class="wrap">
  <header class="hero">
    <div class="hero-top">
      <div>
        <span class="eyebrow"><span class="para-in">VOL. 04 &middot; 100% ORIGINAL MANGA PHYSICS</span></span>
        <h1>Z-<em>IMPACT</em> VAULT</h1>
        <p class="lede">Seventy-four standalone Shadow DOM Web Components built from scratch by <b>codewithevilxd</b>: elastic rail denting, damped spring overshoot, halftone Ben-Day dot fills, flying Katakana impact bursts &amp; 20 procedural Web Audio SFX &mdash; zero npm dependencies, zero external audio assets.</p>
      </div>
      <div class="hero-art" aria-hidden="true">
        <img src="assets/mascots/cat-impact.webp" alt="">
        <img src="assets/mascots/bot-impact.webp" alt="">
        <img src="assets/mascots/shiba-impact.webp" alt="">
      </div>
    </div>

    <div class="scouter-hud" aria-label="Z-Impact live controls">
      <div class="hud-group" id="auraBtns">
        <span class="hud-lbl">Ink Palette:</span>
        <button class="aura-btn" type="button" data-ink="#FFD900" aria-pressed="true"><span class="para-in">Volt Gold</span></button>
        <button class="aura-btn" type="button" data-ink="#FF5A36" aria-pressed="false"><span class="para-in">Coral Hit</span></button>
        <button class="aura-btn" type="button" data-ink="#FF4095" aria-pressed="false"><span class="para-in">Shock Pink</span></button>
        <button class="aura-btn" type="button" data-ink="#38BDF8" aria-pressed="false"><span class="para-in">Cyber Cyan</span></button>
        <button class="aura-btn" type="button" data-ink="#22C55E" aria-pressed="false"><span class="para-in">Acid Green</span></button>
      </div>
      <div class="hud-group" id="scaleBtns">
        <span class="hud-lbl">Impact Scale:</span>
        <button class="aura-btn" type="button" data-scale="0.8" aria-pressed="false"><span class="para-in">0.8x</span></button>
        <button class="aura-btn" type="button" data-scale="1.0" aria-pressed="true"><span class="para-in">1.0x</span></button>
        <button class="aura-btn" type="button" data-scale="1.3" aria-pressed="false"><span class="para-in">1.3x</span></button>
      </div>
    </div>

    <div class="filters" role="tablist" aria-label="Filter Z-Impact controls">
      <button class="pill active" type="button" data-filter="all" role="tab" aria-selected="true"><span class="para-in">All Controls (74)</span></button>
      <button class="pill" type="button" data-filter="core" role="tab" aria-selected="false"><span class="para-in">Core Manga (24)</span></button>
      <button class="pill" type="button" data-filter="actions" role="tab" aria-selected="false"><span class="para-in">Actions &amp; Forms (25)</span></button>
      <button class="pill" type="button" data-filter="widgets" role="tab" aria-selected="false"><span class="para-in">Meters &amp; Widgets (25)</span></button>
      <button class="pill" type="button" data-filter="sfx" role="tab" aria-selected="false"><span class="para-in">Web Audio SFX (20)</span></button>
    </div>
  </header>

  <div class="sec-head" data-sec="core">
    <h2>Core Manga Suite</h2>
    <span>24 foundational UI primitives rebuilt with elastic rails &amp; procedural SFX</span>
  </div>
  <main class="grid" id="grid-core" data-sec="core">${coreHtml}</main>

  <div class="sec-head" data-sec="actions">
    <h2>Actions, Forms &amp; Gauges</h2>
    <span>25 tactile stamps, inputs, OTP slabs, ink swappers &amp; live gauges</span>
  </div>
  <section class="grid" id="grid-actions" data-sec="actions">${actHtml}</section>

  <div class="sec-head" data-sec="widgets">
    <h2>Overlays, Data &amp; Toys</h2>
    <span>25 body-level portals, sortable tables, kanban boards, dice &amp; SFX pads</span>
  </div>
  <section class="grid" id="grid-widgets" data-sec="widgets">${widHtml}</section>

  <div class="sec-head" id="sfxSec" data-sec="sfx">
    <h2>Procedural Web Audio SFX</h2>
    <span>20 synthesized anime &amp; comic sound effects &mdash; zero MP3 assets, tap any pad to fire live</span>
  </div>
  <section class="sfx-bar" data-sec="sfx">
    <div class="sfx-grid">${sfxHtml}</div>
  </section>

  <footer class="foot-bar">
    <a class="foot-bar-brand" href="../" aria-label="ShikaUI Home"><img src="../gallery/nano/nb-shikaui-lockup.webp" alt="ShikaUI" width="600" height="354" decoding="async"></a>
    <p>100% original ShikaUI Vol. 04 collection by <b>codewithevilxd</b>. Synthesized Web Audio SFX + Shadow DOM isolation + zero dependencies. <a href="../terms/">Terms</a> &middot; <a href="../privacy-policy/">Privacy</a> &middot; <a href="../refund-policy/">Refunds</a> &middot; <a href="../pricing-policy/">Pricing</a> &middot; <a href="../business-policies/">Policies</a></p>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <a class="btn-para" href="../z-sakuga/"><span class="para-in">Z-Sakuga &middot; 100 &#8599;</span></a>
      <a class="btn-para" href="../z-capsule/"><span class="para-in">Z-Capsule &middot; 100 &#8599;</span></a>
    </div>
  </footer>
</div>

<div class="toast" id="toast">Copied!</div>
<script src="core.js"></script>
<script src="all.js"></script>
<script>
(() => {
  const toast = document.getElementById('toast');
  let tt = 0;
  const pop = (msg) => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 1400); };

  // Ink Palette live switcher (syncs CSS variables + every CanvasStage control)
  const setInk = (hex) => {
    document.documentElement.style.setProperty('--gold', hex);
    if (window.ZImpact) window.ZImpact.accent = hex;
    document.querySelectorAll('#auraBtns .aura-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ink === hex)));
    document.querySelectorAll('*').forEach(el => {
      if (el._render && el.cv && window.ZImpactKit) { el._render(); window.ZImpactKit.wake(el); }
    });
  };
  document.querySelectorAll('#auraBtns .aura-btn').forEach(b => b.onclick = () => { setInk(b.dataset.ink); window.ZImpactKit?.sfx('don', 0.55, 1.1); });
  window.addEventListener('impact-ink', (e) => { if (e.detail?.color) setInk(e.detail.color); });

  // Impact Scale switcher
  document.querySelectorAll('#scaleBtns .aura-btn').forEach(b => b.onclick = () => {
    const s = Number(b.dataset.scale) || 1;
    if (window.ZImpact) window.ZImpact.scale = s;
    document.querySelectorAll('#scaleBtns .aura-btn').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    window.ZImpactKit?.sfx('pop', 0.5, 0.8 + s * 0.25);
  });

  // Night Ink toggle (matches Z-Sakuga Vault)
  document.getElementById('modeBtn').onclick = function () {
    const dark = document.documentElement.dataset.theme === 'dark';
    if (dark) { delete document.documentElement.dataset.theme; this.innerHTML = '<span class="para-in">Night Ink</span>'; }
    else { document.documentElement.dataset.theme = 'dark'; this.innerHTML = '<span class="para-in">Day Paper</span>'; }
  };

  // SFX Mute toggle
  document.getElementById('muteBtn').onclick = function () {
    window.ZImpact.muted = !window.ZImpact.muted;
    this.setAttribute('aria-pressed', String(window.ZImpact.muted));
    this.innerHTML = '<span class="para-in">' + (window.ZImpact.muted ? 'SFX: OFF' : 'SFX: ON') + '</span>';
  };

  // Filter tabs (matches Z-Sakuga Vault)
  document.querySelectorAll('.filters .pill').forEach(b => b.onclick = () => {
    const f = b.dataset.filter;
    document.querySelectorAll('.filters .pill').forEach(x => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-selected', String(on)); });
    document.querySelectorAll('[data-sec]').forEach(el => {
      if (el.classList.contains('card')) return;
      el.hidden = f !== 'all' && el.dataset.sec !== f;
    });
  });

  // Live SFX Soundboard pads
  document.querySelectorAll('.sfx-chip').forEach(b => b.onclick = () => {
    window.ZImpactKit?.sfx(b.dataset.sfx, 0.85, 1);
  });

  // Copy buttons
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch {}
    pop('Copied to clipboard!');
  });

  // Elevate active card so bursts and flying brush strokes soar freely over neighboring cards
  document.addEventListener('pointerdown', (e) => {
    const card = e.target.closest?.('.card');
    if (!card) return;
    document.querySelectorAll('.card.zl-top').forEach((c) => c.classList.remove('zl-top'));
    card.classList.add('zl-top');
    card.style.zIndex = '75';
    clearTimeout(card._zT);
    card._zT = setTimeout(() => { card.style.zIndex = ''; card.classList.remove('zl-top'); }, 1500);
  }, true);

  // Per-card live event readout
  window.addEventListener('impact-event', (e) => {
    const { tag, event, data } = e.detail || {};
    const card = document.querySelector('.card[data-tag="' + tag + '"]');
    if (!card) return;
    card.style.zIndex = '75';
    clearTimeout(card._zT);
    card._zT = setTimeout(() => { card.style.zIndex = ''; }, 1500);
    const said = card.querySelector('.said');
    if (said) said.textContent = event + (data !== undefined ? ' · ' + (typeof data === 'string' ? data : JSON.stringify(data)).slice(0, 44) : '');
  });
})();
</script>
</body>
</html>
`
writeFileSync(resolve(ROOT, 'index.html'), indexHtml, 'utf8')
console.log(`Built 100% original Z-Impact Vault Vol. 04 -> packages/z-impact/ (core: ${Math.round(CORE_JS.length / 1024)}KB, all: ${Math.round(allChunks.join('').length / 1024)}KB)`)
