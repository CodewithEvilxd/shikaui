// Stamp z-sakuga/core.js into every Z-Sakuga component file (tree-shaking only the katakana SFX paths used),
// and z-sakuga/toggle/frames.webp into toggle/toggle.js, so every file works standalone with zero dependencies.
//   node tools/build-sakuga.mjs
//   node tools/build-sakuga.mjs --check
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../components/z-sakuga');
export const NAMES = [
  'button', 'toggle', 'slider', 'checkbox', 'radio', 'input', 'tabs', 'progress', 'rating', 'toast', 'tooltip',
  'badge', 'textarea', 'avatar', 'breadcrumb', 'alert', 'skeleton',
  'counter', 'kbd', 'stat', 'chips', 'inline-edit', 'audio-btn',
  'status-dot', 'vote', 'bookmark', 'spoiler', 'pulse-bar', 'avatar-stack', 'theme-btn', 'filter-pill', 'confirm-check', 'countdown-chip',
  'reaction-bar', 'step-dots', 'copy-chip', 'toggle-group', 'strength-meter', 'metric-ring', 'empty-badge', 'qty-row', 'link-preview', 'fab-menu',
  'dropzone', 'command', 'agent-status', 'select', 'pull-refresh', 'swipe-deck', 'stepper',
  'copy', 'accordion', 'segmented', 'composer', 'otp', 'dialog',
  'hold-button', 'star-rating', 'notify-stack', 'popover', 'sortable', 'dial',
  'tags', 'pagination', 'combobox', 'timer', 'drawer', 'password',
  'date-picker', 'color-picker', 'context-menu', 'split-button', 'file-tree', 'range',
  'code-block', 'compare', 'table', 'dock', 'banner', 'pricing-switch',
  'search-bar', 'timeline', 'empty-state', 'wizard', 'kanban', 'transfer', 'carousel', 'spotlight', 'split-pane', 'newsletter',
  'chat-bubble', 'checkout-card', 'api-tester', 'cropper', 'color-ramp', 'shortcut-pal', 'diff-view', 'calendar-mini', 'file-upload', 'voice-memo',
];

const check = process.argv.includes('--check');
const core = readFileSync(join(root, 'core.js'), 'utf8').replace(/\r\n/g, '\n').trim();
const sheet = 'data:image/webp;base64,' + readFileSync(join(root, 'toggle/frames.webp')).toString('base64');

const wordsRe = /(\/\/ >>> words[^\n]*\nconst WORDS = )(\{[\s\S]*?\})(;\n\/\/ <<< words)/;
const wm = core.match(wordsRe);
if (!wm) throw new Error('z-sakuga/core.js: no words markers');
const allWords = JSON.parse(wm[2]);
const allKeys = Object.keys(allWords);

const between = (src, name, body, file) => {
  const re = new RegExp(`(// >>> ${name}[^\\n]*\\n)[\\s\\S]*?(// <<< ${name})`);
  if (!re.test(src)) throw new Error(`${file}: no ${name} markers`);
  return src.replace(re, (_, a, b) => a + body + '\n' + b);
};

let stale = 0;
for (const n of NAMES) {
  const file = join(root, n, n + '.js');
  const rawWas = readFileSync(file, 'utf8');
  const was = rawWas.replace(/\r\n/g, '\n');
  const outside = was.replace(/\/\/ >>> sakuga core[\s\S]*?\/\/ <<< sakuga core/, '');
  const used = {};
  for (const k of allKeys) {
    if (new RegExp(`['"]${k}['"]`).test(outside)) used[k] = allWords[k];
  }
  const coreForComp = core.replace(wordsRe, (_, a, _b, c) => a + JSON.stringify(used) + c);
  let src = between(was, 'sakuga core', coreForComp, file);
  if (n === 'toggle') src = between(src, 'frames', `const SHEET = '${sheet}';`, file);
  if (src !== rawWas) {
    stale++;
    if (!check) writeFileSync(file, src);
    console.log(`${check ? 'stale' : 'wrote'} z-sakuga/${n}/${n}.js (${Object.keys(used).length} words)`);
  }
}
if (check && stale) process.exit(1);
console.log(`Checked ${NAMES.length} Z-Sakuga standalone components${stale ? ` (${stale} updated)` : ' (all crisp)'}.`);
