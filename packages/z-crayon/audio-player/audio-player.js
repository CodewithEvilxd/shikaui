// Z-Crayon #05 · Sketchbook Audio Player (<crayon-audio-player>) — ShikaUI Vol. 03 (MIT, by codewithevilxd).
// Zero dependencies. Load <script src="audio-player.js"></script>.
// ShikaUI Z-Crayon Core v2: Zero-dependency Shadow DOM Web Component engine (MIT).
// 100% original craft by codewithevilxd · Global 9-crayon live theme (`window.CrayonFX`).
(() => {
'use strict';
if (window.CrayonFX && window.CrayonFX.version >= 2) return;

const CRAYONS = ['yellow', 'orange', 'red', 'pink', 'purple', 'blue', 'teal', 'green', 'graphite'];
const PALETTE = {
  yellow:   { fill: '#ffda2b', paint: '#ffcb12', accent: '#765400', onPaint: '#171d2b', label: 'Sunburst' },
  orange:   { fill: '#ff9945', paint: '#ff7214', accent: '#993a00', onPaint: '#171d2b', label: 'Tangerine' },
  red:      { fill: '#ff686a', paint: '#ec273b', accent: '#aa1930', onPaint: '#fffef5', label: 'Berry' },
  pink:     { fill: '#ff87bb', paint: '#ff4095', accent: '#a31559', onPaint: '#171d2b', label: 'Bubblegum' },
  purple:   { fill: '#be9bff', paint: '#7838cd', accent: '#6723a9', onPaint: '#fffef5', label: 'Grape' },
  blue:     { fill: '#72b3ff', paint: '#105edc', accent: '#174eae', onPaint: '#fffef5', label: 'Cobalt' },
  teal:     { fill: '#43daca', paint: '#00b7a3', accent: '#00665c', onPaint: '#171d2b', label: 'Lagoon' },
  green:    { fill: '#68db8b', paint: '#15bc65', accent: '#006833', onPaint: '#171d2b', label: 'Meadow' },
  graphite: { fill: '#a8b2c6', paint: '#273048', accent: '#273048', onPaint: '#fffef5', label: 'Graphite' },
};

// 48 original crisp hand-inked vector icons (24x24 viewBox)
const ICONS = {
  play: '<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  pause: '<rect x="6" y="5" width="4.5" height="14" rx="1.6" fill="currentColor"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.6" fill="currentColor"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2.4" fill="currentColor"/>',
  previous: '<path d="M6 5v14M18 5l-10 7 10 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
  next: '<path d="M18 5v14M6 5l10 7-10 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
  repeat: '<path d="M4 11V9a3 3 0 0 1 3-3h11M15 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H6M9 21l-3-3 3-3"/>',
  shuffle: '<path d="M4 7h4l8 10h4M4 17h4l3-3.7M13.5 10.2L16 7h4M18 5l2 2-2 2M18 15l2 2-2 2"/>',
  volume: '<path d="M4 9.5h4l5-4v13l-5-4H4z" fill="currentColor"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h4l5-4v13l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6"/>',
  list: '<path d="M8 7h12M8 12h12M8 17h12"/><circle cx="4.5" cy="7" r="1.2" fill="currentColor"/><circle cx="4.5" cy="12" r="1.2" fill="currentColor"/><circle cx="4.5" cy="17" r="1.2" fill="currentColor"/>',
  wave: '<path d="M3 12h2l2-5 3 10 3-8 2 5 2-2h4"/>',
  microphone: '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2-2.5 3.6"/><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
  warning: '<path d="M12 3.5l9 16H3z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none"/>',
  check: '<path d="M4.5 12.5l5 5 10-11" stroke-width="2.9"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  'chevron-down': '<path d="M6 9.5l6 6 6-6"/>',
  'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
  'chevron-left': '<path d="M14.5 6l-6 6 6 6"/>',
  'chevron-up': '<path d="M6 14.5l6-6 6 6"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  external: '<path d="M14 5h5v5M19 5l-9 9M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  more: '<circle cx="6" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15.2 15.2l4.8 4.8"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M5.5 15.5H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v.5"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
  upload: '<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19h14"/>',
  undo: '<path d="M9 14L4 9l5-5M4 9h10a5 5 0 1 1 0 10h-2"/>',
  redo: '<path d="M15 14l5-5-5-5M20 9H10a5 5 0 1 0 0 10h2"/>',
  pencil: '<path d="M4 20l4.5-1 10.5-10.5-3.5-3.5L5 15.5zM13.5 6.5l3.5 3.5"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
  heart: '<path d="M12 20s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.5 3C19.5 15.3 12 20 12 20z" fill="currentColor" fill-opacity=".18"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z" fill="currentColor" fill-opacity=".18"/>',
  bolt: '<path d="M13 2.5L4.5 13h6.5l-1 8.5L19.5 11H13z" fill="currentColor" fill-opacity=".2"/>',
  sparkle: '<path d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z" fill="currentColor" fill-opacity=".2"/>',
  loading: '<path d="M12 3.5a8.5 8.5 0 1 1-7.8 5.2"/>',
  calendar: '<rect x="3.5" y="5.5" width="17" height="15" rx="2.4"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/>',
  home: '<path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  mail: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4.5 7.5L12 13l7.5-5.5"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
};

// 16 original cute hand-inked crayon vector stickers (48x48 viewBox)
const STICKERS = {
  note: '<path d="M18 35V12l19-4v22" fill="none" stroke="#171d2b" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="13" cy="36" rx="6" ry="4.5" fill="#72b3ff" stroke="#171d2b" stroke-width="3"/><ellipse cx="32" cy="31" rx="6" ry="4.5" fill="#ff87bb" stroke="#171d2b" stroke-width="3"/>',
  bolt: '<path d="M27 5L9 26h13l-2 17 19-21H26z" fill="#ffda2b" stroke="#171d2b" stroke-width="3" stroke-linejoin="round"/>',
  star: '<path d="M24 5l5.4 11.4L42 18l-9.2 8.7 2.2 12.6L24 33.4 13 39.3l2.2-12.6L6 18l12.6-1.6z" fill="#ffcb12" stroke="#171d2b" stroke-width="3" stroke-linejoin="round"/>',
  heart: '<path d="M24 41S6 30 6 17.5A8.8 8.8 0 0 1 24 13a8.8 8.8 0 0 1 18 4.5C42 30 24 41 24 41z" fill="#ff686a" stroke="#171d2b" stroke-width="3" stroke-linejoin="round"/><path d="M14 15q2-4 6-3" fill="none" stroke="#fffef8" stroke-width="2.6" stroke-linecap="round"/>',
  sparkle: '<path d="M24 4l4.5 14L43 23l-14.5 5L24 43l-4.5-15L5 23l14.5-5z" fill="#ffda2b" stroke="#171d2b" stroke-width="3" stroke-linejoin="round"/>',
  zigzag: '<path d="M6 31l7-14 7 14 7-14 7 14 8-14" fill="none" stroke="#15bc65" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 31l7-14 7 14 7-14 7 14 8-14" fill="none" stroke="#171d2b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  curl: '<path d="M8 32c6-16 20-16 22-4s-10 10-8-2 12-12 18-4" fill="none" stroke="#7838cd" stroke-width="4" stroke-linecap="round"/>',
  sun: '<circle cx="24" cy="24" r="10" fill="#ffda2b" stroke="#171d2b" stroke-width="3"/><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.5 10.5l3.5 3.5M34 34l3.5 3.5M37.5 10.5L34 14M14 34l-3.5 3.5" stroke="#ff7214" stroke-width="3.2" stroke-linecap="round"/>',
  burst: '<path d="M24 4l4 10 10-4-4 10 10 4-10 4 4 10-10-4-4 10-4-10-10 4 4-10-10-4 10-4-4-10 10 4z" fill="#ff9945" stroke="#171d2b" stroke-width="2.6" stroke-linejoin="round"/>',
  swirl: '<path d="M24 24c0-3 4-4 5-1 2 5-5 9-10 6-6-4-6-13 1-17 9-5 20 1 20 12 0 12-11 19-23 15" fill="none" stroke="#00b7a3" stroke-width="3.6" stroke-linecap="round"/>',
  arrow: '<path d="M7 27c8-12 20-12 31-2M32 14l7 11-12 2" fill="none" stroke="#105edc" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>',
  flower: '<circle cx="24" cy="14" r="6" fill="#ff87bb" stroke="#171d2b" stroke-width="2.4"/><circle cx="34" cy="22" r="6" fill="#ff87bb" stroke="#171d2b" stroke-width="2.4"/><circle cx="30" cy="34" r="6" fill="#ff87bb" stroke="#171d2b" stroke-width="2.4"/><circle cx="18" cy="34" r="6" fill="#ff87bb" stroke="#171d2b" stroke-width="2.4"/><circle cx="14" cy="22" r="6" fill="#ff87bb" stroke="#171d2b" stroke-width="2.4"/><circle cx="24" cy="24" r="6" fill="#ffda2b" stroke="#171d2b" stroke-width="2.6"/>',
  planet: '<ellipse cx="24" cy="26" rx="20" ry="7" transform="rotate(-18 24 26)" fill="none" stroke="#ffcb12" stroke-width="5"/><circle cx="24" cy="24" r="12" fill="#be9bff" stroke="#171d2b" stroke-width="3"/><path d="M7 31c9 4 27-2 35-10" fill="none" stroke="#ffcb12" stroke-width="4.2" stroke-linecap="round"/><path d="M18 18q3-3 7-3" stroke="#fffef8" stroke-width="2.4" stroke-linecap="round"/>',
  rainbow: '<path d="M7 35a17 17 0 0 1 34 0" fill="none" stroke="#ec273b" stroke-width="4.5" stroke-linecap="round"/><path d="M12 35a12 12 0 0 1 24 0" fill="none" stroke="#ffcb12" stroke-width="4.5" stroke-linecap="round"/><path d="M17 35a7 7 0 0 1 14 0" fill="none" stroke="#15bc65" stroke-width="4.5" stroke-linecap="round"/><path d="M6 35a18 18 0 0 1 36 0" fill="none" stroke="#171d2b" stroke-width="1.6"/>',
  kite: '<path d="M24 5l13 15-13 16-13-16z" fill="#43daca" stroke="#171d2b" stroke-width="3" stroke-linejoin="round"/><path d="M24 5v31M11 20h26M24 36q-5 5 2 8" fill="none" stroke="#171d2b" stroke-width="2.4" stroke-linecap="round"/>',
  cassette: '<rect x="5" y="11" width="38" height="26" rx="4" fill="#ff9945" stroke="#171d2b" stroke-width="3"/><rect x="10" y="16" width="28" height="11" rx="2" fill="#fffef8" stroke="#171d2b" stroke-width="2.2"/><circle cx="17.5" cy="21.5" r="3.4" fill="#171d2b"/><circle cx="30.5" cy="21.5" r="3.4" fill="#171d2b"/><path d="M14 37l2-5h16l2 5" fill="#171d2b"/>',
};

const detectBase = (sub) => {
  const key = sub === 'fonts' ? 'CRAYON_FONTS_BASE' : 'CRAYON_ASSETS_BASE';
  if (typeof window[key] === 'string' && window[key]) {
    return window[key].replace(/\/?$/, '/');
  }
  const src = document.currentScript?.src || '';
  const m = src.match(/^(.*\/z-crayon)\//);
  if (m) return `${m[1]}/${sub}/`;
  if (location.pathname.includes('/z-crayon/')) {
    const idx = location.pathname.indexOf('/z-crayon/');
    return `${location.origin}${location.pathname.slice(0, idx)}/z-crayon/${sub}/`;
  }
  return `https://shikaui.vercel.app/z-crayon/${sub}/`;
};

const ASSETS = detectBase('assets');
const FONTS = detectBase('fonts');

if (!document.getElementById('crayon-fx-fonts')) {
  const st = document.createElement('style');
  st.id = 'crayon-fx-fonts';
  st.textContent = `
@font-face{font-family:"CrayonHand";src:url("${FONTS}patrick-hand.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"CrayonMarker";src:url("${FONTS}kalam-bold.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap}
  `.trim();
  (document.head || document.documentElement).appendChild(st);
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const iconHtml = (name, extraClass = '') => {
  const body = ICONS[name] || ICONS.sparkle;
  return `<span class="cr-icon${extraClass ? ' ' + extraClass : ''}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg></span>`;
};
const stickerHtml = (name, extraClass = '') => {
  const body = STICKERS[name] || STICKERS.star;
  return `<span class="cr-sticker${extraClass ? ' ' + extraClass : ''}" aria-hidden="true"><svg viewBox="0 0 48 48">${body}</svg></span>`;
};

const copyText = async (text) => {
  try { await navigator.clipboard.writeText(String(text)); return true; }
  catch {
    try {
      const ta = document.createElement('textarea'); ta.value = String(text); ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); return true;
    } catch { return false; }
  }
};

// Dismiss helper that works cleanly across Shadow DOM boundaries + Escape key
const bindDismiss = (host, onClose) => {
  const onDocClick = (e) => {
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
    if (!path.includes(host)) onClose();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') onClose();
  };
  document.addEventListener('pointerdown', onDocClick);
  document.addEventListener('keydown', onKey);
  return () => {
    document.removeEventListener('pointerdown', onDocClick);
    document.removeEventListener('keydown', onKey);
  };
};

// Body-level Shadow DOM portal for modals, drawers, command palettes & toasts
// (avoids CSS transform/overflow trapping inside any parent card or grid)
const openPortal = (owner, extraCss, html, bindFn) => {
  const wrap = document.createElement('div');
  const col = (owner && owner.getAttribute && owner.getAttribute('data-crayon')) || globalColor;
  wrap.setAttribute('data-crayon', col);
  wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:auto';
  const sr = wrap.attachShadow({ mode: 'open' });
  sr.innerHTML = `<style>${BASE_CSS}\n:host{display:block;position:fixed;inset:0}\n${extraCss || ''}</style>${html}`;
  document.body.appendChild(wrap);
  const close = () => {
    document.removeEventListener('keydown', onKey);
    if (wrap.parentNode) wrap.remove();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  if (typeof bindFn === 'function') bindFn({ root: sr, close, $: (s) => sr.querySelector(s), $$: (s) => [...sr.querySelectorAll(s)] });
  return close;
};

let toastPortal = null;
const showToast = (title, body = '', color = globalColor, duration = 2600) => {
  if (!toastPortal || !toastPortal.isConnected) {
    toastPortal = document.createElement('div');
    toastPortal.id = 'crayon-fx-toast-stack';
    toastPortal.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147483500;display:flex;flex-direction:column;gap:10px;pointer-events:none;max-width:min(320px,calc(100vw - 32px))';
    document.body.appendChild(toastPortal);
  }
  const item = document.createElement('div');
  item.setAttribute('data-crayon', PALETTE[color] ? color : globalColor);
  item.style.cssText = 'pointer-events:auto';
  const sr = item.attachShadow({ mode: 'open' });
  sr.innerHTML = `<style>${BASE_CSS}\n.t{display:flex;align-items:center;gap:.6rem;padding:.65rem .8rem;min-width:220px;animation:tin .2s cubic-bezier(.3,1.4,.4,1)}@keyframes tin{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}</style>
  <div class="cr-popup t" role="status">${iconHtml('check')}<div style="flex:1;min-width:0"><strong style="display:block;font-family:var(--cr-marker);line-height:1.15">${esc(title)}</strong>${body ? `<span class="cr-muted" style="font-size:.88rem">${esc(body)}</span>` : ''}</div><button class="cr-ibtn is-sm" id="x" type="button" aria-label="Close">${iconHtml('close')}</button></div>`;
  const kill = () => item.remove();
  sr.querySelector('#x').addEventListener('click', kill);
  toastPortal.appendChild(item);
  setTimeout(kill, duration);
};

let audioCtx = null;
let muted = false;
const ensureAC = () => {
  if (muted) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
};
const sfx = (kind = 'tap') => {
  try {
    const ac = ensureAC();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator(), g = ac.createGain();
    if (kind === 'pop') {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(340, t); osc.frequency.exponentialRampToValueAtTime(680, t + 0.055);
      g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + 0.085);
    } else if (kind === 'chime') {
      [[523.25, 0], [659.25, 0.05], [783.99, 0.1]].forEach(([f, off]) => {
        const o = ac.createOscillator(), gn = ac.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, t + off);
        gn.gain.setValueAtTime(0.045, t + off); gn.gain.exponentialRampToValueAtTime(0.001, t + off + 0.16);
        o.connect(gn); gn.connect(ac.destination); o.start(t + off); o.stop(t + off + 0.17);
      });
    } else if (kind === 'tick') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(920, t);
      g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
      osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + 0.032);
    } else if (kind === 'trash') {
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(240, t); osc.frequency.exponentialRampToValueAtTime(95, t + 0.11);
      g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + 0.125);
    } else {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(520, t); osc.frequency.exponentialRampToValueAtTime(300, t + 0.04);
      g.gain.setValueAtTime(0.045, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + 0.055);
    }
  } catch {}
};

