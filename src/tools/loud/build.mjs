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
  range: '<loud-range label="Budget" min="0" max="100" low="20" high="80" style="width:min(340px,100%)"></loud-range>',
  approve: '<loud-approve label="Slide to approve" style="width:min(330px,100%)"></loud-approve>',
  tabs: '<loud-tabs tabs="Day,Week,Month" style="width:min(348px,100%)"></loud-tabs>',
  stepper: '<loud-stepper label="Guests" value="2" min="0" max="12"></loud-stepper>',
  rating: '<loud-rating label="Score" value="3"></loud-rating>',
  like: '<loud-like count="128"></loud-like>',
  dropdown: '<loud-dropdown label="Sort by" options="Newest,Oldest,Price,Name"></loud-dropdown>',
  dial: '<loud-dial label="Loudness" value="70" master></loud-dial>',
  voice: '<loud-voice></loud-voice>',
  chat: '<loud-chat style="width:min(360px,100%)"><p data-from="it">Send a line to see it fly.</p><p data-from="me">Ready!</p></loud-chat>',
  delete: '<loud-delete item="Summer photos" count="248" style="width:min(300px,100%)"></loud-delete>',
  drop: '<div class="wdemo"><loud-drop id="ld-drp" style="width:min(360px,100%)"></loud-drop><div class="wbtns"><button type="button" data-drop="note.txt|2048">note.txt &middot; 2 KB</button><button type="button" data-drop="photo.jpg|4200000">photo.jpg &middot; 4 MB</button><button type="button" data-drop="film.mov|2000000000">film.mov &middot; 2 GB</button></div></div>',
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
const catShort = { 'All': 'All', 'Classic Loud': 'Classic', 'Actions & Stamps': 'Actions', 'Forms & Inputs': 'Forms', 'Meters & Gauges': 'Meters', 'Feedback & Overlays': 'Overlays', 'Data & Fun Widgets': 'Widgets' }
const catCounts = Object.fromEntries(catOrder.map((c) => [c, c === 'All' ? ALL_ENTRIES.length : ALL_ENTRIES.filter((x) => x.cat === c).length]))

// Jump index matching loud-ui's open horizontal list of controls under the hero
const jumpHtml = ALL_ENTRIES.map((e) => `<a href="#c-${esc(e.id)}" data-cat="${esc(e.cat)}">${esc(e.name)}</a>`).join('\n      ')

const cardsHtml = ALL_ENTRIES.map((e, i) => {
  const num = String(i + 1).padStart(2, '0')
  const install = `npx shadcn@latest add ${SITE}r/z-loud-${e.id}.json`
  const prompt = `Add Z-Loud "${e.name}" (<${e.tag}>) from ShikaUI (${SITE}z-loud/${e.id}/). Run ${install} or load ${e.id}.js as a classic script. ${e.sub}`
  const badge = e.source === 'vendor' ? 'Classic' : 'Original'
  const wideCls = ['chat', 'inbox', 'drop', 'dropdown', 'split-btn', 'popover', 'voice'].includes(e.id) ? ' tall' : ''
  return `<article class="item${wideCls}" id="c-${esc(e.id)}" data-id="${esc(e.id)}" data-tag="${esc(e.tag)}" data-cat="${esc(e.cat)}" data-search="${esc((e.name + ' ' + e.id + ' ' + e.tag + ' ' + e.cat + ' ' + e.word + ' ' + e.sub).toLowerCase())}">
  <div class="ihd">
    <h3>${esc(e.name)}</h3>
    <span class="meta"><b>#${num}</b><em class="src ${e.source}">${badge}</em></span>
  </div>
  <div class="wd"><b>${esc(e.word)}</b> <span>${esc(e.says)}</span></div>
  <p class="sub">${esc(e.sub)}</p>
  <div class="stage">${e.demoHtml}</div>
  <div class="evline" aria-live="polite">&nbsp;</div>
  <div class="links">
    <button type="button" data-copy="${esc(install)}">Copy install</button>
    <button type="button" data-copy="${esc(prompt)}">Copy a prompt</button>
    <a href="${e.id}/">Its page</a>
    <code>&lt;${esc(e.tag)}&gt;</code>
  </div>
</article>`
}).join('\n')

const indexHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Z-Loud · Vol. 04 · 74 Manga SFX Web Components · ShikaUI</title>
<link rel="icon" type="image/webp" href="assets/mascots/cat-loud.webp">
<meta name="description" content="74 manga sound-effect Web Components: all 24 MIT Loud UI controls plus 50 original ShikaUI comic-physics controls with painted Katakana brush strokes, Rope dent physics, halftone dots & 26 real MP3 sound effects.">
<style>
:root{--page:#FEF9F5;--loud-page:#FEF9F5;--ink:#0b0b0b;--soft:#6d6862;--rule:#dfd8ce;--flat:#FFD900;--paper:#FFFFFF}
*{box-sizing:border-box}
html{scroll-behavior:smooth;overflow-x:clip;background:var(--page)}
body{margin:0;color:var(--ink);background:var(--page);font:500 17px/1.45 "Avenir Next","Nunito Sans",Inter,-apple-system,"Segoe UI",system-ui,sans-serif;overflow-x:clip;-webkit-font-smoothing:antialiased}
a{color:inherit}

/* Slim editorial topbar (matches loud-ui minimalism, crisp on mobile) */
.topbar{position:sticky;top:0;z-index:300;background:rgba(254,249,245,.94);backdrop-filter:blur(8px);border-bottom:1px solid rgba(11,11,11,.08)}
.topbar-in{max-width:1120px;margin:0 auto;padding:12px 24px;display:flex;align-items:center;justify-content:space-between;gap:14px}
.brand{display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-size:14px;font-weight:700;white-space:nowrap}
.brand img{width:24px;height:24px;border-radius:6px;border:1.8px solid var(--ink);object-fit:cover;background:#fff}
.brand span{text-decoration:underline;text-decoration-color:rgba(11,11,11,.28);text-underline-offset:4px}
.tlinks{display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:flex-end;font-size:13.5px;font-weight:600;color:var(--soft)}
.tlinks a,.tlinks button{appearance:none;border:0;background:none;padding:0;font:inherit;color:inherit;text-decoration:underline;text-decoration-color:rgba(11,11,11,.22);text-underline-offset:4px;cursor:pointer;white-space:nowrap}
.tlinks a:hover,.tlinks button:hover{color:var(--ink);text-decoration-color:var(--flat);text-decoration-thickness:2.5px}

.wrap{max-width:1120px;margin:0 auto;padding:0 24px 96px}

/* Open editorial hero matching loud-ui: live painted ドン! + Z-Loud + Master Dial */
.hero{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:36px;align-items:center;padding:42px 0 34px}
.hero>*{min-width:0}
.splash{display:block;width:min(310px,78vw);height:132px;margin:0 0 -10px -10px;overflow:visible}
.hero h1{margin:0 0 18px;font:900 clamp(50px,7.2vw,82px)/.95 inherit;letter-spacing:-.048em}
.lead{margin:0 0 24px;max-width:44ch;font-size:19px;line-height:1.45;color:#1b1917;font-weight:500}
.hacts{display:flex;flex-wrap:wrap;align-items:center;gap:18px 22px;margin:0}
.ulink{appearance:none;border:0;background:none;padding:0 0 4px;border-bottom:3px solid var(--flat);font:800 15px/1.1 inherit;color:var(--ink);text-decoration:none;cursor:pointer;transition:border-color .12s,transform .12s}
.ulink:hover{border-color:var(--ink);transform:translateY(-1px)}
.cli-inline{display:inline-flex;align-items:center;gap:8px;max-width:100%;padding:5px 10px;border:1.5px solid var(--rule);border-radius:8px;background:rgba(255,255,255,.7);font:600 12.5px/1.2 ui-monospace,monospace;min-width:0}
.cli-inline span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.cli-inline button{appearance:none;border:0;background:none;padding:0 0 1px;border-bottom:2.5px solid var(--flat);font:800 12px/1.1 "Avenir Next",Inter,sans-serif;cursor:pointer;flex:none;color:var(--ink)}

.hero-r{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}
.hero-r loud-dial{max-width:100%}
.hero-cap{margin:0;max-width:34ch;font-size:14px;color:var(--soft);font-weight:500}
.mascots{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:8px}
.mascots img{width:46px;height:46px;border-radius:12px;border:2px solid var(--ink);object-fit:cover;background:#fff;box-shadow:2.5px 2.5px 0 var(--flat)}

/* Open horizontal jump index (exact loud-ui feel) */
.jump{display:flex;flex-wrap:wrap;gap:6px 15px;padding:18px 0 28px;border-bottom:1px solid var(--rule);font-size:14px;font-weight:600;color:var(--soft)}
.jump a{text-decoration:none;transition:color .1s}
.jump a:hover{color:var(--ink);text-decoration:underline;text-decoration-color:var(--flat);text-decoration-thickness:2.5px;text-underline-offset:4px}
.jump a[hidden]{display:none}

/* Compact filter + second-ink strip (replaces cramped 256px sidebar!) */
.controls{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px 20px;padding:20px 0 10px;margin-bottom:36px}
.cats{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}
.cb{appearance:none;border:0;background:none;padding:2px 0 4px;border-bottom:3px solid transparent;font:800 14px/1.1 inherit;color:var(--soft);cursor:pointer;white-space:nowrap}
.cb small{font:700 11.5px/1 ui-monospace,monospace;opacity:.7;margin-left:3px}
.cb:hover{color:var(--ink)}
.cb.on{color:var(--ink);border-bottom-color:var(--flat)}
.tools{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.srch{display:flex;align-items:center;gap:6px;padding:6px 12px;border:1.8px solid rgba(11,11,11,.22);border-radius:999px;background:#fff;width:210px;max-width:100%}
.srch:focus-within{border-color:var(--ink)}
.srch input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:600 13.5px/1.2 inherit}
.inks{display:inline-flex;align-items:center;gap:6px}
.ink{width:20px;height:20px;border:2px solid var(--ink);border-radius:50%;cursor:pointer;padding:0;transition:transform .12s}
.ink.on{transform:scale(1.22);box-shadow:0 0 0 2px var(--page),0 0 0 4px var(--ink)}
.cnt{font:700 12.5px/1 ui-monospace,monospace;color:var(--soft)}

/* Open-paper 2-column gallery: ZERO boxed borders, ZERO dashed stage traps! */
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:72px;row-gap:88px;align-items:start}
.item{position:relative;display:flex;flex-direction:column;gap:5px;min-width:0;scroll-margin-top:76px;overflow:visible;z-index:1}
.item:hover,.item:focus-within,.item.is-open{z-index:50}
.item[hidden]{display:none}
.ihd{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}
.ihd h3{margin:0;font:900 28px/1.08 inherit;letter-spacing:-.035em}
.meta{display:inline-flex;align-items:center;gap:7px;font:700 11.5px/1 ui-monospace,monospace;color:var(--soft);white-space:nowrap}
.src{font-style:normal;padding:2px 7px;border-radius:999px;border:1.5px solid rgba(11,11,11,.18);font:800 10px/1.1 "Avenir Next",Inter,sans-serif;letter-spacing:.03em;text-transform:uppercase;color:var(--ink)}
.src.custom{background:var(--flat);border-color:var(--ink)}
.wd{font-size:15px;line-height:1.35}
.wd b{font-weight:900}
.wd span{color:var(--soft);font-weight:500}
.sub{margin:2px 0 0;font-size:15.5px;line-height:1.4;color:#4a4642;max-width:44ch;min-height:2.8em}

/* Wide, borderless open stage so bursts, Katakana, dropdowns & puffs breathe cleanly */
.stage{min-height:220px;padding:54px 8px 42px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;overflow:visible;position:relative}
.item.tall .stage{min-height:290px;padding:48px 8px 58px}
#c-chat .stage{min-height:460px;padding:24px 8px}
#c-inbox .stage{min-height:310px}
#c-voice .stage{min-height:350px}
#c-drop .stage{min-height:280px}
#c-dropdown .stage{justify-content:flex-start;padding-top:80px;min-height:356px}
#c-split-btn .stage,#c-popover .stage{justify-content:flex-start;padding-top:70px;min-height:260px}
.stage > *{max-width:100%}
.wdemo{display:flex;flex-direction:column;align-items:center;gap:18px;width:100%}
.wbtns{display:flex;flex-wrap:wrap;gap:10px 14px;justify-content:center;position:relative;z-index:10}
.wbtns button{appearance:none;border:0;background:none;padding:2px 0 3px;border-bottom:2.5px solid var(--flat);font:700 13.5px/1.1 inherit;color:var(--ink);cursor:pointer;transition:border-color .12s}
.wbtns button:hover{border-color:var(--ink)}

/* Tiny event readout line matching loud-ui */
.evline{min-height:18px;font:600 12.5px/1.3 ui-monospace,monospace;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* Clean yellow-underlined editorial links under every control */
.links{display:flex;flex-wrap:wrap;align-items:baseline;gap:10px 20px;margin-top:2px}
.links button,.links a{appearance:none;border:0;background:none;padding:0 0 3px;border-bottom:3px solid var(--flat);font:800 14.5px/1.1 inherit;color:var(--ink);text-decoration:none;cursor:pointer;transition:border-color .12s}
.links button:hover,.links a:hover{border-color:var(--ink)}
.links code{margin-left:auto;font:600 11.5px/1.1 ui-monospace,monospace;color:var(--soft);opacity:.78}

.foot{margin-top:110px;padding-top:22px;border-top:1px solid var(--rule);display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;font-size:13.5px;color:var(--soft)}
.foot a{color:var(--ink);font-weight:700;text-decoration:underline;text-decoration-color:var(--flat);text-decoration-thickness:2px;text-underline-offset:3px}

/* Collapsible bottom-right Live Events Drawer (zero wasted gallery width!) */
.evfab{position:fixed;right:18px;bottom:18px;z-index:400;appearance:none;padding:8px 14px;border:2.4px solid var(--ink);border-radius:999px;background:var(--paper);color:var(--ink);font:800 13px/1 inherit;box-shadow:3px 3px 0 var(--flat);cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.evdrawer{position:fixed;right:18px;bottom:64px;z-index:401;width:min(340px,calc(100vw - 36px));max-height:320px;display:flex;flex-direction:column;border:2.6px solid var(--ink);border-radius:16px;background:var(--paper);box-shadow:5px 5px 0 var(--flat);overflow:hidden}
.evdrawer[hidden]{display:none}
.evdh{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-bottom:1.5px solid var(--rule);font:900 13.5px/1 inherit}
.evdh button{appearance:none;border:0;background:none;font:700 12px/1 inherit;color:var(--soft);cursor:pointer;text-decoration:underline}
.evlog{padding:10px 12px;overflow:auto;display:grid;gap:5px;font:600 11.5px/1.35 ui-monospace,monospace}
.ev{padding:5px 8px;border-radius:8px;background:var(--page);border:1px solid var(--rule);word-break:break-word}

.toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%) translateY(calc(100% + 48px));opacity:0;padding:9px 18px;border:2.4px solid var(--ink);border-radius:999px;background:var(--flat);font:900 14px/1 inherit;box-shadow:3px 3px 0 var(--ink);transition:transform .2s,opacity .2s;z-index:999;pointer-events:none}
.toast.on{transform:translateX(-50%) translateY(0);opacity:1}

@media(max-width:960px){
  .hero{grid-template-columns:minmax(0,1fr);gap:24px;padding:30px 0 22px}
  .hero-r{align-items:flex-start;text-align:left}
  .grid{column-gap:44px;row-gap:72px}
}
@media(max-width:740px){
  .topbar-in{padding:10px 16px;gap:8px}
  .tlinks{gap:10px;font-size:12.5px}
  .tlinks .opt{display:none}
  .wrap{padding:0 16px 88px}
  .hero{padding:24px 0 18px}
  .hero h1{font-size:clamp(42px,13vw,60px)}
  .lead{font-size:16.5px}
  .hero-r{align-items:center;text-align:center}
  .jump{display:none}
  .controls{flex-direction:column;align-items:stretch;gap:12px;margin-bottom:26px}
  .srch{width:100%}
  .grid{grid-template-columns:minmax(0,1fr);row-gap:60px}
  .item{padding-bottom:36px;border-bottom:1.5px dashed var(--rule)}
  .item:last-child{border-bottom:0}
  .ihd h3{font-size:24px}
  .stage{min-height:185px;padding:42px 0 34px}
  .links code{margin-left:0;width:100%;margin-top:2px}
}
</style>
</head>
<body>
<header class="topbar">
  <div class="topbar-in">
    <a class="brand" href="../" aria-label="ShikaUI Home">
      <img src="assets/mascots/cat-loud.webp" alt="Z-Loud" width="24" height="24">
      <span>ShikaUI &middot; Z-Loud Vol. 04</span>
    </a>
    <nav class="tlinks" aria-label="Navigation">
      <a class="opt" href="../z-capsule/">Z-Capsule</a>
      <a class="opt" href="../z-sakuga/">Z-Sakuga</a>
      <a class="opt" href="../z-crayon/">Z-Crayon</a>
      <a href="LICENSE-MIT">MIT License</a>
      <button id="snd" type="button">Sound on</button>
    </nav>
  </div>
</header>

<main class="wrap">
  <section class="hero">
    <div>
      <canvas id="hero-splash" class="splash" width="620" height="264" aria-hidden="true"></canvas>
      <h1>Z-Loud</h1>
      <p class="lead">Seventy-four ordinary controls where the sound-effect word is the moving part. Combining all 24 MIT Loud UI controls with 50 original ShikaUI comic-physics controls — painted Katakana strokes, Rope denting, halftones &amp; 26 real MP3 sounds.</p>
      <div class="hacts">
        <a class="ulink" href="#catalog">Browse 74</a>
        <button class="ulink" id="snd2" type="button">Sound on</button>
        <a class="ulink" href="LICENSE-MIT">MIT License</a>
        <div class="cli-inline">
          <span>npx shadcn@latest add https://shikaui.vercel.app/r/z-loud-button.json</span>
          <button type="button" data-copy="npx shadcn@latest add https://shikaui.vercel.app/r/z-loud-button.json">Copy</button>
        </div>
      </div>
    </div>
    <div class="hero-r">
      <loud-dial label="Loudness" value="70" master></loud-dial>
      <p class="hero-cap">This one turns word size, shake, debris &amp; MP3 volume up or down across all 74 controls.</p>
      <div class="mascots">
        <img src="assets/mascots/cat-loud.webp" alt="Megaphone Cat" width="46" height="46">
        <img src="assets/mascots/bot-loud.webp" alt="Button Bot" width="46" height="46">
        <img src="assets/mascots/shiba-loud.webp" alt="DJ Shiba" width="46" height="46">
      </div>
    </div>
  </section>

  <nav class="jump" aria-label="Jump to control">
    ${jumpHtml}
  </nav>

  <div class="controls" id="catalog">
    <div class="cats" role="tablist" aria-label="Filter by category">
      ${catOrder.map((c, i) => `<button class="cb${i === 0 ? ' on' : ''}" type="button" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-cat="${esc(c)}">${esc(catShort[c])}<small>${catCounts[c]}</small></button>`).join('\n      ')}
    </div>
    <div class="tools">
      <label class="srch" aria-label="Search 74 controls">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2l4.8 4.8"/></svg>
        <input id="q" type="search" placeholder="Search 74 controls...">
      </label>
      <div class="inks" id="inks" aria-label="Second ink color">
        ${['#FFD900','#FF5A36','#FF4095','#38BDF8','#22C55E','#A855F7'].map((c, i) => `<button class="ink${i === 0 ? ' on' : ''}" type="button" data-ink="${c}" style="background:${c}" aria-label="Ink ${c}"></button>`).join('')}
      </div>
      <span class="cnt" id="cnt">74 / 74</span>
    </div>
  </div>

  <div class="grid" id="grid">
    ${cardsHtml}
  </div>

  <footer class="foot">
    <span>&copy; 2026 ShikaUI &middot; Vol. 04 Z-Loud &middot; 24 MIT base controls by Justin Finkelman (<a href="LICENSE-MIT">LICENSE-MIT</a>) + 50 original controls by codewithevilxd.</span>
    <span><a href="../">Home</a> &middot; <a href="../z-capsule/">Z-Capsule</a> &middot; <a href="../z-sakuga/">Z-Sakuga</a> &middot; <a href="../z-crayon/">Z-Crayon</a></span>
  </footer>
</main>

<button class="evfab" id="evfab" type="button" aria-expanded="false" aria-controls="evdrawer">Events <span id="evcnt">0</span></button>
<aside class="evdrawer" id="evdrawer" hidden aria-label="Live events monitor">
  <div class="evdh"><span>Live Events</span><button id="ev-clr" type="button">Clear</button></div>
  <div class="evlog" id="evlog"><div class="ev">Click any control to watch live events.</div></div>
</aside>

<div class="toast" id="toast">Copied!</div>
<script src="core.js"></script>
<script src="all.js"></script>
<script>
(() => {
  const toast = document.getElementById('toast');
  let tt = 0;
  const pop = (msg) => { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 1500); };

  // Render authentic painted Katakana "ドン!" hero splash straight from LoudKit ART
  const paintSplash = () => {
    const cv = document.getElementById('hero-splash');
    if (!cv || !window.LoudKit) return;
    const { row, letters, GLYPH } = window.LoudKit;
    const g = cv.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = 310, H = 132;
    cv.width = W * dpr; cv.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const h = 104, r = row(['do', 'n', 'e'], h, -0.04), list = [];
    for (const c of r) {
      for (const [k2, dx, dy] of GLYPH[c.g].l) {
        list.push({
          k: k2, s: c.s,
          m: (o) => {
            o.translate(W / 2 - 4, H - 10);
            o.rotate(-0.045);
            o.translate(c.x - r.w / 2 - (GLYPH[c.g].w * c.s) / 2, -GLYPH[c.g].h * c.s);
            o.scale(c.s, c.s);
            o.translate(dx, dy);
          }
        });
      }
    }
    letters(g, list);
  };
  paintSplash();

  // Global Second-Ink switcher (updates page CSS, hero splash, canvas controls & shadow HTML accents)
  const setInk = (c) => {
    document.documentElement.style.setProperty('--flat', c);
    if (window.Loud) window.Loud.flat = c;
    document.querySelectorAll('.ink').forEach(b => b.classList.toggle('on', b.dataset.ink === c));
    paintSplash();
    document.querySelectorAll('*').forEach(el => {
      if (el._paint && el.cv && window.LoudKit) {
        window.LoudKit.go(el);
        const sr = el.shadowRoot;
        if (sr) sr.querySelectorAll('.tg,.sw.on,.it.on .bx,.row button.on,.bts button.p').forEach(n => { n.style.background = c; });
      }
    });
  };
  document.querySelectorAll('.ink').forEach(b => b.onclick = () => setInk(b.dataset.ink));
  window.addEventListener('loud-ink', (e) => { if (e.detail?.color) setInk(e.detail.color); });

  // Sound mute toggle (sync both header & hero buttons)
  const toggleSnd = () => {
    window.Loud.muted = !window.Loud.muted;
    const lbl = window.Loud.muted ? 'Sound off' : 'Sound on';
    document.getElementById('snd').textContent = lbl;
    document.getElementById('snd2').textContent = lbl;
  };
  document.getElementById('snd').onclick = toggleSnd;
  document.getElementById('snd2').onclick = toggleSnd;

  // Search + category filter (sync jump index too!)
  const items = [...document.querySelectorAll('.item')];
  const jumps = [...document.querySelectorAll('.jump a')];
  let cat = 'All', query = '';
  const filter = () => {
    let n = 0;
    for (const c of items) {
      const ok = (cat === 'All' || c.dataset.cat === cat) && (!query || c.dataset.search.includes(query));
      c.hidden = !ok; if (ok) n++;
    }
    for (const a of jumps) a.hidden = cat !== 'All' && a.dataset.cat !== cat;
    document.getElementById('cnt').textContent = n + ' / 74';
  };
  document.querySelectorAll('.cb').forEach(b => b.onclick = () => {
    cat = b.dataset.cat;
    document.querySelectorAll('.cb').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    filter();
  });
  document.getElementById('q').oninput = (e) => { query = e.target.value.trim().toLowerCase(); filter(); };

  // Copy buttons
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch {}
    const orig = b.textContent;
    b.textContent = 'Copied!';
    pop('Copied to clipboard!');
    setTimeout(() => { b.textContent = orig; }, 1200);
  });

  // Live Events Drawer + Per-Card Readout
  const log = document.getElementById('evlog');
  const fab = document.getElementById('evfab');
  const drawer = document.getElementById('evdrawer');
  const evcnt = document.getElementById('evcnt');
  let evs = [], totalEvs = 0;
  const recordEvent = (tag, event, data, hostEl) => {
    const summary = event + (data !== undefined ? ' · ' + (typeof data === 'string' ? data : JSON.stringify(data)).slice(0, 52) : '');
    const txt = tag + ' · ' + summary;
    evs.unshift(txt); evs = evs.slice(0, 24); totalEvs++;
    evcnt.textContent = totalEvs;
    log.innerHTML = evs.map(t => '<div class="ev">' + t.replace(/</g, '&lt;') + '</div>').join('');
    const card = hostEl ? hostEl.closest('.item') : document.querySelector('.item[data-tag="' + tag + '"]');
    if (card) {
      const line = card.querySelector('.evline');
      if (line) line.textContent = summary;
    }
  };
  fab.onclick = () => {
    const open = drawer.hidden;
    drawer.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
  };
  window.addEventListener('loud-event', (e) => {
    const { tag, event, data } = e.detail || {};
    recordEvent(tag, event, data);
  });
  document.getElementById('ev-clr').onclick = () => { evs = []; totalEvs = 0; evcnt.textContent = '0'; log.innerHTML = '<div class="ev">Cleared — click any control!</div>'; };

  // Also record native click on <loud-button> and helper triggers on <loud-toast>
  document.querySelectorAll('loud-button').forEach(el => el.addEventListener('click', () => recordEvent('loud-button', 'click', undefined, el)));

  // Wire classic vendor helper buttons
  document.querySelectorAll('[data-toast]').forEach(b => b.onclick = () => { const t = document.getElementById('ld-tst'); if (t && t.show) { t.show(b.dataset.toast); recordEvent('loud-toast', 'show', b.dataset.toast, t); } });
  document.querySelectorAll('[data-orb]').forEach(b => b.onclick = () => { const o = document.getElementById('ld-orb'); if (o) o.state = b.dataset.orb; });
  document.querySelectorAll('[data-bell]').forEach(b => b.onclick = () => { const bl = document.getElementById('ld-bel'); if (bl && bl.ring) { bl.ring(Number(b.dataset.bell)); recordEvent('loud-bell', 'ring', '+' + b.dataset.bell, bl); } });
  document.querySelectorAll('[data-prog]').forEach(b => b.onclick = () => {
    const p = document.getElementById('ld-prog'); if (!p) return;
    if (b.dataset.prog === 'reset') { p.value = 0; recordEvent('loud-progress', 'reset', 0, p); return; }
    let v = 0; const iv = setInterval(() => { v += 10; p.value = v; if (v >= 100) clearInterval(iv); }, 160);
  });
  document.querySelectorAll('[data-inbox]').forEach(b => b.onclick = () => {
    const ib = document.getElementById('ld-inb');
    if (ib) {
      ib.items = [
        { from: 'Mina', time: '9:12', text: 'Push the loud build?' },
        { from: 'Ren', time: '9:04', text: 'Katakana brush sheets ready' },
        { from: 'Kai', time: '8:55', text: 'Swipe all three rows' },
      ];
      recordEvent('loud-inbox', 'refill', 3, ib);
    }
  });
  document.querySelectorAll('[data-drop]').forEach(b => b.onclick = () => { const dr = document.getElementById('ld-drp'); const [nm, sz] = b.dataset.drop.split('|'); if (dr && dr.take) dr.take({ name: nm, size: Number(sz) }); });
})();
</script>
</body>
</html>
`
writeFileSync(resolve(ROOT, 'index.html'), indexHtml, 'utf8')
console.log('Built Z-Loud Studio Vol. 04 successfully -> packages/z-loud/')
