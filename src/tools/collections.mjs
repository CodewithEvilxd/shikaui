// Collections directory for ShikaUI's Homepage Portal (`index.html`).
// To add a new collection pack in the future:
// 1. Add its page folder (e.g. `cyber-deck/index.html`) or generate it in `tools/docs.mjs`.
// 2. Append an entry below and run `node tools/docs.mjs`.
export const collections = [
 {
  id: 'z-capsule',
  vol: 'VOL. 01',
  status: 'live',
  title: 'Z-CAPSULE',
  subtitle: 'Dragon Ball Paper-Cut UI Suite',
  href: 'z-capsule/',
  count: 100,
  badge: '100 CONTROLS · LIVE',
  accent: '#FFC629',
  tabIcon: 'nb-capsule.webp',
  titleIcon: 'nb-ssj-crown.webp',
  pocketTag: 'FEATURED ROSTER · #01–#100',
  pocketHand: 'Hover to tilt · Click any card for 3D holo →',
  vaultTitle: 'Z-Capsule Vault',
  vaultSub: '100 live Web Components + 16-bit SFX',
  miniFeatures: [
   { icon: 'nb-radar.webp', label: 'Forms & Auth' },
   { icon: 'nb-space-pod.webp', label: 'Kanban & Data' },
   { icon: 'nb-west-city.webp', label: 'Command & CLI' },
   { icon: 'nb-studio-mic.webp', label: 'Audio & Toys' }
  ],
  foilCards: [
   { sheet: 'assets/heroes-z2.webp', idx: 1, tag: 'SSJ3', r: -12, ty: 12, hx: -14, acc: '#FACC15', bg: 'radial-gradient(circle at 50% 34%,rgba(250,204,21,.48),transparent 68%),linear-gradient(155deg,#2E230B 0%,#120E05 100%)' },
   { sheet: 'assets/legends-z2.webp', idx: 0, tag: 'GOGETA', r: -6, ty: 4, hx: -7, acc: '#38BDF8', bg: 'radial-gradient(circle at 50% 34%,rgba(56,189,248,.5),transparent 68%),linear-gradient(155deg,#0C273A 0%,#06131E 100%)' },
   { sheet: 'assets/aura.webp', idx: 3, tag: 'MUI', r: 0, ty: -4, hx: 0, acc: '#E2E8F0', bg: 'radial-gradient(circle at 50% 34%,rgba(226,232,240,.45),transparent 68%),linear-gradient(155deg,#262B36 0%,#12151C 100%)', center: true },
   { sheet: 'assets/legends-z2.webp', idx: 1, tag: 'BEAST', r: 6, ty: 4, hx: 7, acc: '#FB7185', bg: 'radial-gradient(circle at 50% 34%,rgba(251,113,133,.48),transparent 68%),linear-gradient(155deg,#33111E 0%,#16070D 100%)' },
   { sheet: 'assets/daima-gt.webp', idx: 2, tag: 'SSJ4', r: 12, ty: 12, hx: 14, acc: '#F97316', bg: 'radial-gradient(circle at 50% 34%,rgba(249,115,22,.48),transparent 68%),linear-gradient(155deg,#34170B 0%,#170A05 100%)' }
  ],
  preview: 'gallery/og-preview.jpg',
  sprites: [
   { sheet: 'assets/daima-gt.webp', bg: '#fff4b8', label: 'SSJ4 & Daima' },
   { sheet: 'assets/super-gods.webp', bg: '#dff4ff', label: 'Vegito & Zeno' }
  ],
  summary:
   'All 100 tactile controls from Shikake FM: Kanban sprints, SVG sparklines, live QR passes, 3D billing cards, REST API runners, Markdown editors, MPC drum pads, and the #100 ZenKai Pass — powered by Dragon Ball artwork, Trazo SVGs & synthesized Web Audio SFX.',
  highlights: ['Form & Auth', 'SaaS & Data', 'E-Commerce', 'Dev & CLI', 'Audio & Media']
 },
 {
  id: 'z-sakuga',
  vol: 'VOL. 02',
  status: 'new',
  title: 'Z-SAKUGA',
  subtitle: 'Dragon Ball Canvas VFX & Katakana Suite',
  href: 'z-sakuga/',
  count: 100,
  badge: '100 VFX CONTROLS · NEW',
  accent: '#EF4444',
  tabIcon: 'nb-ki-orb.webp',
  titleIcon: 'nb-shenron.webp',
  pocketTag: 'SAKUGA V2 + CLASSIC · #01–#100',
  pocketHand: 'Hover to fan 5 Z-Sakuga forms →',
  vaultTitle: 'Z-Sakuga FX Vault',
  vaultSub: '100 canvas-physics controls + 38 Katakana SFX',
  miniFeatures: [
   { icon: 'nb-ki-orb.webp', label: 'Yutapon 3D Craters' },
   { icon: 'nb-sword-trunks.webp', label: 'Katana & Z-SlashFX' },
   { icon: 'nb-dragon-ball.webp', label: 'Itano Ki Missiles' },
   { icon: 'nb-shenron.webp', label: '38 Katakana Words' }
  ],
  foilCards: [
   { sheet: 'assets/aura.webp', idx: 1, tag: 'KAIOKEN', r: -12, ty: 12, hx: -14, acc: '#EF4444', bg: 'radial-gradient(circle at 50% 34%,rgba(239,68,68,.5),transparent 68%),linear-gradient(155deg,#3B0D12 0%,#160406 100%)' },
   { sheet: 'assets/aura.webp', idx: 0, tag: 'SSJ', r: -6, ty: 4, hx: -7, acc: '#FACC15', bg: 'radial-gradient(circle at 50% 34%,rgba(250,204,21,.48),transparent 68%),linear-gradient(155deg,#33250A 0%,#140E04 100%)' },
   { sheet: 'assets/super-gods.webp', idx: 2, tag: 'VEGITO', r: 0, ty: -4, hx: 0, acc: '#38BDF8', bg: 'radial-gradient(circle at 50% 34%,rgba(56,189,248,.52),transparent 68%),linear-gradient(155deg,#0B2436 0%,#05101A 100%)', center: true },
   { sheet: 'assets/legends-z2.webp', idx: 3, tag: 'EGO', r: 6, ty: 4, hx: 7, acc: '#A855F7', bg: 'radial-gradient(circle at 50% 34%,rgba(168,85,247,.5),transparent 68%),linear-gradient(155deg,#28123B 0%,#100718 100%)' },
   { sheet: 'assets/villains.webp', idx: 1, tag: 'FRIEZA', r: 12, ty: 12, hx: 14, acc: '#F59E0B', bg: 'radial-gradient(circle at 50% 34%,rgba(245,158,11,.5),transparent 68%),linear-gradient(155deg,#332306 0%,#140D02 100%)' }
  ],
  preview: 'gallery/og-preview.jpg',
  sprites: [
   { sheet: 'assets/fusion.webp', bg: '#ffe4e6', label: 'Gotenks & Fusion' },
   { sheet: 'assets/super-gods.webp', bg: '#e0f2fe', label: 'Katakana Ki VFX' }
  ],
  summary:
   'One hundred Dragon Ball Z Sakuga VFX controls with 60fps spring overshoot, Yutapon 3D craters, Itano corkscrew Ki missiles, 43-frame Super Saiyan Gold spritesheets, 5 live DBZ Aura themes, and 38 brushed Katakana sound-effect vector words — spanning Classic Z primitives through Chat, Card Flip, API Runner, Cropper, Diff Viewer, Calendar, Cargo Queue & Voice Memo.',
  highlights: ['Sakuga v2 (57)', 'Classic Z (44)', '38 Katakana SFX', '5 Aura Themes', 'Zero Deps']
 },
 {
  id: 'z-crayon',
  vol: 'VOL. 03',
  status: 'new',
  title: 'Z-CRAYON',
  subtitle: 'Hand-Drawn Wax & Paper Web Component Suite',
  href: 'z-crayon/',
  count: 100,
  badge: '100 SKETCH CONTROLS · NEW',
  accent: '#105EDC',
  tabImg: 'z-crayon/assets/mascots/fox-yellow.webp',
  titleImg: 'z-crayon/assets/mascots/owl-blue.webp',
  headImgs: ['z-crayon/assets/mascots/bunny-pink.webp', 'z-crayon/assets/mascots/frog-teal.webp'],
  lipImg: 'z-crayon/assets/mascots/cat-purple.webp',
  pocketTag: 'WAX & PAPER · #01–#100',
  pocketHand: '5 crayon mascots · 9 live themes →',
  vaultTitle: 'Z-Crayon Studio',
  vaultSub: '100 wax-crayon controls + 9 live themes',
  miniFeatures: [
   { img: 'z-crayon/assets/mascots/fox-yellow.webp', label: '9 Wax Themes' },
   { img: 'z-crayon/assets/mascots/cat-purple.webp', label: 'Avatar & Audio' },
   { img: 'z-crayon/assets/mascots/owl-blue.webp', label: '48 SVG Icons' },
   { img: 'z-crayon/assets/mascots/bunny-pink.webp', label: '16 Stickers' }
  ],
  foilCards: [
   { img: 'z-crayon/assets/mascots/fox-yellow.webp', tag: 'MILO', r: -12, ty: 12, hx: -14, acc: '#FFCB12', bg: 'linear-gradient(155deg,#FFF4B8 0%,#FDE68A 100%)' },
   { img: 'z-crayon/assets/mascots/bunny-pink.webp', tag: 'PIP', r: -6, ty: 4, hx: -7, acc: '#FF4095', bg: 'linear-gradient(155deg,#FFE4EF 0%,#FBCFE8 100%)' },
   { img: 'z-crayon/assets/mascots/owl-blue.webp', tag: 'BARN', r: 0, ty: -4, hx: 0, acc: '#105EDC', bg: 'linear-gradient(155deg,#E3F1FF 0%,#BFDBFE 100%)', center: true },
   { img: 'z-crayon/assets/mascots/cat-purple.webp', tag: 'NORA', r: 6, ty: 4, hx: 7, acc: '#7838CD', bg: 'linear-gradient(155deg,#EFE6FF 0%,#DDD6FE 100%)' },
   { img: 'z-crayon/assets/mascots/frog-teal.webp', tag: 'KIP', r: 12, ty: 12, hx: 14, acc: '#00B7A3', bg: 'linear-gradient(155deg,#E0F7F3 0%,#99F6E4 100%)' }
  ],
  preview: 'gallery/og-preview.jpg',
  sprites: [
   { sheet: 'assets/daima-gt.webp', bg: '#fff5cc', label: 'Wax & Cream Paper' },
   { sheet: 'assets/super-gods.webp', bg: '#e3f2ff', label: '9 Crayon Themes' }
  ],
  summary:
   'One hundred original hand-drawn wax-crayon Web Components on cream sketchbook paper: nine live theme crayons, 5 illustrated mascots, 48 inline vector icons, 16 doodle stickers, audio player, avatar studio, kanban, chat, timer, diff viewer & voice memo — zero dependencies.',
  highlights: ['Core Craft (25)', 'Forms & Inputs (25)', 'Overlays (20)', 'Widgets (30)', '9 Wax Crayons']
 },
 {
  id: 'z-impact',
  vol: 'VOL. 04',
  status: 'new',
  title: 'Z-IMPACT',
  subtitle: 'Manga SFX & Elastic-Physics Web Component Suite',
  href: 'z-impact/',
  count: 74,
  badge: '74 IMPACT CONTROLS · NEW',
  accent: '#FFD900',
  tabImg: 'z-impact/assets/mascots/cat-impact.webp',
  titleImg: 'z-impact/assets/mascots/bot-impact.webp',
  headImgs: ['z-impact/assets/mascots/cat-impact.webp', 'z-impact/assets/mascots/shiba-impact.webp'],
  lipImg: 'z-impact/assets/mascots/shiba-impact.webp',
  pocketTag: 'MANGA SFX · #01–#74',
  pocketHand: '74 original manga-physics controls →',
  vaultTitle: 'Z-Impact Vault',
  vaultSub: '74 original controls + 20 synthesized SFX',
  miniFeatures: [
   { img: 'z-impact/assets/mascots/cat-impact.webp', label: '24 Core Manga' },
   { img: 'z-impact/assets/mascots/bot-impact.webp', label: '50 Action & Data' },
   { img: 'z-impact/assets/mascots/shiba-impact.webp', label: '20 Web Audio SFX' },
   { img: 'z-impact/assets/mascots/cat-impact.webp', label: 'Elastic & Halftone' }
  ],
  foilCards: [
   { img: 'z-impact/assets/mascots/cat-impact.webp', tag: 'CAT', r: -10, ty: 8, hx: -12, acc: '#FFD900', bg: 'linear-gradient(155deg,#FFF4A8 0%,#FFD900 100%)' },
   { img: 'z-impact/assets/mascots/bot-impact.webp', tag: 'BOT', r: 0, ty: -6, hx: 0, acc: '#FF4095', bg: 'linear-gradient(155deg,#FFE4EF 0%,#FFB3D4 100%)', center: true },
   { img: 'z-impact/assets/mascots/shiba-impact.webp', tag: 'SHIBA', r: 10, ty: 8, hx: 12, acc: '#38BDF8', bg: 'linear-gradient(155deg,#E0F4FF 0%,#93DCFF 100%)' }
  ],
  preview: 'gallery/og-preview.jpg',
  sprites: [
   { sheet: 'assets/daima-gt.webp', bg: '#fef9f5', label: 'Katakana FX' },
   { sheet: 'assets/super-gods.webp', bg: '#fff3a1', label: 'Halftone Dots' }
  ],
  summary:
   'Seventy-four 100% original manga-physics Web Components by codewithevilxd: elastic rail denting, damped spring overshoot, halftone Ben-Day dot fills, flying Katakana impact bursts, 5 live ink palettes & 20 procedural Web Audio SFX — zero dependencies.',
  highlights: ['Core Manga (24)', 'Actions & Forms (25)', 'Widgets & Toys (25)', '20 Synth SFX', 'Zero Deps']
 }
]
