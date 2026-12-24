// Z-Crayon #06 · Avatar Sketch Studio (<crayon-avatar-builder>) — ShikaUI Vol. 03 (MIT, by codewithevilxd).
// Zero dependencies. Load <script src="avatar-builder.js"></script>.
// ShikaUI Z-Crayon Core v3: Real-media procedural wax crayon & cold-press paper Web Component engine (MIT).
// 100% original craft by codewithevilxd · Global 9-crayon live theme (`window.CrayonFX`).
(() => {
'use strict';
if (window.CrayonFX && window.CrayonFX.version >= 3) return;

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
  check: '<path d="M4.5 12.5l5 5 10-11" stroke-width="3.2"/>',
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
  heart: '<path d="M12 20s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.5 3C19.5 15.3 12 20 12 20z" fill="currentColor" fill-opacity=".22"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z" fill="currentColor" fill-opacity=".22"/>',
  bolt: '<path d="M13 2.5L4.5 13h6.5l-1 8.5L19.5 11H13z" fill="currentColor" fill-opacity=".22"/>',
  sparkle: '<path d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z" fill="currentColor" fill-opacity=".22"/>',
  loading: '<path d="M12 3.5a8.5 8.5 0 1 1-7.8 5.2"/>',
  calendar: '<rect x="3.5" y="5.5" width="17" height="15" rx="2.4"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/>',
  home: '<path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  mail: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4.5 7.5L12 13l7.5-5.5"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
};

// 16 original cute hand-inked crayon vector stickers (48x48 viewBox) with subtle rough edge filter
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

const scriptEl = document.currentScript;
const scriptSrc = scriptEl ? scriptEl.src : '';
const ROOT = scriptSrc
  ? scriptSrc.replace(/\/(?:[^/]+\/)?[^/]+\.js(?:[?#].*)?$/, '/')
  : '/z-crayon/';
const ASSETS = window.CRAYON_ASSETS || (ROOT + 'assets/');
const FONTS = window.CRAYON_FONTS || (ROOT + 'fonts/');

if (!document.getElementById('crayon-fx-fonts')) {
  const st = document.createElement('style');
  st.id = 'crayon-fx-fonts';
  st.textContent = `@font-face{font-family:"CrayonHand";src:url("${FONTS}patrick-hand.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"CrayonMarker";src:url("${FONTS}kalam-bold.woff2") format("woff2");font-weight:700;font-display:swap}`;
  document.head.appendChild(st);
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const iconHtml = (name, cls = '') => {
  const p = ICONS[name] || ICONS.sparkle;
  return `<span class="cr-icon ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>`;
};
const stickerHtml = (name, size = '') => {
  const p = STICKERS[name] || STICKERS.star;
  const st = size ? ` style="font-size:${size}"` : '';
  return `<span class="cr-sticker" aria-hidden="true"${st}><svg viewBox="0 0 48 48">${p}</svg></span>`;
};

const copyText = async (text) => {
  try { await navigator.clipboard.writeText(String(text)); return true; }
  catch {
    const ta = document.createElement('textarea'); ta.value = String(text); ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove(); return true;
  }
};

// Outside-click & Escape dismissal that respects Shadow DOM composedPath()
const bindDismiss = (host, onClose) => {
  const onDoc = (e) => {
    const path = e.composedPath ? e.composedPath() : [];
    if (!path.includes(host)) onClose();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') onClose();
  };
  document.addEventListener('pointerdown', onDoc, true);
  document.addEventListener('keydown', onKey);
  return () => {
    document.removeEventListener('pointerdown', onDoc, true);
    document.removeEventListener('keydown', onKey);
  };
};

// Body-level Shadow DOM portal for modals, drawers, command palettes & toasts
const openPortal = (owner, extraCss, html, bindFn, onDismiss) => {
  const wrap = document.createElement('div');
  const col = (owner && owner.getAttribute && owner.getAttribute('data-crayon')) || globalColor;
  wrap.setAttribute('data-crayon', col);
  wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:auto';
  const sr = wrap.attachShadow({ mode: 'open' });
  sr.innerHTML = `<style>${BASE_CSS}\n:host{display:block;position:fixed;inset:0}\n${extraCss || ''}</style>${html}`;
  document.body.appendChild(wrap);
  let closed = false;
  const close = (reason = 'api') => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey, true);
    if (wrap.parentNode) wrap.remove();
    if (typeof onDismiss === 'function') onDismiss(reason);
  };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close('escape'); } };
  document.addEventListener('keydown', onKey, true);
  if (typeof bindFn === 'function') bindFn({ root: sr, close, $: (s) => sr.querySelector(s), $$: (s) => [...sr.querySelectorAll(s)] });
  // Move focus softly inside portal so keyboard Escape & Tab feel native
  requestAnimationFrame(() => {
    const f = sr.querySelector('input,button,[tabindex]');
    if (f && f.focus) try { f.focus({ preventScroll: true }); } catch {}
  });
  return close;
};

let toastPortal = null;
const showToast = (title, body = '', color = globalColor, duration = 2800, actionLabel = '', onAction = null) => {
  if (!toastPortal || !toastPortal.isConnected) {
    toastPortal = document.createElement('div');
    toastPortal.id = 'crayon-fx-toast-stack';
    toastPortal.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483500;display:flex;flex-direction:column;gap:10px;pointer-events:none;max-width:min(350px,calc(100vw - 32px))';
    document.body.appendChild(toastPortal);
  }
  const item = document.createElement('div');
  item.setAttribute('data-crayon', PALETTE[color] ? color : globalColor);
  item.style.cssText = 'pointer-events:auto';
  const sr = item.attachShadow({ mode: 'open' });
  sr.innerHTML = `<style>${BASE_CSS}\n.t{display:flex;align-items:center;gap:.65rem;padding:.72rem .9rem;min-width:240px;animation:tin .22s cubic-bezier(.3,1.35,.4,1)}@keyframes tin{from{opacity:0;transform:translateY(16px) rotate(1.5deg) scale(.95)}to{opacity:1;transform:translateY(0) rotate(0) scale(1)}}</style>
  <div class="cr-popup t" role="status"><div style="flex:1;min-width:0"><strong style="display:block;font:700 1.04rem/1.12 var(--cr-marker)">${esc(title)}</strong>${body ? `<span class="cr-muted" style="font-size:.92rem">${esc(body)}</span>` : ''}</div>${actionLabel ? `<button class="cr-btn is-solid is-sm" id="act" type="button">${esc(actionLabel)}</button>` : ''}<button class="cr-ibtn is-ghost is-sm" id="x" type="button" aria-label="Close">${iconHtml('close')}</button></div>`;
  const kill = () => item.remove();
  sr.querySelector('#x').addEventListener('click', kill);
  if (actionLabel && sr.querySelector('#act')) {
    sr.querySelector('#act').addEventListener('click', () => { if (onAction) onAction(); sfx('pop'); kill(); });
  }
  toastPortal.appendChild(item);
  setTimeout(kill, duration);
};

// Web Audio SFX + gentle sketchbook melody synthesizer (zero external audio files!)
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
      g.gain.setValueAtTime(0.055, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + 0.085);
    } else if (kind === 'chime') {
      [[523.25, 0], [659.25, 0.055], [783.99, 0.11]].forEach(([f, off]) => {
        const o = ac.createOscillator(), gn = ac.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(f, t + off);
        gn.gain.setValueAtTime(0.04, t + off); gn.gain.exponentialRampToValueAtTime(0.001, t + off + 0.16);
        o.connect(gn); gn.connect(ac.destination); o.start(t + off); o.stop(t + off + 0.17);
      });
    } else if (kind === 'tick') {
      osc.type = 'sine'; osc.frequency.setValueAtTime(920, t);
      g.gain.setValueAtTime(0.03, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
      osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + 0.03);
    } else if (kind === 'trash') {
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(240, t); osc.frequency.exponentialRampToValueAtTime(95, t + 0.11);
      g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + 0.125);
    } else {
      osc.type = 'triangle'; osc.frequency.setValueAtTime(520, t); osc.frequency.exponentialRampToValueAtTime(300, t + 0.04);
      g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(g); g.connect(ac.destination); osc.start(t); osc.stop(t + 0.055);
    }
  } catch {}
};

