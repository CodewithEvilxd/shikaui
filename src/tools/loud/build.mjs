// Builds ShikaUI Vol. 04: Z-LOUD (24 MIT Loud UI controls + 50 original comic-physics controls = 74 total).
// Outputs:
//   packages/z-loud/core.js       — Shared Stage/Rope/Spring/Halftone/GLYPH engine + 26 MP3 sounds (loaded once on /z-loud/)
//   packages/z-loud/all.js        — All 74 controls scoped cleanly against window.LoudKit
//   packages/z-loud/<id>/<id>.js  — 74 standalone single-file classic scripts (for direct use & shadcn registry)
//   packages/z-loud/<id>/index.html
//   packages/z-loud/registry.json
//   packages/z-loud/llms.txt
//   packages/z-loud/index.html    — Z-Loud Studio gallery with Master Dial, Ink Swapper & Live Event Monitor
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import vm from 'node:vm'
import { SPEC as VENDOR_SPEC } from './vendor/spec.mjs'
import { CUSTOM_A } from './custom-a.mjs'
import { CUSTOM_B } from './custom-b.mjs'

const ROOT = resolve('packages/z-loud')
const VENDOR = resolve('src/tools/loud/vendor')
const SITE = 'https://shikaui.vercel.app/'

mkdirSync(ROOT, { recursive: true })

const read = (p) => readFileSync(p, 'utf8').trim()
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const ascii = (s) => s.replace(/[\u0080-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))

const ART_SRC = read(resolve(VENDOR, 'core/art.js'))
const ART = vm.runInNewContext(ART_SRC + ';ART')
const ALL_SOUNDS = Object.fromEntries(
  readdirSync(resolve(VENDOR, 'sounds'))
    .filter((f) => f.endsWith('.mp3'))
    .map((f) => [f.replace(/\.mp3$/, ''), readFileSync(resolve(VENDOR, 'sounds', f)).toString('base64')]),
)

// Patch kit.js cleanly: emit global `loud-event` for the Studio Live Event Monitor
let KIT_RAW = read(resolve(VENDOR, 'core/kit.js'))
const EMIT_NEEDLE = `this.dispatchEvent(detail === undefined ? new Event(t, o) : new CustomEvent(t, { ...o, detail }));`
if (!KIT_RAW.includes(EMIT_NEEDLE)) throw new Error('Could not find Stage.emit anchor in vendor kit.js')
KIT_RAW = KIT_RAW.replace(
  EMIT_NEEDLE,
  `${EMIT_NEEDLE}\n    try { window.dispatchEvent(new CustomEvent('loud-event', { detail: { tag: this.tagName.toLowerCase(), event: t, data: detail } })); } catch {}`,
)

// 1. Write shared `packages/z-loud/core.js` (loaded once by `/z-loud/` Studio page)
const EXPORT_NAMES = [
  'TAU', 'clamp', 'lerp', 'out', 'inn', 'Spring', 'rnd', 'seed', 'knobs', 'LV', 'DEF', 'T', 'INK', 'PAPER', 'LINE', 'FONT',
  'esc', 'calm', 'ART', 'PIECE', 'GLYPH', 'HOLE', 'toPath', 'fine', 'same', 'reach', 'bounds', 'bar', 'dak',
  'Loud', 'go', 'wake', 'play', 'hum', 'bufs', 'Rope', 'slab', 'box',
  'edge', 'letters', 'lens', 'dots', 'MARK', 'LIFT', 'row', 'put', 'spikes', 'Stage', 'hush', 'CSS0', 'define', 'SOUNDS',
]
const CORE_JS = `/* ShikaUI Z-Loud Vol. 04 Shared Core Engine (24 MIT Loud UI base + 50 original ShikaUI controls).
   Base kit/art/sounds MIT (c) 2026 Justin Finkelman (see LICENSE-MIT). */
(() => {
'use strict';
if (window.LoudKit) return;
const ART = ${JSON.stringify(ART)};
const SOUNDS = ${JSON.stringify(ALL_SOUNDS)};
${KIT_RAW}
window.LoudKit = { ${EXPORT_NAMES.join(', ')}, get ac() { return ac; } };
})();
`
writeFileSync(resolve(ROOT, 'core.js'), ascii(CORE_JS), 'utf8')

// Helper to pack exact ART & SOUNDS slices for standalone single-file builds
function packVendorControl(src) {
  const m = src.match(/uses: art=(\S+) snd=(\S+)/)
  if (!m) throw new Error('Missing uses header in vendor control')
  const want = m[1].split(',')
  const has = (k) =>
    want.some(
      (q) =>
        k === q ||
        (/^(burst|q|chip|puff)$/.test(q) && k.startsWith(q)) ||
        k === q + 'Box' ||
        (k === 'nBox' && want.includes('n1')) ||
        (k === 'eBox' && want.includes('e1')),
    )
  const art = Object.fromEntries(Object.entries(ART).filter(([k]) => has(k)))
  const snd = Object.fromEntries(m[2].split(',').map((k) => [k, ALL_SOUNDS[k]]))
  return `const ART = ${JSON.stringify(art)};\nconst SOUNDS = ${JSON.stringify(snd)};\n`
}

