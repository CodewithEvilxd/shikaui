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
  pocketHand: 'Hover to fan 5 holo forms →',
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
  preview: 'gallery/title.jpg',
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
  preview: 'gallery/title.jpg',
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
  tabIcon: 'nb-sp-craft-kit.webp',
  titleIcon: 'nb-sp-orbit-globe.webp',
  pocketTag: 'WAX & PAPER · #01–#100',
  pocketHand: '9 live wax crayons inside →',
  vaultTitle: 'Z-Crayon Studio',
  vaultSub: '100 wax-crayon controls + 9 live themes',
  miniFeatures: [
   { icon: 'nb-sp-craft-kit.webp', label: '9 Wax Crayon Themes' },
   { icon: 'nb-studio-mic.webp', label: 'Audio & Avatar Studio' },
   { icon: 'nb-radar.webp', label: '48 Inline SVG Icons' },
   { icon: 'nb-sp-heart-gem.webp', label: '16 Doodle Stickers' }
  ],
  foilCards: [
   { sheet: 'assets/daima-gt.webp', idx: 0, tag: 'YELLOW', r: -12, ty: 12, hx: -14, acc: '#FFCB12', bg: 'radial-gradient(circle at 50% 34%,rgba(255,203,18,.5),transparent 68%),linear-gradient(155deg,#3A2F08 0%,#161203 100%)' },
   { sheet: 'assets/fusion.webp', idx: 0, tag: 'PINK', r: -6, ty: 4, hx: -7, acc: '#FF4095', bg: 'radial-gradient(circle at 50% 34%,rgba(255,64,149,.5),transparent 68%),linear-gradient(155deg,#381026 0%,#16060F 100%)' },
   { sheet: 'assets/super-gods.webp', idx: 0, tag: 'BLUE', r: 0, ty: -4, hx: 0, acc: '#105EDC', bg: 'radial-gradient(circle at 50% 34%,rgba(16,94,220,.5),transparent 68%),linear-gradient(155deg,#0C2340 0%,#050E1B 100%)', center: true },
   { sheet: 'assets/legends-z2.webp', idx: 2, tag: 'PURPLE', r: 6, ty: 4, hx: 7, acc: '#7838CD', bg: 'radial-gradient(circle at 50% 34%,rgba(120,56,205,.5),transparent 68%),linear-gradient(155deg,#24123E 0%,#0F071A 100%)' },
   { sheet: 'assets/heroes-z2.webp', idx: 0, tag: 'TEAL', r: 12, ty: 12, hx: 14, acc: '#00B7A3', bg: 'radial-gradient(circle at 50% 34%,rgba(0,183,163,.5),transparent 68%),linear-gradient(155deg,#08302B 0%,#031412 100%)' }
  ],
  preview: 'gallery/title.jpg',
  sprites: [
   { sheet: 'assets/daima-gt.webp', bg: '#fff5cc', label: 'Wax & Cream Paper' },
   { sheet: 'assets/super-gods.webp', bg: '#e3f2ff', label: '9 Crayon Themes' }
  ],
  summary:
   'One hundred original hand-drawn wax-crayon Web Components on cream sketchbook paper: nine live theme crayons, 48 inline vector icons, 16 doodle stickers, masking tape, audio player, avatar sketch studio, airmail postcard, date picker, kanban, chat, timer, diff viewer & voice memo — zero dependencies.',
  highlights: ['Core Craft (25)', 'Forms & Inputs (25)', 'Overlays (20)', 'Widgets (30)', '9 Wax Crayons']
 }
]