// Gentle 100% original synth note chime for Audio Player playback
const MELODIES = [
  [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.00, 698.46, 523.25, 659.25, 783.99, 1046.5, 880.00, 783.99, 659.25, 523.25],
  [392.00, 493.88, 587.33, 659.25, 587.33, 493.88, 440.00, 523.25, 392.00, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 392.00],
  [440.00, 523.25, 659.25, 783.99, 659.25, 523.25, 493.88, 587.33, 440.00, 523.25, 659.25, 880.00, 783.99, 659.25, 587.33, 523.25],
];
const playNote = (trackIdx = 0, stepIdx = 0, vol = 0.6) => {
  try {
    const ac = ensureAC();
    if (!ac) return;
    const seq = MELODIES[trackIdx % MELODIES.length];
    const freq = seq[stepIdx % seq.length];
    const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = stepIdx % 2 === 0 ? 'triangle' : 'sine';
    o.frequency.setValueAtTime(freq, t);
    const amp = 0.032 * clamp(vol, 0, 1);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.45);
  } catch {}
};

// Rich 100% original crayon-textured SVG portrait generator with SVG roughness filter
const AV_SKIN = ['#f9e0cc', '#f2cbb0', '#e3b08a', '#c98e63', '#a0643d', '#6d4129'];
const AV_HAIR = ['#1e2230', '#633c22', '#c87e28', '#d9444c', '#7448c8', '#158278'];
const AV_SHIRT = ['#ffda2b', '#ff87bb', '#72b3ff', '#68db8b', '#be9bff', '#ff9945', '#43daca'];
const AV_BG = ['#fff2a8', '#cceaff', '#ffd6e8', '#c6f6d5', '#e4d4ff', '#ffe2c2', '#bbf5ee'];
const hashStr = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
};
let avSeq = 0;
const avatarSvg = (opts = {}) => {
  const uid = 'crf' + (++avSeq);
  const seed = hashStr(String(opts.seed || 'shika'));
  const skin = AV_SKIN[(opts.skin ?? seed) % AV_SKIN.length];
  const hair = AV_HAIR[(opts.hairColor ?? (seed >> 3)) % AV_HAIR.length];
  const shirt = AV_SHIRT[(opts.shirt ?? (seed >> 6)) % AV_SHIRT.length];
  const bg = AV_BG[(opts.bg ?? (seed >> 9)) % AV_BG.length];
  const hairStyle = (opts.hairStyle ?? (seed >> 12)) % 5;
  const expr = (opts.expr ?? (seed >> 15)) % 4;
  const faceShape = (opts.face ?? (seed >> 19)) % 4;
  const cheeks = opts.cheeks ?? ((seed >> 21) % 5);
  const glasses = opts.glasses ?? ((seed >> 18) % 3 === 0);
  const extra = opts.extra ?? ((seed >> 23) % 4);
  const head = [
    `<ellipse cx="50" cy="51" rx="25" ry="26" fill="${skin}" stroke="#171d2b" stroke-width="2.9"/>`,
    `<path d="M26 48c0-17 11-26 24-26s24 9 24 26c0 16-14 27-24 29-10-2-24-13-24-29z" fill="${skin}" stroke="#171d2b" stroke-width="2.9" stroke-linejoin="round"/>`,
    `<rect x="26" y="25" width="48" height="51" rx="20" fill="${skin}" stroke="#171d2b" stroke-width="2.9"/>`,
    `<path d="M24 52c0-16 11-26 26-26s26 10 26 26c0 15-10 24-26 24S24 67 24 52z" fill="${skin}" stroke="#171d2b" stroke-width="2.9"/>`,
  ][faceShape];
  const hairPath = [
    `<path d="M22 49c0-22 12-32 28-32s28 10 28 32c-5-9-14-14-28-14s-23 5-28 14z" fill="${hair}" stroke="#171d2b" stroke-width="2.8" stroke-linejoin="round"/>`,
    `<path d="M18 65c-2-27 10-46 32-46s34 19 32 46c-7-2-10-18-10-26-10 7-26 8-44 0 0 8-3 24-10 26z" fill="${hair}" stroke="#171d2b" stroke-width="2.8" stroke-linejoin="round"/>`,
    `<path d="M23 45l4-20 12 9 11-14 11 14 12-9 4 20c-8-7-46-7-54 0z" fill="${hair}" stroke="#171d2b" stroke-width="2.8" stroke-linejoin="round"/>`,
    `<circle cx="50" cy="18" r="10.5" fill="${hair}" stroke="#171d2b" stroke-width="2.8"/><path d="M23 49c0-20 12-29 27-29s27 9 27 29c-6-9-16-12-27-12s-21 3-27 12z" fill="${hair}" stroke="#171d2b" stroke-width="2.8"/>`,
    `<path d="M22 54c0-24 12-35 28-35s28 11 28 35c-4-4-8-14-14-17-4 5-10 8-14 8s-10-3-14-8c-6 3-10 13-14 17z" fill="${hair}" stroke="#171d2b" stroke-width="2.8" stroke-linejoin="round"/>`,
  ][hairStyle];
  const mouthPath = [
    `<path d="M40 62q10 9 20 0" fill="none" stroke="#171d2b" stroke-width="2.7" stroke-linecap="round"/>`,
    `<path d="M40 62q10 12 20 0z" fill="#fffef8" stroke="#171d2b" stroke-width="2.4" stroke-linejoin="round"/>`,
    `<path d="M42 64h16" fill="none" stroke="#171d2b" stroke-width="2.7" stroke-linecap="round"/>`,
    `<circle cx="50" cy="64" r="4.2" fill="#ff686a" stroke="#171d2b" stroke-width="2.3"/>`,
  ][expr];
  const cheekSvg = [
    '',
    `<ellipse cx="32" cy="59" rx="5.5" ry="3.2" fill="#ff686a" opacity=".6"/><ellipse cx="68" cy="59" rx="5.5" ry="3.2" fill="#ff686a" opacity=".6"/>`,
    `<g fill="#8c4b2d" opacity=".75"><circle cx="31" cy="58" r="1.2"/><circle cx="35" cy="60" r="1.1"/><circle cx="33" cy="62" r="1.1"/><circle cx="65" cy="58" r="1.2"/><circle cx="69" cy="60" r="1.1"/><circle cx="67" cy="62" r="1.1"/></g>`,
    `<ellipse cx="32" cy="59" rx="5" ry="3" fill="#ff87bb" opacity=".65"/><ellipse cx="68" cy="59" rx="5" ry="3" fill="#ff87bb" opacity=".65"/><circle cx="31" cy="59" r="1" fill="#a01d39"/><circle cx="69" cy="59" r="1" fill="#a01d39"/>`,
    `<g stroke="#ff686a" stroke-width="1.9" stroke-linecap="round" opacity=".8"><path d="M29 61l3-5M33 61l3-5M64 61l3-5M68 61l3-5"/></g>`,
  ][cheeks];
  const glassSvg = glasses
    ? `<circle cx="39" cy="51" r="7.5" fill="rgba(255,254,248,.35)" stroke="#171d2b" stroke-width="2.4"/><circle cx="61" cy="51" r="7.5" fill="rgba(255,254,248,.35)" stroke="#171d2b" stroke-width="2.4"/><path d="M46.5 51h7" stroke="#171d2b" stroke-width="2.4"/>`
    : '';
  const extraSvg = [
    '',
    `<path d="M84 16l2.2 5.2L92 22l-4.6 3.5L88.8 31 84 27.6 79.2 31l1.4-5.5L76 22l5.8-.8z" fill="#ffda2b" stroke="#171d2b" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="M16 18l1.6 4.4L22 24l-4.4 1.6L16 30l-1.6-4.4L10 24l4.4-1.6z" fill="#fffef8" stroke="#171d2b" stroke-width="1.8" stroke-linejoin="round"/>`,
    `<path d="M14 22c-1-3 3-5 5-2 2-3 6-1 5 2 0 4-5 7-5 7s-5-3-5-7z" fill="#ff686a" stroke="#171d2b" stroke-width="1.7"/>`,
  ][extra];
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sketchbook avatar">
    <defs>
      <filter id="${uid}" x="-4%" y="-4%" width="108%" height="108%">
        <feTurbulence type="fractalNoise" baseFrequency="0.11" numOctaves="2" seed="${(seed % 97) + 1}" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <pattern id="${uid}h" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
        <line x1="0" y1="3" x2="12" y2="3" stroke="#fffef8" stroke-width="2.1" opacity=".28"/>
        <line x1="0" y1="9" x2="12" y2="9" stroke="#171d2b" stroke-width="0.9" opacity=".06"/>
      </pattern>
    </defs>
    <g filter="url(#${uid})">
      <rect x="3" y="3" width="94" height="94" rx="18" fill="${bg}" stroke="#171d2b" stroke-width="3.2"/>
      <rect x="3" y="3" width="94" height="94" rx="18" fill="url(#${uid}h)"/>
      <path d="M17 97c2-18 14-27 33-27s31 9 33 27z" fill="${shirt}" stroke="#171d2b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M17 97c2-18 14-27 33-27s31 9 33 27z" fill="url(#${uid}h)"/>
      <path d="M43 69v8q7 5 14 0v-8" fill="${skin}" stroke="#171d2b" stroke-width="2.5"/>
      <circle cx="24" cy="52" r="5.2" fill="${skin}" stroke="#171d2b" stroke-width="2.4"/>
      <circle cx="76" cy="52" r="5.2" fill="${skin}" stroke="#171d2b" stroke-width="2.4"/>
      ${head}
      <circle cx="39" cy="51" r="2.8" fill="#171d2b"/><circle cx="61" cy="51" r="2.8" fill="#171d2b"/>
      <circle cx="38" cy="50" r="1" fill="#fffef8"/><circle cx="60" cy="50" r="1" fill="#fffef8"/>
      <path d="M34 43q5-3 9-1M57 42q4-2 9 1" fill="none" stroke="#171d2b" stroke-width="2.1" stroke-linecap="round"/>
      ${cheekSvg}
      <path d="M50 51l-2.2 6h4.2" fill="none" stroke="#171d2b" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      ${mouthPath}${glassSvg}${hairPath}${extraSvg}
    </g>
  </svg>`;
};

// Shared real-media wax-and-paper base CSS inside every Shadow DOM control
const BASE_CSS = `
:host{
  --cr-ink:#171d2b; --cr-muted:#4a5368; --cr-paper:#fcf9f2; --cr-sheet:#fffef9;
  --cr-focus:#114bbd; --cr-danger:#a01d39;
  --cr-hand:"CrayonHand","Patrick Hand","ShikaBody","Comic Sans MS",cursive;
  --cr-marker:"CrayonMarker","Kalam","ShikaGabarito",var(--cr-hand);
  --cr-mono:"ShikaGeistMono",ui-monospace,SFMono-Regular,Consolas,monospace;
  --cr-grain:url("${ASSETS}paper.webp");
  --cr-wax:url("${ASSETS}wax.webp");
  --cr-mark:url("${ASSETS}mark.webp");
  --cr-scrawl:url("${ASSETS}scrawl.webp");
  --cr-scrawl-sq:url("${ASSETS}scrawl-sq.webp");
  --cr-rail:url("${ASSETS}rail.webp");
  --cr-vrail:url("${ASSETS}rail-vertical.webp");
  --cr-tape:url("${ASSETS}tape.webp");
  --cr-frame:url("${ASSETS}frame.webp");
  --cr-pill:url("${ASSETS}pill.webp");
  --cr-box:url("${ASSETS}box.webp");
  --cr-switch:url("${ASSETS}switch.webp");
  --cr-disc:url("${ASSETS}disc.webp");
  --cr-disc-fill:url("${ASSETS}disc-fill.webp");
  --cr-glint:url("${ASSETS}glint.webp");
  --cr-fill:#ffda2b; --cr-paint:#ffcb12; --cr-accent:#765400; --cr-on-paint:#171d2b;
  display:inline-block; box-sizing:border-box;
  font:400 17.5px/1.34 var(--cr-hand); color:var(--cr-ink);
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
:focus-visible{outline:2.6px dashed var(--cr-focus);outline-offset:3px;border-radius:10px}
.cr-icon,.cr-sticker{display:inline-flex;align-items:center;justify-content:center;flex:none;width:1em;height:1em;vertical-align:-.14em;pointer-events:none;user-select:none}
.cr-icon svg,.cr-sticker svg{width:100%;height:100%;display:block}
.cr-icon.is-accent{color:var(--cr-paint)}
.cr-sticker{font-size:3rem;filter:drop-shadow(0 2px 3px rgba(23,29,43,.10))}
.cr-spin{animation:cr-spin 1s linear infinite}
@keyframes cr-spin{to{transform:rotate(360deg)}}
@keyframes cr-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.cr-shake{animation:cr-shake .28s ease-in-out}

/* Buttons — thick grainy charcoal pill + real wax crayon texture */
.cr-btn{
  appearance:none;position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;gap:.38em;
  min-height:2.55rem;min-width:2.55rem;padding:.38em 1.15em .26em;border:0;border-radius:999px;
  background:transparent;color:var(--cr-ink);font:700 1.06rem/1.12 var(--cr-marker);
  cursor:pointer;user-select:none;touch-action:manipulation;text-decoration:none;
  transition:transform .16s cubic-bezier(.3,1.35,.4,1),opacity .15s;
}
.cr-btn:not(.is-ghost)::before{
  content:"";position:absolute;inset:-.26rem -.28rem;pointer-events:none;z-index:2;
  border:0 solid transparent;border-image:var(--cr-pill) 40 52 / .95rem 1.3rem stretch;
}
.cr-btn.is-solid{background:var(--cr-fill) var(--cr-wax) center/192px}
.cr-btn.is-outline{background:var(--cr-sheet)}
.cr-btn.is-ghost{padding-inline:.65em}
.cr-btn.is-sm{min-height:2.1rem;font-size:.92rem;padding:.26em .9em .16em}
.cr-btn.is-lg{min-height:3.1rem;font-size:1.28rem;padding:.46em 1.4em .3em}
.cr-btn.is-pressed,.cr-btn[aria-pressed="true"]{background:transparent}
.cr-btn.is-pressed::after,.cr-btn[aria-pressed="true"]::after{
  content:"";position:absolute;inset:-4% -3%;z-index:-1;pointer-events:none;
  background:var(--cr-fill) var(--cr-wax) center/170px;
  -webkit-mask:var(--cr-scrawl) center/100% 100% no-repeat;mask:var(--cr-scrawl) center/100% 100% no-repeat;
}
.cr-btn:disabled{opacity:.72;cursor:not-allowed;background:color-mix(in srgb,var(--cr-fill) 22%,var(--cr-sheet));color:var(--cr-muted)}
@media(hover:hover){
  .cr-btn:not(:disabled):hover{transform:rotate(-2.4deg) scale(1.045)}
  .cr-btn.is-ghost:not(:disabled):hover{background:color-mix(in srgb,var(--cr-fill) 32%,transparent)}
}
.cr-btn:not(:disabled):active{transform:rotate(1.8deg) scale(.94)}

/* Icon disc button — grainy charcoal ring + scribbled wax fill */
.cr-ibtn{
  appearance:none;position:relative;isolation:isolate;display:inline-grid;place-items:center;
  width:2.6rem;height:2.6rem;border:0;border-radius:50%;padding:0;background:transparent;
  color:var(--cr-ink);cursor:pointer;font-size:1.24rem;
  transition:transform .16s cubic-bezier(.3,1.35,.4,1);
}
.cr-ibtn.is-sm{width:2.1rem;height:2.1rem;font-size:1.02rem}
.cr-ibtn.is-lg{width:3.2rem;height:3.2rem;font-size:1.52rem}
.cr-ibtn:not(.is-ghost)::before{
  content:"";position:absolute;inset:-10%;z-index:1;pointer-events:none;
  background:var(--cr-disc) center/contain no-repeat;
}
.cr-ibtn.is-solid::after,.cr-ibtn[aria-pressed="true"]::after{
  content:"";position:absolute;inset:-10%;z-index:-1;pointer-events:none;
  background:var(--cr-fill) var(--cr-wax) center/140px;
  -webkit-mask:var(--cr-disc-fill) center/contain no-repeat;mask:var(--cr-disc-fill) center/contain no-repeat;
}
.cr-ibtn:hover:not(:disabled){transform:rotate(-6deg) scale(1.07)}
.cr-ibtn:active:not(:disabled){transform:rotate(3deg) scale(.92)}
.cr-ibtn:disabled{opacity:.45;cursor:not-allowed}

/* Big tactile wax Play button with dry-brush specular glint */
.cr-play{
  appearance:none;position:relative;isolation:isolate;display:inline-grid;place-items:center;width:4.5rem;aspect-ratio:1;
  border:0;background:var(--cr-disc) center/contain no-repeat;
  color:var(--cr-on-paint);cursor:pointer;transition:transform .16s cubic-bezier(.3,1.35,.4,1);
}
.cr-play.is-sm{width:3.1rem}
.cr-play.is-lg{width:5.6rem}
.cr-play::before,.cr-play::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:-1}
.cr-play::before{background:var(--cr-paint) var(--cr-wax) center/140px;-webkit-mask:var(--cr-disc-fill) center/contain no-repeat;mask:var(--cr-disc-fill) center/contain no-repeat}
.cr-play::after{z-index:1;background:var(--cr-sheet);-webkit-mask:var(--cr-glint) center/contain no-repeat;mask:var(--cr-glint) center/contain no-repeat}
.cr-play .cr-icon{position:relative;z-index:2;width:42%;height:42%;transform:translate(5%,-2%)}
.cr-play.is-playing .cr-icon{transform:translate(0,-2%)}
.cr-play:hover{transform:rotate(-3.5deg) scale(1.06)}
.cr-play:active{transform:rotate(2.2deg) scale(.93)}

/* Cards, papers & popups — double-sketched charcoal frame, soft storybook depth (NO harsh blocky shadows!) */
.cr-card{
  position:relative;padding:1.05rem 1.2rem;min-width:0;
  border:.38rem solid transparent;border-image:var(--cr-frame) 36 / 1.05rem stretch;
  border-radius:.85rem;background:var(--cr-sheet);
  box-shadow:0 3px 0 rgba(23,29,43,.09),0 8px 20px rgba(23,29,43,.06);color:var(--cr-ink);
}
.cr-paper{
  position:relative;padding:1rem 1.15rem;border-radius:.75rem;
  background:var(--cr-paper) var(--cr-grain) center/320px;color:var(--cr-ink);
  border:.22rem solid transparent;border-image:var(--cr-frame) 36 / .72rem stretch;
}
.cr-well{
  position:relative;padding:.65rem .8rem;border-radius:.7rem;
  background:var(--cr-paper) var(--cr-grain) center/320px;
  border:.2rem solid transparent;border-image:var(--cr-frame) 36 / .65rem stretch;
}
.cr-taped::before{
  content:"";position:absolute;top:-.85rem;left:50%;width:min(5.6rem,58%);height:1.45rem;
  transform:translateX(-50%) rotate(-3deg);opacity:.78;pointer-events:none;z-index:3;
  background:color-mix(in srgb,var(--cr-fill) 78%,#fff5d6) var(--cr-wax) center/132px;
  -webkit-mask:var(--cr-tape) center/100% 100% no-repeat;mask:var(--cr-tape) center/100% 100% no-repeat;
  filter:drop-shadow(0 1px 1.5px rgba(23,29,43,.14));
}

/* Badges & kbd — grainy wax chips */
.cr-badge{
  display:inline-flex;align-items:center;gap:.28em;min-height:1.65rem;padding:.18rem .68rem .1rem;
  position:relative;isolation:isolate;border:0;border-radius:999px;
  background:var(--cr-fill) var(--cr-wax) center/160px;color:var(--cr-ink);
  font:700 .88rem/1.1 var(--cr-marker);vertical-align:middle;
}
.cr-badge::before{
  content:"";position:absolute;inset:-.16rem -.18rem;pointer-events:none;
  border:0 solid transparent;border-image:var(--cr-pill) 40 52 / .55rem .8rem stretch;
}
.cr-kbd{
  display:inline-flex;align-items:center;justify-content:center;min-width:1.75rem;min-height:1.65rem;
  padding:.12rem .48rem .06rem;position:relative;background:var(--cr-sheet);
  border:.22rem solid transparent;border-image:var(--cr-frame) 36 / .5rem stretch;
  box-shadow:0 2px 0 rgba(23,29,43,.18);font:700 .86rem/1 var(--cr-marker);border-radius:.38rem;
}
.cr-lbl{display:block;font:700 1.04rem/1.2 var(--cr-marker);color:var(--cr-ink);margin-bottom:.25rem}
.cr-muted{color:var(--cr-muted);font-size:.94rem}
.cr-accent{color:var(--cr-accent)}
.cr-danger{color:var(--cr-danger)}

/* Feathery wax highlighter mark */
.cr-hl{position:relative;display:inline-block;isolation:isolate}
.cr-hl::before{
  content:"";position:absolute;inset:12% -.28em 0;z-index:-1;pointer-events:none;
  background:color-mix(in srgb,var(--cr-fill) 86%,transparent) var(--cr-wax) center/180px;
  -webkit-mask:var(--cr-mark) center/100% 100% no-repeat;
  mask:var(--cr-mark) center/100% 100% no-repeat;transform:rotate(-1.2deg);
}

/* Inputs & popups */
.cr-input{
  display:block;width:100%;min-height:2.65rem;padding:.32rem .7rem .38rem;
  border:.3rem solid transparent;border-image:var(--cr-frame) 36 / .82rem stretch;
  border-radius:.68rem;background-color:var(--cr-sheet);
  color:var(--cr-ink);font:400 1.04rem/1.28 var(--cr-hand);
}
.cr-input:focus{outline:2.6px dashed var(--cr-focus);outline-offset:2px}
.cr-input.is-bad{outline:2.4px dashed var(--cr-danger);outline-offset:2px}
.cr-rail{display:block;height:.78rem;width:100%;background:var(--cr-ink);-webkit-mask:var(--cr-rail) center/100% 100% no-repeat;mask:var(--cr-rail) center/100% 100% no-repeat}
.cr-rail.is-paint{background:var(--cr-paint)}
.cr-vrail{display:block;width:.78rem;height:3.6rem;background:var(--cr-ink);-webkit-mask:var(--cr-vrail) center/100% 100% no-repeat;mask:var(--cr-vrail) center/100% 100% no-repeat}
.cr-vrail.is-paint{background:var(--cr-paint)}
.cr-popup{
  position:relative;background:var(--cr-paper) var(--cr-grain) center/320px;
  border:.36rem solid transparent;border-image:var(--cr-frame) 36 / .98rem stretch;
  border-radius:.85rem;box-shadow:0 4px 0 rgba(23,29,43,.11),0 14px 32px rgba(23,29,43,.15);padding:.82rem .98rem;
}
.cr-row{display:flex;align-items:center;gap:.55rem;flex-wrap:wrap}
.cr-stack{display:grid;gap:.55rem;min-width:0}

/* Checkbox, Switch, Radio — real hand-drawn frames + wax scrawl fills */
.cr-check-box{
  position:relative;isolation:isolate;display:inline-grid;place-items:center;flex:none;
  width:1.52rem;height:1.52rem;background:var(--cr-sheet);border-radius:4px;cursor:pointer;
}
.cr-check-box::before{content:"";position:absolute;inset:-14%;z-index:2;pointer-events:none;background:var(--cr-box) center/contain no-repeat}
.cr-check-box.on::after{
  content:"";position:absolute;inset:-16%;z-index:-1;background:var(--cr-fill) var(--cr-wax) center/150px;
  -webkit-mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;
  transform:rotate(-4deg);
}
.cr-sw-track{
  position:relative;isolation:isolate;display:inline-flex;align-items:center;flex:none;
  width:2.95rem;height:1.65rem;padding:0 .2rem;border:0;border-radius:999px;
  background:var(--cr-sheet);cursor:pointer;
}
.cr-sw-track::after{content:"";position:absolute;inset:-16% -12%;background:var(--cr-switch) center/100% 100% no-repeat;pointer-events:none;z-index:2}
.cr-sw-track.on::before{
  content:"";position:absolute;inset:-8% -4%;z-index:-1;background:var(--cr-fill) var(--cr-wax) center/150px;
  -webkit-mask:var(--cr-scrawl) center/104% 110% no-repeat;mask:var(--cr-scrawl) center/104% 110% no-repeat;border-radius:999px;
}
.cr-sw-thumb{
  width:1.08rem;height:1.08rem;border-radius:50%;position:relative;z-index:1;
  background:var(--cr-ink) var(--cr-wax) center/140px;
  transition:transform .18s cubic-bezier(.3,1.35,.4,1);
}
.cr-sw-track.on .cr-sw-thumb{transform:translateX(1.3rem)}
.cr-rd-dot{
  position:relative;display:inline-grid;place-items:center;flex:none;width:1.52rem;height:1.52rem;
  border-radius:50%;background:var(--cr-disc) center/118% 118% no-repeat;
}
.cr-rd-dot.on::before{
  content:"";width:86%;height:86%;background:var(--cr-fill) var(--cr-wax) center/140px;
  -webkit-mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;
}
.cr-rd-dot.on::after{content:"";position:absolute;width:44%;height:44%;border-radius:50%;background:var(--cr-ink)}

/* Progress bar — rough pill tube filled with real diagonal wax scrawl */
.cr-bar{
  position:relative;height:1.15rem;width:100%;border-radius:999px;
  background:var(--cr-sheet);overflow:hidden;
}
.cr-bar::after{
  content:"";position:absolute;inset:-.16rem -.18rem;pointer-events:none;z-index:2;
  border:0 solid transparent;border-image:var(--cr-pill) 40 52 / .48rem .72rem stretch;
}
.cr-bar-fill{
  height:100%;border-radius:inherit;
  background:var(--cr-paint) var(--cr-wax) center/160px;
  -webkit-mask:var(--cr-scrawl) left center/220px 115% repeat-x;
  mask:var(--cr-scrawl) left center/220px 115% repeat-x;
  transition:width .24s ease-out;
}

/* Segmented controls & tabs — real scrawl highlight behind active tab */
.cr-seg{
  display:inline-flex;flex-wrap:wrap;gap:.12rem;padding:.24rem .3rem;position:relative;
  border:.28rem solid transparent;border-image:var(--cr-frame) 36 / .78rem stretch;
  border-radius:.72rem;background:var(--cr-sheet);
}
.cr-seg button,.cr-tab{
  position:relative;isolation:isolate;appearance:none;border:0;background:transparent;
  padding:.32rem .82rem .22rem;border-radius:.45rem;cursor:pointer;
  font:700 1rem/1.15 var(--cr-marker);color:var(--cr-muted);transition:color .14s;
}
.cr-seg button.on,.cr-tab.on,.cr-seg button:hover,.cr-tab:hover{color:var(--cr-ink)}
.cr-seg button.on::before,.cr-tab.on::before{
  content:"";position:absolute;inset:-4% -6%;z-index:-1;pointer-events:none;
  background:color-mix(in srgb,var(--cr-fill) 88%,transparent) var(--cr-wax) center/160px;
  -webkit-mask:var(--cr-mark) center/100% 100% no-repeat;mask:var(--cr-mark) center/100% 100% no-repeat;
  transform:rotate(-2deg);
}

/* Chunky real-media wax crayon stick */
.cr-crayon-w{
  display:block;position:relative;width:var(--cr-sz,1.9rem);aspect-ratio:128/288;
  background:var(--cp,#ffcb12) var(--cr-wax) center/170px;
  -webkit-mask:url("${ASSETS}crayon-fill.webp") center/contain no-repeat;mask:url("${ASSETS}crayon-fill.webp") center/contain no-repeat;
  transition:transform .16s cubic-bezier(.3,1.35,.4,1);pointer-events:none;
}
.cr-crayon-w::before{content:"";position:absolute;inset:0;background:url("${ASSETS}crayon.webp") center/contain no-repeat}

/* Code box with textured wax header */
.cr-code-box{
  background:var(--cr-sheet);border:.32rem solid transparent;
  border-image:var(--cr-frame) 36 / .9rem stretch;border-radius:.78rem;overflow:hidden;
}
.cr-code-hd{
  display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.46rem .85rem;
  background:color-mix(in srgb,var(--cr-fill) 42%,var(--cr-sheet)) var(--cr-wax) center/180px;
  font:700 .98rem/1.2 var(--cr-marker);
}
.cr-code-box pre{margin:0;padding:.75rem .92rem;overflow:auto;font:.84rem/1.52 var(--cr-mono);color:var(--cr-ink)}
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
  version: 3,
  assets: ASSETS,
  fonts: FONTS,
  crayons: CRAYONS,
  palette: PALETTE,
  icons: Object.keys(ICONS),
  stickers: Object.keys(STICKERS),
  Base: CrayonBase,
  define, esc, clamp, iconHtml, stickerHtml, copyText, sfx, playNote, avatarSvg, bindDismiss, openPortal, showToast,
  getColor: () => globalColor,
  setColor,
  setMuted: (v) => { muted = Boolean(v); },
  isMuted: () => muted,
};
})();
(() => {
  const fx = window.CrayonFX;
  if (!fx) return;
class CrayonAvatarBuilder extends fx.Base {
  static css = `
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
  `;
  render() {
    return `<div class="cr-card wrap">
      <div style="display:grid;gap:.4rem;justify-items:center">
        <div class="pic" id="pic"></div>
        <div class="cr-row" style="gap:.28rem;justify-content:center">
          <button class="cr-ibtn is-ghost is-sm" id="un" type="button" aria-label="Undo">${fx.iconHtml('undo')}</button>
          <button class="cr-btn is-solid is-sm" id="rnd" type="button">${fx.iconHtml('shuffle')} Shuffle</button>
          <button class="cr-ibtn is-ghost is-sm" id="re" type="button" aria-label="Redo">${fx.iconHtml('redo')}</button>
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
          <button class="cr-btn is-outline is-sm" id="dl" type="button">${fx.iconHtml('download')} SVG</button>
          <button class="cr-btn is-outline is-sm" id="png" type="button">${fx.iconHtml('download')} PNG</button>
        </div>
      </div>
    </div>`;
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
        sws.innerHTML = skins.map((c, i) => `<button class="dot${cur().skin === i ? ' on' : ''}" data-k="skin" data-v="${i}" style="--c:${c}" type="button" aria-label="Skin ${i+1}"></button>`).join('') + `<button class="cr-btn is-outline is-sm" id="sh" type="button">Shape</button>`;
      } else if (tab === 'hair') {
        sws.innerHTML = hairs.map((c, i) => `<button class="dot${cur().hairColor === i ? ' on' : ''}" data-k="hairColor" data-v="${i}" style="--c:${c}" type="button" aria-label="Hair ${i+1}"></button>`).join('') + `<button class="cr-btn is-outline is-sm" id="hs" type="button">Style</button>`;
      } else if (tab === 'mood') {
        sws.innerHTML = `<button class="cr-btn is-outline is-sm" id="ex" type="button">Smile</button><button class="cr-btn is-outline is-sm" id="ch" type="button">Cheeks</button>`;
      } else {
        sws.innerHTML = `<button class="cr-btn is-outline is-sm" id="gl" type="button">Specs</button><button class="cr-btn is-outline is-sm" id="xr" type="button">Sticker</button><button class="cr-btn is-outline is-sm" id="bg" type="button">Paper</button>`;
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
fx.define('crayon-avatar-builder', CrayonAvatarBuilder);
})();