// Compute minimal ART + SOUNDS slice for each of our 50 original controls
const GLYPH_MAP_BLOCK = KIT_RAW.slice(KIT_RAW.indexOf('const GLYPH = {'), KIT_RAW.indexOf('for (const g in GLYPH)'))
function packCustomControl(code) {
  const needSnd = new Set()
  for (const m of code.matchAll(/play\(\s*(?:['"]([a-z]+)['"]|[^,]+),\s*/g)) {
    if (m[1] && ALL_SOUNDS[m[1]]) needSnd.add(m[1])
  }
  for (const s of Object.keys(ALL_SOUNDS)) {
    if (code.includes(`'${s}'`) || code.includes(`"${s}"`)) needSnd.add(s)
  }
  const needArt = new Set(['burstY', 'burstK', 'burstYBox', 'burstKBox'])
  if (code.includes('chips(')) ['chip0', 'chip1', 'chip2', 'chip3'].forEach((k) => needArt.add(k))
  if (code.includes('puff(')) ['puff0', 'puff1', 'puff2', 'puff3', 'puff4'].forEach((k) => needArt.add(k))
  // Add all glyph strokes referenced inside row([...]), toss('...'), stand('...')
  for (const m of code.matchAll(/['"]([a-z0-9]{1,3})['"]/g)) {
    const g = m[1]
    if (GLYPH_MAP_BLOCK.includes(`  ${g}:`)) {
      // conservatively include any art piece starting with known stroke root or matching exact
      for (const k of Object.keys(ART)) {
        if (k === g || k === g + 'Box' || k.startsWith(g.slice(0, 2))) needArt.add(k)
      }
    }
  }
  // Safe fallback for dak/ring/bar strokes
  ['go1', 'go2', 'poO', 'bar', 'dash', 'dashBox', 'do', 'da1', 'da2', 'n1', 'n2', 'e1', 'o1', 're'].forEach((k) => {
    if (ART[k]) needArt.add(k)
  })
  const art = Object.fromEntries(Object.entries(ART).filter(([k]) => needArt.has(k)))
  const snd = Object.fromEntries([...needSnd].filter((k) => ALL_SOUNDS[k]).map((k) => [k, ALL_SOUNDS[k]]))
  return `const ART = ${JSON.stringify(art)};\nconst SOUNDS = ${JSON.stringify(snd)};\n`
}

// Wrap a control source so its `knobs(...)` stays local (prevents name clashes inside `all.js`)
function wrapForAll(id, code) {
  const patched = id === 'voice' ? code.replace(/\bac\./g, 'window.LoudKit.ac.') : code
  return `/* === ${id} === */
(() => {
const { TAU, clamp, lerp, out, inn, Spring, rnd, seed, LV, DEF, T: BASE_T, INK, PAPER, LINE, FONT, esc, calm, ART, PIECE, GLYPH, HOLE, toPath, fine, same, reach, bounds, bar, dak, Loud, go, wake, play, hum, bufs, Rope, slab, box, edge, letters, lens, dots, MARK, LIFT, row, put, spikes, Stage, hush, CSS0, define } = window.LoudKit;
const T = Object.create(BASE_T);
const knobs = (d) => { for (const k in d) T[k] = d[k].value; };
${patched}
})();`
}

// Custom demo HTML + wiring for interactive vendor controls on `/z-loud/` Studio
const VENDOR_DEMOS = {
  slider: '<loud-slider label="Volume" value="40" style="width:min(320px,100%)"></loud-slider>',
  button: '<loud-button>Confirm</loud-button>',
  toggle: '<loud-toggle label="Notifications"></loud-toggle>',
  checkbox: '<loud-checkbox>Remember me</loud-checkbox>',
  input: '<loud-input label="Message" placeholder="Type &amp; hit Enter" style="width:min(280px,100%)"></loud-input>',
  progress: '<div class="wdemo"><loud-progress id="ld-prog" value="35" label="Download" style="width:min(290px,100%)"></loud-progress><div class="wbtns"><button type="button" data-prog="run">Download</button><button type="button" data-prog="reset">Reset</button></div></div>',
  inbox: '<div class="wdemo"><loud-inbox id="ld-inb" style="width:min(310px,100%)"><div data-from="Mina" data-time="9:12">Push the loud build?</div><div data-from="Ren" data-time="9:04">Katakana brush sheets ready</div><div data-from="Kai" data-time="8:55">Swipe all three rows</div></loud-inbox><div class="wbtns"><button type="button" data-inbox="reset">Refill 3</button></div></div>',
  toast: '<div class="wdemo"><loud-toast id="ld-tst"></loud-toast><div class="wbtns"><button type="button" data-toast="Saved">Save</button><button type="button" data-toast="Sent!">Send</button></div></div>',
  orb: '<div class="wdemo"><loud-orb id="ld-orb" state="thinking"></loud-orb><div class="wbtns"><button type="button" data-orb="idle">Idle</button><button type="button" data-orb="thinking">Think</button><button type="button" data-orb="working">Work</button><button type="button" data-orb="done">Done</button><button type="button" data-orb="error">Error</button></div></div>',
  range: '<loud-range label="Budget" min="0" max="100" low="20" high="80" style="width:min(300px,100%)"></loud-range>',
  approve: '<loud-approve label="Slide to approve" style="width:min(300px,100%)"></loud-approve>',
  tabs: '<loud-tabs tabs="Day,Week,Month" style="width:min(300px,100%)"></loud-tabs>',
  stepper: '<loud-stepper label="Guests" value="2" min="0" max="12"></loud-stepper>',
  rating: '<loud-rating label="Score" value="3"></loud-rating>',
  like: '<loud-like count="128"></loud-like>',
  dropdown: '<loud-dropdown label="Sort by" options="Newest,Oldest,Price,Name"></loud-dropdown>',
  dial: '<loud-dial label="Loudness" value="70" master></loud-dial>',
  voice: '<loud-voice></loud-voice>',
  chat: '<loud-chat style="width:min(300px,100%)"><p data-from="it">Send a line to see it fly.</p><p data-from="me">Ready!</p></loud-chat>',
  delete: '<loud-delete item="Summer photos" count="248" style="width:min(300px,100%)"></loud-delete>',
  drop: '<div class="wdemo"><loud-drop id="ld-drp" style="width:min(300px,100%)"></loud-drop><div class="wbtns"><button type="button" data-drop="note.txt|2048">2 KB</button><button type="button" data-drop="photo.jpg|4200000">4 MB</button><button type="button" data-drop="film.mov|2000000000">2 GB</button></div></div>',
  timer: '<loud-timer seconds="10" style="width:min(280px,100%)"></loud-timer>',
  keypad: '<loud-keypad code="2580"></loud-keypad>',
  bell: '<div class="wdemo"><loud-bell id="ld-bel"></loud-bell><div class="wbtns"><button type="button" data-bell="1">+1 msg</button><button type="button" data-bell="5">+5 msgs</button></div></div>',
}

const ALL_ENTRIES = [
  ...VENDOR_SPEC.map((s) => ({
    id: s.id,
    tag: s.tag,
    name: s.name,
    cat: 'Classic Loud',
    word: s.word,
    says: s.says,
    sub: s.sub,
    line: s.line,
    demoHtml: VENDOR_DEMOS[s.id] || `<${s.tag}></${s.tag}>`,
    source: 'vendor',
    code: read(resolve(VENDOR, 'controls', `${s.id}.js`)),
  })),
  ...CUSTOM_A.map((c) => ({ ...c, line: c.sub, source: 'custom' })),
  ...CUSTOM_B.map((c) => ({ ...c, line: c.sub, source: 'custom' })),
]

console.log(`Building Z-Loud Vol. 04: ${VENDOR_SPEC.length} Classic + ${CUSTOM_A.length + CUSTOM_B.length} Original = ${ALL_ENTRIES.length} controls`)
if (ALL_ENTRIES.length !== 74) throw new Error(`Expected 74 Z-Loud controls, got ${ALL_ENTRIES.length}`)

const allChunks = []
const regItems = []
const toc = []

for (let i = 0; i < ALL_ENTRIES.length; i++) {
  const e = ALL_ENTRIES[i]
  const num = String(i + 1).padStart(2, '0')
  const dir = resolve(ROOT, e.id)
  mkdirSync(dir, { recursive: true })

  // Append to shared all.js
  allChunks.push(wrapForAll(e.id, e.code))

  // Write standalone classic script `packages/z-loud/<id>/<id>.js`
  const headerSlice = e.source === 'vendor' ? packVendorControl(e.code) : packCustomControl(e.code)
  const soloJs = `/* Z-Loud #${num} · ${e.name} (<${e.tag}>) — ShikaUI Vol. 04.
   Zero dependencies. Classic script: <script src="${e.id}.js"></script>.
   ${e.source === 'vendor' ? 'Base Loud UI control MIT (c) 2026 Justin Finkelman (LICENSE-MIT).' : 'Original ShikaUI comic-physics control, MIT (c) 2026 codewithevilxd.'} */
(() => {
'use strict';
${headerSlice}${KIT_RAW}

${e.code}
})();
`
  writeFileSync(resolve(dir, `${e.id}.js`), ascii(soloJs), 'utf8')

  const install = `npx shadcn@latest add ${SITE}r/z-loud-${e.id}.json`
  const soloHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(e.name)} · Z-Loud · ShikaUI</title>
<link rel="icon" type="image/webp" href="../assets/mascots/cat-loud.webp">
<style>
:root{--page:#FEF9F5;--loud-page:#FEF9F5;--ink:#0b0b0b;--soft:#6d6862;--flat:#FFD900}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:30px 18px 80px;background:var(--page);color:var(--ink);font:500 17px/1.45 "Avenir Next","Nunito Sans",Inter,-apple-system,system-ui,sans-serif;overflow-x:clip}
main{width:min(760px,100%);display:grid;gap:22px;text-align:center}
.nav{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding-bottom:14px;border-bottom:2px solid #e6dfd6}
.nav a{padding:7px 14px;border:2.5px solid var(--ink);border-radius:999px;background:#fff;color:var(--ink);text-decoration:none;font-weight:800;font-size:14px;box-shadow:3px 3px 0 var(--flat)}
h1{margin:0;font:900 clamp(32px,5vw,48px)/1.02 inherit;letter-spacing:-.035em}
.sub{margin:4px 0 0;color:var(--soft)}
.wd{font-weight:800;font-size:15px}.wd span{color:var(--soft);font-weight:600}
.stage{min-height:240px;padding:70px 24px 60px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;overflow:visible}
.wdemo{display:flex;flex-direction:column;align-items:center;gap:18px}
.wbtns{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.wbtns button{border:2.5px solid var(--ink);background:#fff;border-radius:10px;padding:5px 12px;font-weight:800;font-size:13px;cursor:pointer;box-shadow:2.5px 2.5px 0 var(--flat)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 16px;border:2.8px solid var(--ink);border-radius:14px;background:#fff;box-shadow:4px 4px 0 var(--flat)}
.bar code{font:600 13px/1.3 ui-monospace,monospace;word-break:break-all;text-align:left}
.cp{border:2.5px solid var(--ink);border-radius:999px;background:var(--flat);padding:6px 14px;font-weight:900;font-size:13.5px;cursor:pointer}
.embed .nav,.embed .hdr,.embed .bar{display:none}
</style>
<script>if(new URLSearchParams(location.search).get('embed')==='1')document.documentElement.classList.add('embed')</script>
</head>
<body>
<main>
  <nav class="nav"><a href="../">&larr; Z-Loud Studio</a><span style="font:700 13px ui-monospace,monospace;color:var(--soft)">#${num} &middot; ${esc(e.cat.toUpperCase())}</span><a href="../../">Home</a></nav>
  <div class="hdr"><h1>${esc(e.name)}</h1><div class="wd">${esc(e.word)} <span>${esc(e.says)}</span></div><p class="sub">${esc(e.sub)}</p></div>
  <div class="stage">${e.demoHtml}</div>
  <div class="bar"><code>${esc(install)}</code><button class="cp" type="button" id="cp">Copy install</button></div>
</main>
<script src="${e.id}.js"></script>
<script>
document.getElementById('cp').onclick=async function(){try{await navigator.clipboard.writeText(${JSON.stringify(install)});this.textContent='Copied!';setTimeout(()=>this.textContent='Copy install',1400)}catch{}};
document.querySelectorAll('[data-toast]').forEach(b=>b.onclick=()=>{const t=document.getElementById('ld-tst');if(t)t.show(b.dataset.toast)});
document.querySelectorAll('[data-orb]').forEach(b=>b.onclick=()=>{const o=document.getElementById('ld-orb');if(o)o.state=b.dataset.orb});
document.querySelectorAll('[data-bell]').forEach(b=>b.onclick=()=>{const bl=document.getElementById('ld-bel');if(bl&&bl.ring)bl.ring(Number(b.dataset.bell))});
document.querySelectorAll('[data-prog]').forEach(b=>b.onclick=()=>{const p=document.getElementById('ld-prog');if(!p)return;if(b.dataset.prog==='reset'){p.value=0;return}let v=0;const iv=setInterval(()=>{v+=10;p.value=v;if(v>=100)clearInterval(iv)},160)});
document.querySelectorAll('[data-inbox]').forEach(b=>b.onclick=()=>{const ib=document.getElementById('ld-inb');if(ib)ib.items=[{from:'Mina',time:'9:12',text:'Push the loud build?'},{from:'Ren',time:'9:04',text:'Katakana brush sheets ready'},{from:'Kai',time:'8:55',text:'Swipe all three rows'}]});
document.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{const dr=document.getElementById('ld-drp');const [nm,sz]=b.dataset.drop.split('|');if(dr&&dr.take)dr.take({name:nm,size:Number(sz)})});
</script>
</body>
</html>
`
  writeFileSync(resolve(dir, 'index.html'), soloHtml, 'utf8')

  regItems.push({
    name: `z-loud-${e.id}`,
    type: 'registry:component',
    title: e.name,
    description: e.sub,
    author: e.source === 'vendor' ? 'Justin Finkelman / ShikaUI' : 'codewithevilxd',
    files: [{ path: `z-loud/${e.id}/${e.id}.js`, type: 'registry:component' }],
  })
  toc.push(`- [${e.name}](${SITE}z-loud/${e.id}/) — ${e.sub}`)
}

writeFileSync(resolve(ROOT, 'all.js'), ascii(`/* All 74 ShikaUI Z-Loud controls (requires core.js loaded first). */\n` + allChunks.join('\n\n') + '\n'), 'utf8')
writeFileSync(
  resolve(ROOT, 'registry.json'),
  JSON.stringify({ $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'z-loud', homepage: `${SITE}z-loud/`, items: regItems }, null, 2) + '\n',
  'utf8',
)
writeFileSync(
  resolve(ROOT, 'llms.txt'),
  `# Z-Loud · Vol. 04 · ShikaUI\n\n> 74 manga-sound-effect Shadow DOM Web Components (24 MIT Loud UI controls + 50 original ShikaUI controls) with painted Katakana brush strokes, Rope dent physics, halftone shading, 26 real MP3 SFX & global master dial.\n\nStudio: ${SITE}z-loud/\nInstall: npx shadcn@latest add ${SITE}r/z-loud-<slug>.json\n\n## Components (74)\n\n${toc.join('\n')}\n`,
  'utf8',
)

// Category counts
const catOrder = ['All', 'Classic Loud', 'Actions & Stamps', 'Forms & Inputs', 'Meters & Gauges', 'Feedback & Overlays', 'Data & Fun Widgets']
const catCounts = Object.fromEntries(catOrder.map((c) => [c, c === 'All' ? ALL_ENTRIES.length : ALL_ENTRIES.filter((x) => x.cat === c).length]))

const cardsHtml = ALL_ENTRIES.map((e, i) => {
  const num = String(i + 1).padStart(2, '0')
  const install = `npx shadcn@latest add ${SITE}r/z-loud-${e.id}.json`
  const prompt = `Add Z-Loud "${e.name}" (<${e.tag}>) from ShikaUI (${SITE}z-loud/${e.id}/). Run ${install} or load ${e.id}.js as a classic script. ${e.sub}`
  const badge = e.source === 'vendor' ? 'Classic' : 'Original'
  return `<article class="card" id="c-${esc(e.id)}" data-cat="${esc(e.cat)}" data-search="${esc((e.name + ' ' + e.id + ' ' + e.tag + ' ' + e.cat + ' ' + e.word + ' ' + e.sub).toLowerCase())}">
  <div class="chd"><span class="num">#${num}</span><h3>${esc(e.name)}</h3><span class="src ${e.source}">${badge}</span></div>
  <div class="wd">${esc(e.word)} <span>&middot; ${esc(e.says)}</span></div>
  <p class="sub">${esc(e.sub)}</p>
  <div class="code-tag"><code>&lt;${esc(e.tag)}&gt;</code></div>
  <div class="stage">${e.demoHtml}</div>
  <div class="acts">
    <a class="pill pri" href="${e.id}/">Demo</a>
    <button class="pill" type="button" data-copy="${esc(install)}">Copy Install</button>
    <button class="pill" type="button" data-copy="${esc(prompt)}">Copy Prompt</button>
  </div>
</article>`
}).join('\n')

const indexHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Z-Loud Studio · Vol. 04 · 74 Manga SFX Web Components · ShikaUI</title>
<link rel="icon" type="image/webp" href="assets/mascots/cat-loud.webp">
<meta name="description" content="74 manga sound-effect Web Components: all 24 MIT Loud UI controls plus 50 original ShikaUI comic-physics controls with painted Katakana brush strokes, Rope dent physics, halftone dots & 26 real MP3 sound effects.">
<style>
:root{--page:#FEF9F5;--loud-page:#FEF9F5;--ink:#0b0b0b;--soft:#6d6862;--rule:#ded6cc;--flat:#FFD900;--paper:#FFFFFF}
*{box-sizing:border-box}
html{scroll-behavior:smooth;overflow-x:clip;background:var(--page)}
body{margin:0;color:var(--ink);background:var(--page);font:500 16px/1.45 "Avenir Next","Nunito Sans",Inter,-apple-system,"Segoe UI",system-ui,sans-serif;overflow-x:clip;-webkit-font-smoothing:antialiased}
a{color:inherit}

.bar{position:sticky;top:0;z-index:300;background:rgba(254,249,245,.94);backdrop-filter:blur(10px);border-bottom:2.5px solid var(--ink)}
.bar-in{max-width:1360px;margin:0 auto;padding:10px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.brand{display:inline-flex;align-items:center;gap:9px;text-decoration:none}
.brand img{width:34px;height:34px;border-radius:10px;border:2.4px solid var(--ink);object-fit:cover;background:#fff;box-shadow:2px 2px 0 var(--flat)}
.brand b{font-weight:900;font-size:20px;letter-spacing:-.03em}
.brand small{padding:3px 8px;border:2px solid var(--ink);border-radius:6px;background:var(--flat);font:800 11px/1 ui-monospace,monospace}
.srch{flex:1;min-width:170px;max-width:290px;display:flex;align-items:center;gap:6px;padding:6px 12px;border:2.4px solid var(--ink);border-radius:999px;background:#fff}
.srch input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:700 14px/1.2 inherit}
.nav{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.nb{appearance:none;padding:6px 12px;border:2.4px solid var(--ink);border-radius:999px;background:#fff;color:var(--ink);text-decoration:none;cursor:pointer;font:800 13px/1 inherit;box-shadow:2.5px 2.5px 0 var(--flat);transition:transform .12s}
.nb.pri{background:var(--flat);box-shadow:2.5px 2.5px 0 var(--ink)}
.nb:hover{transform:translateY(-1px)}

.wrap{max-width:1360px;margin:0 auto;padding:28px 20px 88px}
.hero{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr);gap:28px;align-items:center;padding:30px;margin-bottom:32px;border:3px solid var(--ink);border-radius:24px;background:#fff;box-shadow:7px 7px 0 var(--flat);position:relative}
.hero>*{min-width:0}
.eye{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border:2px solid var(--ink);border-radius:999px;background:var(--flat);font:800 11px/1 ui-monospace,monospace;letter-spacing:.05em}
.hero h1{margin:14px 0 10px;font:900 clamp(38px,5.2vw,64px)/.95 inherit;letter-spacing:-.045em;text-wrap:balance}
.hero h1 mark{background:var(--flat);padding:0 .16em;border-radius:6px;color:var(--ink)}
.lead{margin:0 0 18px;max-width:52ch;color:#3d3a36;font-size:16.5px}
.cta-row{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.cta{display:inline-flex;align-items:center;gap:6px;padding:10px 18px;border:2.8px solid var(--ink);border-radius:999px;background:var(--flat);font:900 14.5px/1 inherit;text-decoration:none;box-shadow:4px 4px 0 var(--ink)}
.cta.alt{background:#fff;box-shadow:4px 4px 0 var(--flat)}
.cli{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border:2.4px solid var(--ink);border-radius:12px;background:var(--page);margin-bottom:16px;max-width:min(540px,100%);min-width:0}
.cli code{flex:1;min-width:0;font:600 12.5px/1.2 ui-monospace,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cli button{border:2px solid var(--ink);border-radius:8px;background:var(--flat);padding:5px 11px;font-weight:900;font-size:12.5px;cursor:pointer;flex:none}
.stats{display:flex;flex-wrap:wrap;gap:18px 26px;padding-top:14px;border-top:2px dashed var(--rule)}
.st b{display:block;font-weight:900;font-size:20px;line-height:1.1}
.st span{font-size:12.5px;color:var(--soft);font-weight:700}

.hero-r{display:grid;gap:16px;justify-items:center}
.dial-box{width:100%;padding:20px 16px;border:2.6px solid var(--ink);border-radius:20px;background:var(--page);display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.dial-box p{margin:0;font-size:13px;color:var(--soft);font-weight:700}
.mascots{display:flex;justify-content:center;align-items:center;gap:12px;flex-wrap:wrap}
.mascots img{width:76px;height:76px;border-radius:16px;border:2.6px solid var(--ink);object-fit:cover;background:#fff;box-shadow:3px 3px 0 var(--flat)}

.shell{display:grid;grid-template-columns:256px minmax(0,1fr);gap:26px;align-items:start}
.rail{position:sticky;top:76px;display:grid;gap:16px}
.panel{padding:14px;border:2.6px solid var(--ink);border-radius:18px;background:#fff;box-shadow:4px 4px 0 var(--flat)}
.ph{display:flex;justify-content:space-between;align-items:center;margin:0 0 10px;font:900 14.5px/1 inherit}
.ph small{font:700 11.5px/1 ui-monospace,monospace;color:var(--soft)}
.cats{display:grid;gap:5px}
.cb{display:flex;justify-content:space-between;align-items:center;width:100%;border:2px solid transparent;border-radius:10px;background:transparent;padding:7px 10px;cursor:pointer;font:800 13.5px/1 inherit;text-align:left}
.cb:hover{background:var(--page)}
.cb.on{background:var(--flat);border-color:var(--ink)}
.inks{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}
.ink{height:28px;border:2.4px solid var(--ink);border-radius:9px;cursor:pointer;transition:transform .12s}
.ink.on{transform:translateY(-3px) scale(1.08);box-shadow:0 3px 0 var(--ink)}
.evlog{max-height:185px;overflow:auto;display:grid;gap:5px;font:600 11.5px/1.3 ui-monospace,monospace}
.ev{padding:5px 7px;border:1.5px solid var(--rule);border-radius:8px;background:var(--page);word-break:break-word}
.clr{border:0;background:none;font:800 11.5px/1 inherit;color:var(--soft);cursor:pointer;text-decoration:underline}

.grid-hd{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 16px}
.grid-hd h2{margin:0;font:900 28px/1.1 inherit;letter-spacing:-.03em}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:28px}
.card{display:flex;flex-direction:column;gap:7px;padding:18px;border:2.6px solid var(--ink);border-radius:20px;background:#fff;box-shadow:5px 5px 0 var(--flat);scroll-margin-top:86px;overflow:visible;min-width:0}
.card[hidden]{display:none}
.chd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.num{font:800 11.5px/1 ui-monospace,monospace;color:var(--soft)}
.chd h3{margin:0;font:900 19px/1.15 inherit;letter-spacing:-.02em;flex:1;min-width:0}
.src{padding:3px 8px;border:1.8px solid var(--ink);border-radius:999px;font:800 10.5px/1 inherit}
.src.vendor{background:var(--page)}
.src.custom{background:var(--flat)}
.wd{font:800 13.5px/1.2 inherit}.wd span{color:var(--soft);font-weight:600}
.sub{margin:0;font-size:13.5px;color:#4a4642;min-height:2.4em}
.code-tag code{font:700 11.5px/1 ui-monospace,monospace;color:var(--soft);background:var(--page);padding:3px 7px;border-radius:6px;border:1px solid var(--rule)}
.stage{min-height:178px;padding:42px 14px 36px;margin:4px 0;border-radius:14px;background:var(--page);border:1.6px dashed var(--rule);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;overflow:visible;position:relative}
.wdemo{display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}
.wbtns{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;position:relative;z-index:20}
.wbtns button{border:2px solid var(--ink);background:#fff;border-radius:8px;padding:4px 9px;font:800 12px/1 inherit;cursor:pointer;box-shadow:2px 2px 0 var(--flat)}
.acts{display:flex;flex-wrap:wrap;gap:6px;margin-top:auto}
.pill{appearance:none;padding:6px 12px;border:2px solid var(--ink);border-radius:999px;background:#fff;color:var(--ink);text-decoration:none;cursor:pointer;font:800 12.5px/1 inherit}
.pill.pri{background:var(--flat)}

.foot{margin-top:52px;padding-top:18px;border-top:2px dashed var(--rule);display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:13px;color:var(--soft)}
.foot a{font-weight:800;color:var(--ink)}
.toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%) translateY(calc(100% + 48px));opacity:0;padding:10px 18px;border:2.6px solid var(--ink);border-radius:999px;background:var(--flat);font:900 14px/1 inherit;box-shadow:3px 3px 0 var(--ink);transition:transform .2s,opacity .2s;z-index:999;pointer-events:none}
.toast.on{transform:translateX(-50%) translateY(0);opacity:1}

@media(max-width:1040px){.hero{grid-template-columns:minmax(0,1fr)}.shell{grid-template-columns:minmax(0,1fr)}.rail{position:static}.cats{grid-template-columns:repeat(auto-fit,minmax(145px,1fr))}}
@media(max-width:720px){.wrap{padding:18px 14px 72px}.grid{grid-template-columns:minmax(0,1fr)}.bar-in{justify-content:center}.srch{max-width:none;order:3;flex-basis:100%}.hero{padding:18px 16px;gap:20px;box-shadow:5px 5px 0 var(--flat)}.hero h1{font-size:clamp(30px,8.5vw,44px)}.cta-row{gap:8px}.cta{padding:9px 14px;font-size:13.5px}.stats{gap:12px 18px}.mascots img{width:68px;height:68px}.dial-box{padding:16px 10px}}
</style>
</head>
<body>
<header class="bar">
  <div class="bar-in">
    <a class="brand" href="../" aria-label="ShikaUI Home">
      <img src="assets/mascots/cat-loud.webp" alt="Z-Loud Cat" width="34" height="34">
      <b>Z-LOUD</b>
      <small>VOL. 04</small>
    </a>
    <label class="srch" aria-label="Search 74 Z-Loud controls">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2l4.8 4.8"/></svg>
      <input id="q" type="search" placeholder="Search 74 loud controls...">
    </label>
    <nav class="nav">
      <a class="nb pri" href="#catalog">74 Controls</a>
      <a class="nb" href="../">Home</a>
      <a class="nb" href="../z-capsule/">Z-Capsule</a>
      <a class="nb" href="../z-sakuga/">Z-Sakuga</a>
      <a class="nb" href="../z-crayon/">Z-Crayon</a>
      <button class="nb" id="snd" type="button">Sound: On</button>
    </nav>
  </div>
</header>

<main class="wrap">
  <section class="hero">
    <div>
      <span class="eye">VOL. 04 &middot; 24 CLASSIC + 50 ORIGINAL</span>
      <h1>UI that <mark>hits back</mark> with manga physics.</h1>
      <p class="lead">Seventy-four standalone Shadow DOM Web Components combining all 24 MIT-licensed Loud UI controls with 50 original ShikaUI comic-physics controls — painted Katakana brush lettering, Rope denting, halftone screentones &amp; 26 studio MP3 sound effects.</p>
      <div class="cta-row">
        <a class="cta" href="#catalog">Browse 74 Controls &darr;</a>
        <a class="cta alt" href="LICENSE-MIT">MIT Attribution</a>
      </div>
      <div class="cli">
        <code>npx shadcn@latest add https://shikaui.vercel.app/r/z-loud-button.json</code>
        <button type="button" data-copy="npx shadcn@latest add https://shikaui.vercel.app/r/z-loud-button.json">Copy</button>
      </div>
      <div class="stats">
        <div class="st"><b>74</b><span>Working Controls</span></div>
        <div class="st"><b>24 + 50</b><span>Classic + Original</span></div>
        <div class="st"><b>26</b><span>Studio MP3 SFX</span></div>
        <div class="st"><b>0 Deps</b><span>Pure Custom Elements</span></div>
      </div>
    </div>
    <div class="hero-r">
      <div class="dial-box">
        <loud-dial label="Master Loudness" value="70" master></loud-dial>
        <p>Turns word size, shake, debris &amp; MP3 volume up or down across all 74 controls live.</p>
      </div>
      <div class="mascots" id="hero-mascots">
        <img src="assets/mascots/cat-loud.webp" alt="Megaphone Cat" width="84" height="84">
        <img src="assets/mascots/bot-loud.webp" alt="Button Bot" width="84" height="84">
        <img src="assets/mascots/shiba-loud.webp" alt="DJ Shiba" width="84" height="84">
      </div>
    </div>
  </section>

  <div class="shell" id="catalog">
    <aside class="rail">
      <div class="panel">
        <h3 class="ph"><span>Categories</span><small id="cnt">74 / 74</small></h3>
        <div class="cats">
          ${catOrder.map((c, i) => `<button class="cb${i === 0 ? ' on' : ''}" type="button" data-cat="${esc(c)}"><span>${esc(c)}</span><small>${catCounts[c]}</small></button>`).join('\n          ')}
        </div>
      </div>
      <div class="panel">
        <h3 class="ph"><span>Second Ink</span><small id="ink-hex">#FFD900</small></h3>
        <div class="inks" id="inks">
          ${['#FFD900','#FF5A36','#FF4095','#38BDF8','#22C55E','#A855F7'].map((c, i) => `<button class="ink${i === 0 ? ' on' : ''}" type="button" data-ink="${c}" style="background:${c}" aria-label="Ink ${c}"></button>`).join('')}
        </div>
      </div>
      <div class="panel">
        <h3 class="ph"><span>Live Events</span><button class="clr" id="ev-clr" type="button">Clear</button></h3>
        <div class="evlog" id="evlog"><div class="ev">Click any control to watch live slams &amp; events!</div></div>
      </div>
    </aside>
    <div>
      <div class="grid-hd"><h2>All 74 Loud Controls</h2><span id="shw" style="font:800 13px ui-monospace,monospace;color:var(--soft)">Showing 74</span></div>
      <div class="grid" id="grid">
        ${cardsHtml}
      </div>
    </div>
  </div>

  <footer class="foot">
    <span>&copy; 2026 ShikaUI &middot; Vol. 04 Z-Loud &middot; 24 MIT base controls by Justin Finkelman (<a href="LICENSE-MIT">LICENSE-MIT</a>) + 50 original controls by codewithevilxd.</span>
    <span><a href="../">Home</a> &middot; <a href="../z-capsule/">Z-Capsule</a> &middot; <a href="../z-sakuga/">Z-Sakuga</a> &middot; <a href="../z-crayon/">Z-Crayon</a></span>
  </footer>
</main>
<div class="toast" id="toast">Copied!</div>
<script src="core.js"></script>
<script src="all.js"></script>
<script>
(() => {
  const toast = document.getElementById('toast');
  let tt = 0;
  const pop = (msg) => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 1500); };

  // Global Second-Ink switcher
  const setInk = (c) => {
    document.documentElement.style.setProperty('--flat', c);
    document.getElementById('ink-hex').textContent = c;
    if (window.Loud) window.Loud.flat = c;
    document.querySelectorAll('.ink').forEach(b => b.classList.toggle('on', b.dataset.ink === c));
    document.querySelectorAll('*').forEach(el => { if (el._paint && el.cv && window.LoudKit) window.LoudKit.go(el); });
  };
  document.querySelectorAll('.ink').forEach(b => b.onclick = () => setInk(b.dataset.ink));
  window.addEventListener('loud-ink', (e) => { if (e.detail?.color) setInk(e.detail.color); });

  // Sound mute toggle
  const snd = document.getElementById('snd');
  snd.onclick = () => {
    window.Loud.muted = !window.Loud.muted;
    snd.textContent = window.Loud.muted ? 'Sound: Off' : 'Sound: On';
  };

  // Search + category filter
  const cards = [...document.querySelectorAll('.card')];
  let cat = 'All', query = '';
  const filter = () => {
    let n = 0;
    for (const c of cards) {
      const ok = (cat === 'All' || c.dataset.cat === cat) && (!query || c.dataset.search.includes(query));
      c.hidden = !ok; if (ok) n++;
    }
    document.getElementById('cnt').textContent = n + ' / 74';
    document.getElementById('shw').textContent = 'Showing ' + n;
  };
  document.querySelectorAll('.cb').forEach(b => b.onclick = () => {
    cat = b.dataset.cat;
    document.querySelectorAll('.cb').forEach(x => x.classList.toggle('on', x === b));
    filter();
  });
  document.getElementById('q').oninput = (e) => { query = e.target.value.trim().toLowerCase(); filter(); };

  // Copy buttons
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch {}
    pop('Copied to clipboard!');
  });

  // Wire classic vendor helper buttons
  document.querySelectorAll('[data-toast]').forEach(b => b.onclick = () => { const t = document.getElementById('ld-tst'); if (t && t.show) t.show(b.dataset.toast); });
  document.querySelectorAll('[data-orb]').forEach(b => b.onclick = () => { const o = document.getElementById('ld-orb'); if (o) o.state = b.dataset.orb; });
  document.querySelectorAll('[data-bell]').forEach(b => b.onclick = () => { const bl = document.getElementById('ld-bel'); if (bl && bl.ring) bl.ring(Number(b.dataset.bell)); });
  document.querySelectorAll('[data-prog]').forEach(b => b.onclick = () => {
    const p = document.getElementById('ld-prog'); if (!p) return;
    if (b.dataset.prog === 'reset') { p.value = 0; return; }
    let v = 0; const iv = setInterval(() => { v += 10; p.value = v; if (v >= 100) clearInterval(iv); }, 160);
  });
  document.querySelectorAll('[data-inbox]').forEach(b => b.onclick = () => {
    const ib = document.getElementById('ld-inb');
    if (ib) ib.items = [
      { from: 'Mina', time: '9:12', text: 'Push the loud build?' },
      { from: 'Ren', time: '9:04', text: 'Katakana brush sheets ready' },
      { from: 'Kai', time: '8:55', text: 'Swipe all three rows' },
    ];
  });
  document.querySelectorAll('[data-drop]').forEach(b => b.onclick = () => { const dr = document.getElementById('ld-drp'); const [nm, sz] = b.dataset.drop.split('|'); if (dr && dr.take) dr.take({ name: nm, size: Number(sz) }); });

  // Live Events Monitor
  const log = document.getElementById('evlog');
  let evs = [];
  window.addEventListener('loud-event', (e) => {
    const { tag, event, data } = e.detail || {};
    const txt = tag + ' · ' + event + (data !== undefined ? ' ' + JSON.stringify(data).slice(0, 48) : '');
    evs.unshift(txt); evs = evs.slice(0, 14);
    log.innerHTML = evs.map(t => '<div class="ev">' + t.replace(/</g, '&lt;') + '</div>').join('');
  });
  document.getElementById('ev-clr').onclick = () => { evs = []; log.innerHTML = '<div class="ev">Cleared — click any control!</div>'; };
})();
</script>
</body>
</html>
`
writeFileSync(resolve(ROOT, 'index.html'), indexHtml, 'utf8')
console.log('Built Z-Loud Studio Vol. 04 successfully -> packages/z-loud/')