// 100% original sketchbook SVG portrait generator
const AV_SKIN = ['#f9d7c0', '#efc09f', '#d59a72', '#a86c49', '#6e4229'];
const AV_HAIR = ['#1e2230', '#5b3a24', '#c57b2a', '#d64545', '#6b48b8', '#25807a'];
const AV_SHIRT = ['#ffda2b', '#ff87bb', '#72b3ff', '#68db8b', '#be9bff', '#ff9945', '#43daca'];
const AV_BG = ['#fff5cc', '#e3f2ff', '#ffe6f0', '#e5f9eb', '#f0e8ff', '#fff0df', '#e0f7f4'];
const hashStr = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
};
const avatarSvg = (opts = {}) => {
  const seed = hashStr(String(opts.seed || 'shika'));
  const skin = AV_SKIN[(opts.skin ?? seed) % AV_SKIN.length];
  const hair = AV_HAIR[(opts.hairColor ?? (seed >> 3)) % AV_HAIR.length];
  const shirt = AV_SHIRT[(opts.shirt ?? (seed >> 6)) % AV_SHIRT.length];
  const bg = AV_BG[(opts.bg ?? (seed >> 9)) % AV_BG.length];
  const hairStyle = (opts.hairStyle ?? (seed >> 12)) % 4;
  const expr = (opts.expr ?? (seed >> 15)) % 4;
  const glasses = opts.glasses ?? ((seed >> 18) % 3 === 0);
  const hairPath = [
    `<path d="M23 48c0-20 12-30 27-30s27 10 27 30c-5-8-14-12-27-12s-22 4-27 12z" fill="${hair}" stroke="#171d2b" stroke-width="2.6" stroke-linejoin="round"/>`,
    `<path d="M20 58c-2-24 10-40 30-40s32 16 30 40c-6-2-8-16-8-22-9 6-22 7-44 0 0 6-2 20-8 22z" fill="${hair}" stroke="#171d2b" stroke-width="2.6" stroke-linejoin="round"/>`,
    `<path d="M24 44l4-18 11 8 11-12 10 12 12-8 4 18c-8-7-44-7-52 0z" fill="${hair}" stroke="#171d2b" stroke-width="2.6" stroke-linejoin="round"/>`,
    `<circle cx="50" cy="20" r="10" fill="${hair}" stroke="#171d2b" stroke-width="2.6"/><path d="M24 49c0-19 12-28 26-28s26 9 26 28c-6-9-16-12-26-12s-20 3-26 12z" fill="${hair}" stroke="#171d2b" stroke-width="2.6"/>`,
  ][hairStyle];
  const mouthPath = [
    `<path d="M41 62q9 8 18 0" fill="none" stroke="#171d2b" stroke-width="2.6" stroke-linecap="round"/>`,
    `<path d="M41 63q9 11 18 0z" fill="#fffef8" stroke="#171d2b" stroke-width="2.3" stroke-linejoin="round"/>`,
    `<path d="M42 64h16" fill="none" stroke="#171d2b" stroke-width="2.6" stroke-linecap="round"/>`,
    `<circle cx="50" cy="64" r="4" fill="#ff686a" stroke="#171d2b" stroke-width="2.2"/>`,
  ][expr];
  const glassSvg = glasses
    ? `<circle cx="40" cy="51" r="7.5" fill="none" stroke="#171d2b" stroke-width="2.3"/><circle cx="60" cy="51" r="7.5" fill="none" stroke="#171d2b" stroke-width="2.3"/><path d="M47.5 51h5" stroke="#171d2b" stroke-width="2.3"/>`
    : '';
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sketchbook avatar">
    <rect x="2" y="2" width="96" height="96" rx="20" fill="${bg}" stroke="#171d2b" stroke-width="3"/>
    <circle cx="80" cy="20" r="3" fill="#ffcb12" opacity=".7"/>
    <path d="M18 96c2-18 14-26 32-26s30 8 32 26z" fill="${shirt}" stroke="#171d2b" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M43 68v8q7 5 14 0v-8" fill="${skin}" stroke="#171d2b" stroke-width="2.4"/>
    <circle cx="24" cy="52" r="5" fill="${skin}" stroke="#171d2b" stroke-width="2.2"/>
    <circle cx="76" cy="52" r="5" fill="${skin}" stroke="#171d2b" stroke-width="2.2"/>
    <ellipse cx="50" cy="50" rx="25" ry="26" fill="${skin}" stroke="#171d2b" stroke-width="2.8"/>
    <circle cx="40" cy="51" r="2.7" fill="#171d2b"/><circle cx="60" cy="51" r="2.7" fill="#171d2b"/>
    <circle cx="33" cy="58" r="4" fill="#ff87bb" opacity=".45"/><circle cx="67" cy="58" r="4" fill="#ff87bb" opacity=".45"/>
    <path d="M50 51l-2 6h4" fill="none" stroke="#171d2b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    ${mouthPath}${glassSvg}${hairPath}
  </svg>`;
};

// Shared base CSS inside Shadow DOM
const BASE_CSS = `
:host{
  --cr-ink:#171d2b; --cr-muted:#48506a; --cr-paper:#fffaf0; --cr-sheet:#fffef8;
  --cr-focus:#114bbd; --cr-danger:#a01d39;
  --cr-hand:"CrayonHand","Patrick Hand","ShikaBody","Comic Sans MS",cursive;
  --cr-marker:"CrayonMarker","Kalam","ShikaGabarito",var(--cr-hand);
  --cr-mono:"ShikaGeistMono",ui-monospace,SFMono-Regular,Consolas,monospace;
  --cr-grain:url("${ASSETS}paper.svg"); --cr-wax:url("${ASSETS}wax.svg");
  --cr-mark:url("${ASSETS}mark.svg"); --cr-scrawl:url("${ASSETS}scrawl.svg");
  --cr-scrawl-sq:url("${ASSETS}scrawl-square.svg");
  --cr-rail:url("${ASSETS}rail.svg"); --cr-vrail:url("${ASSETS}rail-vertical.svg");
  --cr-fill:#ffda2b; --cr-paint:#ffcb12; --cr-accent:#765400; --cr-on-paint:#171d2b;
  display:inline-block; box-sizing:border-box;
  font:400 17px/1.32 var(--cr-hand); color:var(--cr-ink);
  max-width:100%;
}
:host([block]){display:block;width:100%}
:host([hidden]){display:none!important}
:host([data-crayon="yellow"]){--cr-fill:#ffda2b;--cr-paint:#ffcb12;--cr-accent:#765400;--cr-on-paint:#171d2b}
:host([data-crayon="orange"]){--cr-fill:#ff9945;--cr-paint:#ff7214;--cr-accent:#993a00;--cr-on-paint:#171d2b}
:host([data-crayon="red"]){--cr-fill:#ff686a;--cr-paint:#ec273b;--cr-accent:#aa1930;--cr-on-paint:#fffef5}
:host([data-crayon="pink"]){--cr-fill:#ff87bb;--cr-paint:#ff4095;--cr-accent:#a31559;--cr-on-paint:#171d2b}
:host([data-crayon="purple"]){--cr-fill:#be9bff;--cr-paint:#7838cd;--cr-accent:#6723a9;--cr-on-paint:#fffef5}
:host([data-crayon="blue"]){--cr-fill:#72b3ff;--cr-paint:#105edc;--cr-accent:#174eae;--cr-on-paint:#fffef5}
:host([data-crayon="teal"]){--cr-fill:#43daca;--cr-paint:#00b7a3;--cr-accent:#00665c;--cr-on-paint:#171d2b}
:host([data-crayon="green"]){--cr-fill:#68db8b;--cr-paint:#15bc65;--cr-accent:#006833;--cr-on-paint:#171d2b}
:host([data-crayon="graphite"]){--cr-fill:#a8b2c6;--cr-paint:#273048;--cr-accent:#273048;--cr-on-paint:#fffef5}
*,*::before,*::after{box-sizing:border-box}
button,input,textarea,select{font:inherit;color:inherit}
:focus-visible{outline:2.5px dashed var(--cr-focus);outline-offset:3px}
.cr-icon,.cr-sticker{display:inline-flex;align-items:center;justify-content:center;flex:none;width:1em;height:1em;vertical-align:-.14em;pointer-events:none;user-select:none}
.cr-icon svg,.cr-sticker svg{width:100%;height:100%;display:block}
.cr-icon.is-accent{color:var(--cr-paint)}
.cr-sticker{font-size:3rem}
.cr-spin{animation:cr-spin 1s linear infinite}
@keyframes cr-spin{to{transform:rotate(360deg)}}
@keyframes cr-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.cr-shake{animation:cr-shake .28s ease-in-out}
.cr-btn{
  appearance:none;position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.35em;
  min-height:2.45rem;min-width:2.45rem;padding:.34em 1.05em .22em;border:0;border-radius:999px;
  background:transparent;color:var(--cr-ink);font:700 1.05rem/1.15 var(--cr-marker);
  cursor:pointer;user-select:none;touch-action:manipulation;text-decoration:none;
  transition:transform .16s ease-out,opacity .15s;
}
.cr-btn:not(.is-ghost)::before{
  content:"";position:absolute;inset:-.2rem;pointer-events:none;
  border:0 solid transparent;border-image:url("${ASSETS}pill.svg") 26 36 / .95rem 1.35rem stretch;
}
.cr-btn.is-solid{background:var(--cr-fill) var(--cr-wax) center/180px}
.cr-btn.is-outline{background:var(--cr-sheet)}
.cr-btn.is-ghost{padding-inline:.65em}
.cr-btn.is-sm{min-height:2.05rem;font-size:.9rem;padding:.24em .82em .14em}
.cr-btn.is-lg{min-height:3rem;font-size:1.25rem;padding:.42em 1.32em .26em}
.cr-btn.is-pressed,.cr-btn[aria-pressed="true"]{isolation:isolate;background:transparent}
.cr-btn.is-pressed::after,.cr-btn[aria-pressed="true"]::after{
  content:"";position:absolute;inset:-5% 0;z-index:-1;pointer-events:none;
  background:var(--cr-fill) var(--cr-wax) center/170px;
  -webkit-mask:var(--cr-scrawl) center/100% 100% no-repeat;mask:var(--cr-scrawl) center/100% 100% no-repeat;
}
.cr-btn:disabled{opacity:.5;cursor:not-allowed}
@media(hover:hover){
  .cr-btn:not(:disabled):hover{transform:rotate(-2.4deg) scale(1.04)}
  .cr-btn.is-ghost:not(:disabled):hover{background:color-mix(in srgb,var(--cr-fill) 36%,transparent)}
}
.cr-btn:not(:disabled):active{transform:rotate(1.6deg) scale(.95)}
.cr-ibtn{
  appearance:none;position:relative;isolation:isolate;display:inline-grid;place-items:center;
  width:2.5rem;height:2.5rem;border:0;border-radius:50%;padding:0;background:transparent;
  color:var(--cr-ink);cursor:pointer;font-size:1.22rem;transition:transform .16s ease-out;
}
.cr-ibtn.is-sm{width:2rem;height:2rem;font-size:1rem}
.cr-ibtn.is-lg{width:3.1rem;height:3.1rem;font-size:1.5rem}
.cr-ibtn:not(.is-ghost)::before{
  content:"";position:absolute;inset:-8%;z-index:-1;pointer-events:none;
  background:url("${ASSETS}disc.svg") center/contain no-repeat;
}
.cr-ibtn.is-solid::after,.cr-ibtn[aria-pressed="true"]::after{
  content:"";position:absolute;inset:-8%;z-index:-1;pointer-events:none;
  background:var(--cr-fill) var(--cr-wax) center/120px;
  -webkit-mask:url("${ASSETS}disc-fill.svg") center/contain no-repeat;mask:url("${ASSETS}disc-fill.svg") center/contain no-repeat;
}
.cr-ibtn:hover:not(:disabled){transform:rotate(-5deg) scale(1.06)}
.cr-ibtn:active:not(:disabled){transform:rotate(3deg) scale(.93)}
.cr-ibtn:disabled{opacity:.48;cursor:not-allowed}
.cr-play{
  appearance:none;position:relative;display:inline-grid;place-items:center;width:4.4rem;aspect-ratio:1;
  border:0;background:url("${ASSETS}disc.svg") center/contain no-repeat;
  color:var(--cr-on-paint);cursor:pointer;transition:transform .16s ease-out;
}
.cr-play.is-sm{width:3rem}
.cr-play.is-lg{width:5.6rem}
.cr-play::before,.cr-play::after{content:"";position:absolute;inset:0;pointer-events:none}
.cr-play::before{background:var(--cr-paint) var(--cr-wax) center/120px;-webkit-mask:url("${ASSETS}disc-fill.svg") center/contain no-repeat;mask:url("${ASSETS}disc-fill.svg") center/contain no-repeat}
.cr-play::after{background:var(--cr-sheet);-webkit-mask:url("${ASSETS}glint.svg") center/contain no-repeat;mask:url("${ASSETS}glint.svg") center/contain no-repeat}
.cr-play .cr-icon{position:relative;width:44%;height:44%;transform:translate(4%,-2%)}
.cr-play.is-playing .cr-icon{transform:translate(0,-2%)}
.cr-play:hover{transform:rotate(-3deg) scale(1.05)}
.cr-play:active{transform:rotate(2deg) scale(.94)}
.cr-card{
  position:relative;padding:1rem 1.1rem;min-width:0;
  border:.32rem solid transparent;border-image:url("${ASSETS}frame.svg") 26 / .95rem stretch;
  border-radius:.82rem .64rem .78rem .72rem;background:var(--cr-sheet);
  box-shadow:3px 4px 0 var(--cr-ink);color:var(--cr-ink);
}
.cr-paper{
  position:relative;padding:.95rem 1.1rem;border-radius:.75rem;
  background:var(--cr-paper) var(--cr-grain) center/240px;color:var(--cr-ink);
  border:2px solid color-mix(in srgb,var(--cr-ink) 22%,transparent);
}
.cr-taped::before{
  content:"";position:absolute;top:-.78rem;left:50%;width:min(5.2rem,55%);height:1.25rem;
  transform:translateX(-50%) rotate(-3.5deg);opacity:.82;pointer-events:none;z-index:2;
  background:var(--cr-fill) var(--cr-wax) center/132px;
  clip-path:polygon(0 0,100% 0,97% 15%,99% 35%,97% 50%,100% 80%,99% 100%,0 98%,3% 81%,1% 60%,3% 40%,0 24%,2% 12%);
}
.cr-badge{
  display:inline-flex;align-items:center;gap:.26em;min-height:1.55rem;padding:.12rem .52rem .06rem;
  border:1.7px solid var(--cr-ink);border-radius:.52rem .68rem .55rem .49rem/.62rem .48rem .55rem .69rem;
  background:var(--cr-fill) var(--cr-wax) center/152px;color:var(--cr-ink);
  font:700 .88rem/1.1 var(--cr-marker);vertical-align:middle;
}
.cr-kbd{
  display:inline-flex;align-items:center;justify-content:center;min-width:1.6rem;min-height:1.55rem;
  padding:.1rem .38rem .05rem;border:1.7px solid var(--cr-ink);border-radius:.4rem .3rem .38rem .35rem;
  background:var(--cr-sheet);box-shadow:1px 2px 0 var(--cr-ink);font:700 .85rem/1 var(--cr-marker);
}
.cr-lbl{display:block;font:700 1.02rem/1.2 var(--cr-marker);color:var(--cr-ink);margin-bottom:.25rem}
.cr-muted{color:var(--cr-muted);font-size:.94rem}
.cr-accent{color:var(--cr-accent)}
.cr-danger{color:var(--cr-danger)}
.cr-hl{position:relative;display:inline-block;isolation:isolate}
.cr-hl::before{
  content:"";position:absolute;inset:24% -.22em 4%;z-index:-1;pointer-events:none;
  background:var(--cr-fill);-webkit-mask:var(--cr-mark) center/100% 100% no-repeat;
  mask:var(--cr-mark) center/100% 100% no-repeat;transform:rotate(-1.3deg);
}
.cr-input{
  display:block;width:100%;min-height:2.55rem;padding:.3rem .65rem .38rem;
  border:.24rem solid transparent;border-image:url("${ASSETS}frame.svg") 26 / .8rem stretch;
  border-radius:.7rem .6rem .68rem .58rem;background-color:var(--cr-sheet);
  color:var(--cr-ink);font:400 1.02rem/1.28 var(--cr-hand);
}
.cr-input:focus{outline:2.5px dashed var(--cr-focus);outline-offset:2px}
.cr-input.is-bad{border-color:var(--cr-danger);outline-color:var(--cr-danger)}
.cr-rail{display:block;height:.68rem;width:100%;background:var(--cr-ink);-webkit-mask:var(--cr-rail) center/100% 100% no-repeat;mask:var(--cr-rail) center/100% 100% no-repeat}
.cr-rail.is-paint{background:var(--cr-paint)}
.cr-vrail{display:block;width:.68rem;height:3.2rem;background:var(--cr-ink);-webkit-mask:var(--cr-vrail) center/100% 100% no-repeat;mask:var(--cr-vrail) center/100% 100% no-repeat}
.cr-vrail.is-paint{background:var(--cr-paint)}
.cr-popup{
  position:relative;background:var(--cr-paper) var(--cr-grain) center/240px;
  border:.28rem solid transparent;border-image:url("${ASSETS}frame.svg") 26 / .9rem stretch;
  border-radius:.78rem .72rem .92rem .8rem;box-shadow:3px 4px 0 var(--cr-ink);padding:.75rem .9rem;
}
.cr-row{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}
.cr-stack{display:grid;gap:.5rem;min-width:0}
.cr-check-box{
  position:relative;isolation:isolate;display:inline-grid;place-items:center;flex:none;
  width:1.42rem;height:1.42rem;background:var(--cr-sheet);border-radius:4px;cursor:pointer;
}
.cr-check-box::before{content:"";position:absolute;inset:-14%;background:url("${ASSETS}box.svg") center/contain no-repeat}
.cr-check-box.on::after{
  content:"";position:absolute;inset:-14%;z-index:-1;background:var(--cr-fill) var(--cr-wax) center/160px;
  -webkit-mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;
  transform:rotate(-5deg);
}
.cr-sw-track{
  position:relative;isolation:isolate;display:inline-flex;align-items:center;flex:none;
  width:2.85rem;height:1.58rem;padding:0 .16rem;border:0;border-radius:999px;
  background:var(--cr-sheet);cursor:pointer;
}
.cr-sw-track::after{content:"";position:absolute;inset:-14% -10%;background:url("${ASSETS}switch.svg") center/100% 100% no-repeat;pointer-events:none}
.cr-sw-track.on::before{
  content:"";position:absolute;inset:-2%;z-index:-1;background:var(--cr-fill) var(--cr-wax) center/160px;
  -webkit-mask:var(--cr-scrawl) center/108% 112% no-repeat;mask:var(--cr-scrawl) center/108% 112% no-repeat;border-radius:999px;
}
.cr-sw-thumb{
  width:1.05rem;height:1.05rem;border-radius:49% 53% 48% 47%;
  background:var(--cr-ink) var(--cr-wax) center/180px;border:1.5px solid var(--cr-ink);
  transition:transform .16s cubic-bezier(.3,1.25,.4,1);
}
.cr-sw-track.on .cr-sw-thumb{transform:translateX(1.26rem)}
.cr-rd-dot{
  position:relative;display:inline-grid;place-items:center;flex:none;width:1.42rem;height:1.42rem;
  border-radius:50%;background:url("${ASSETS}disc.svg") center/116% 116% no-repeat;
}
.cr-rd-dot.on::before{
  content:"";width:84%;height:84%;background:var(--cr-fill) var(--cr-wax) center/140px;
  -webkit-mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;
}
.cr-rd-dot.on::after{content:"";position:absolute;width:44%;height:44%;border-radius:50%;background:var(--cr-ink)}
.cr-bar{
  position:relative;height:1rem;width:100%;border-radius:.55rem .68rem .52rem .46rem;
  border:.15rem solid transparent;border-image:url("${ASSETS}pill.svg") 26 36 / .4rem .58rem stretch;
  background:var(--cr-sheet);overflow:hidden;
}
.cr-bar-fill{
  height:100%;border-radius:inherit;
  background:repeating-linear-gradient(-45deg,var(--cr-paint) 0 4px,color-mix(in srgb,var(--cr-paint) 68%,var(--cr-sheet)) 4px 7px);
  background-size:160px;transition:width .24s ease-out;
}
.cr-seg{
  display:inline-flex;flex-wrap:wrap;gap:.12rem;padding:.18rem;
  border:2px solid transparent;border-image:url("${ASSETS}frame.svg") 26 / .8rem stretch;
  border-radius:.78rem .88rem .64rem .74rem;background:var(--cr-sheet);
}
.cr-seg button,.cr-tab{
  position:relative;isolation:isolate;appearance:none;border:0;background:transparent;
  padding:.3rem .78rem .2rem;border-radius:.45rem;cursor:pointer;
  font:700 .98rem/1.15 var(--cr-marker);color:var(--cr-ink);
}
.cr-seg button.on::before,.cr-tab.on::before{
  content:"";position:absolute;inset:-4% -2%;z-index:-1;pointer-events:none;
  background:var(--cr-fill) var(--cr-wax) center/165px;
  -webkit-mask:var(--cr-scrawl) center/100% 100% no-repeat;mask:var(--cr-scrawl) center/100% 100% no-repeat;
  transform:rotate(-2deg);
}
.cr-crayon-w{
  display:block;position:relative;width:var(--cr-sz,1.7rem);aspect-ratio:64/144;
  background:var(--cp,#ffcb12) var(--cr-wax) center/172px;
  -webkit-mask:url("${ASSETS}crayon-fill.svg") center/contain no-repeat;mask:url("${ASSETS}crayon-fill.svg") center/contain no-repeat;
  transition:transform .16s ease-out;pointer-events:none;
}
.cr-crayon-w::before{content:"";position:absolute;inset:0;background:url("${ASSETS}crayon.svg") center/contain no-repeat}
.cr-code-box{
  background:var(--cr-sheet);border:.28rem solid transparent;
  border-image:url("${ASSETS}frame.svg") 26 / .9rem stretch;border-radius:.75rem;overflow:hidden;
}
.cr-code-hd{
  display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.45rem .8rem;
  background:color-mix(in srgb,var(--cr-fill) 34%,var(--cr-sheet)) var(--cr-wax) center/156px;
  font:700 .98rem/1.2 var(--cr-marker);
}
.cr-code-box pre{margin:0;padding:.75rem .9rem;overflow:auto;font:.84rem/1.5 var(--cr-mono);color:var(--cr-ink)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.001ms!important;transition-duration:.001ms!important}}
`;

let globalColor = (document.documentElement.dataset.crayon && PALETTE[document.documentElement.dataset.crayon])
  ? document.documentElement.dataset.crayon : 'yellow';
const instances = new Set();

const setColor = (name) => {
  if (!PALETTE[name]) return;
  globalColor = name;
  document.documentElement.dataset.crayon = name;
  instances.forEach((el) => {
    if (!el.hasAttribute('color')) el.setAttribute('data-crayon', name);
    el.dispatchEvent(new CustomEvent('crayon-theme', { detail: { color: name }, bubbles: false }));
  });
  window.dispatchEvent(new CustomEvent('crayonchange', { detail: { color: name } }));
};

class CrayonBase extends HTMLElement {
  static css = '';
  static observedAttributes = ['color', 'disabled'];
  constructor() {
    super();
    this.root = this.attachShadow({ mode: 'open' });
    this._mounted = false;
    this._cleanups = [];
  }
  connectedCallback() {
    instances.add(this);
    const col = this.getAttribute('color');
    this.setAttribute('data-crayon', PALETTE[col] ? col : globalColor);
    if (!this._mounted) {
      this._mounted = true;
      this.paint();
    }
  }
  disconnectedCallback() {
    instances.delete(this);
    this._cleanups.forEach((fn) => { try { fn(); } catch {} });
    this._cleanups = [];
    if (this.teardown) this.teardown();
  }
  attributeChangedCallback(name, oldV, newV) {
    if (name === 'color') {
      this.setAttribute('data-crayon', PALETTE[newV] ? newV : globalColor);
      return;
    }
    if (this._mounted && oldV !== newV && this.onAttr) this.onAttr(name, newV);
  }
  onCleanup(fn) {
    if (typeof fn === 'function') this._cleanups.push(fn);
  }
  paint() {
    this._cleanups.forEach((fn) => { try { fn(); } catch {} });
    this._cleanups = [];
    const extra = this.constructor.css || '';
    this.root.innerHTML = `<style>${BASE_CSS}\n${extra}</style>${this.render()}`;
    if (this.setup) this.setup();
  }
  $(sel) { return this.root.querySelector(sel); }
  $$(sel) { return [...this.root.querySelectorAll(sel)]; }
  emit(name, detail = {}) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
    window.dispatchEvent(new CustomEvent('crayon-event', { detail: { tag: this.tagName.toLowerCase(), event: name, data: detail, target: this } }));
  }
}

const define = (tag, Cls) => {
  if (!customElements.get(tag)) customElements.define(tag, Cls);
};

window.CrayonFX = {
  version: 2,
  assets: ASSETS,
  fonts: FONTS,
  crayons: CRAYONS,
  palette: PALETTE,
  icons: Object.keys(ICONS),
  stickers: Object.keys(STICKERS),
  Base: CrayonBase,
  define, esc, clamp, iconHtml, stickerHtml, copyText, sfx, avatarSvg, bindDismiss, openPortal, showToast,
  getColor: () => globalColor,
  setColor,
  setMuted: (v) => { muted = Boolean(v); },
  isMuted: () => muted,
};
})();
(() => {
  const fx = window.CrayonFX;
  if (!fx) return;
class CrayonAudioPlayer extends fx.Base {
  static css = `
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
  `;
  render() {
    return `<div class="cr-card cr-taped card">
      ${fx.stickerHtml('note', 'stk')}
      <h4 class="title"><span class="cr-hl" id="ttl">Sketchbook Jam</span></h4>
      <p class="sub" id="art">ShikaFM Studio</p>
      <div class="tl"><span id="cur">0:00</span><div class="rail" id="rail" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="16" aria-valuenow="0" tabindex="0"><div class="fill" id="fill"></div><span class="knob" id="knob"></span></div><span>0:16</span></div>
      <div class="tr">
        <button class="cr-ibtn is-ghost is-sm" id="rep" type="button" aria-label="Repeat" aria-pressed="true">${fx.iconHtml('repeat')}</button>
        <button class="cr-ibtn is-sm" id="prev" type="button" aria-label="Previous">${fx.iconHtml('previous')}</button>
        <button class="cr-play is-sm" id="pp" type="button" aria-label="Play">${fx.iconHtml('play')}</button>
        <button class="cr-ibtn is-sm" id="next" type="button" aria-label="Next">${fx.iconHtml('next')}</button>
        <button class="cr-ibtn is-ghost is-sm" id="mut" type="button" aria-label="Mute">${fx.iconHtml('volume')}</button>
      </div>
    </div>`;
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
fx.define('crayon-audio-player', CrayonAudioPlayer);
})();
