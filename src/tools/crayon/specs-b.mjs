// Z-Crayon Component Specs #51-#100: Feedback & Overlays (20) + Navigation, Data & Rich Widgets (30)
// 100% original ShikaUI zero-dependency Shadow DOM Web Components (MIT).

export const SPECS_B = [
  // ===== GROUP C: FEEDBACK, OVERLAYS & MENUS (#51-#70) =====
  {
    id: 'badge', cat: 'Feedback & Overlays', name: 'Wax Status Badge',
    how: 'Hand-inked crayon pill badges across Ready, New, Draft & Busy hues.',
    demoHtml: `<div style="display:flex;gap:8px;flex-wrap:wrap"><crayon-badge color="green" icon="check">Ready</crayon-badge><crayon-badge color="pink">New</crayon-badge><crayon-badge color="blue">Draft</crayon-badge><crayon-badge color="orange">Busy</crayon-badge></div>`,
    code: `
class CrayonBadge extends fx.Base {
  render() {
    const ico = this.getAttribute('icon');
    return \`<button type="button" class="cr-badge" id="bg" style="cursor:pointer">\${ico ? fx.iconHtml(ico) : ''}<span><slot>New</slot></span></button>\`;
  }
  setup() {
    this.$('#bg').addEventListener('click', () => { fx.sfx('tick'); this.emit('press', { label: this.textContent.trim() }); });
  }
}
fx.define('crayon-badge', CrayonBadge);`
  },
  {
    id: 'banner', cat: 'Feedback & Overlays', name: 'Scrawl Banner',
    how: 'Unboxed notice sitting straight on a feathery wax-crayon highlighter swipe with action pill & dismiss.',
    demoHtml: `<crayon-banner></crayon-banner>`,
    code: `
class CrayonBanner extends fx.Base {
  static css = \`
    .bn{position:relative;isolation:isolate;display:flex;align-items:center;flex-wrap:wrap;gap:.55rem .75rem;padding:.78rem 2.4rem .78rem 1.05rem;width:100%}
    .bn::before{content:"";position:absolute;inset:0;z-index:-1;background:color-mix(in srgb,var(--cr-fill) 78%,var(--cr-sheet)) var(--cr-wax) center/170px;-webkit-mask:var(--cr-mark) center/100% 100% no-repeat;mask:var(--cr-mark) center/100% 100% no-repeat;transform:rotate(-.6deg)}
    .tx{display:grid;gap:0;line-height:1.18;font-size:.94rem}
    .x{position:absolute;right:.45rem;top:.55rem}
  \`;
  render() {
    return \`<div class="bn" id="bn">\${fx.iconHtml('warning')}<div class="tx"><strong style="font-family:var(--cr-marker)">Keep this draft?</strong><span>Fresh wax layer ready to save.</span></div><button class="cr-btn is-outline is-sm" id="sv" type="button">Save</button><button class="cr-ibtn is-ghost is-sm x" id="x" type="button" aria-label="Dismiss">\${fx.iconHtml('close')}</button></div>\`;
  }
  setup() {
    this.$('#sv').addEventListener('click', () => { fx.sfx('chime'); fx.showToast('Draft saved!', 'Kept in your sketchbook.'); this.emit('save'); });
    this.$('#x').addEventListener('click', () => { this.$('#bn').hidden = true; fx.sfx('tap'); setTimeout(() => { this.$('#bn').hidden = false; }, 1600); });
  }
}
fx.define('crayon-banner', CrayonBanner);`
  },
  {
    id: 'alert', cat: 'Feedback & Overlays', name: 'Framed Sketch Alert',
    how: 'Dismissible framed alert card with tone icon (info / warn / success).',
    demoHtml: `<crayon-alert>Draft saved safely in your sketchbook.</crayon-alert>`,
    code: `
class CrayonAlert extends fx.Base {
  static css = \`.al{display:flex;align-items:flex-start;gap:.6rem;padding:.7rem .85rem;border:2px solid transparent;border-image:url("\${fx.assets}frame.webp") 36 / .8rem stretch;background:color-mix(in srgb,var(--cr-fill) 28%,var(--cr-sheet)) var(--cr-wax) center/160px;border-radius:.75rem}.al .cr-icon{font-size:1.25rem;color:var(--cr-accent)}\`;
  render() {
    return \`<div class="al" role="status" id="al">\${fx.iconHtml(this.getAttribute('icon') || 'info')}<span style="flex:1"><slot>Sketch alert message.</slot></span><button class="cr-ibtn is-ghost is-sm" id="x" type="button" aria-label="Close">\${fx.iconHtml('close')}</button></div>\`;
  }
  setup() {
    this.$('#x').addEventListener('click', () => { this.$('#al').hidden = true; fx.sfx('tap'); setTimeout(() => { this.$('#al').hidden = false; }, 1200); });
  }
}
fx.define('crayon-alert', CrayonAlert);`
  },
  {
    id: 'toast', cat: 'Feedback & Overlays', name: 'Sketchbook Toast',
    how: 'Fires a double-inked cream paper toast with bold marker title, Undo wax action button & close disc.',
    demoHtml: `<crayon-toast></crayon-toast>`,
    code: `
class CrayonToast extends fx.Base {
  render() {
    return \`<button class="cr-btn is-solid" id="go" type="button">\${fx.iconHtml('volume')} Show toast</button>\`;
  }
  setup() {
    let n = 0;
    this.$('#go').addEventListener('click', () => {
      n++;
      fx.sfx('chime');
      fx.showToast('Muted #' + n, 'Backing track paused.', this.getAttribute('data-crayon'), 3200, 'Undo', () => this.emit('undo', { count: n }));
      this.emit('toast', { count: n });
    });
  }
}
fx.define('crayon-toast', CrayonToast);`
  },
  {
    id: 'notify-stack', cat: 'Feedback & Overlays', name: 'Notification Stack',
    how: 'Interactive notification queue where new paper notes stack and dismiss cleanly.',
    demoHtml: `<crayon-notify-stack></crayon-notify-stack>`,
    code: `
class CrayonNotifyStack extends fx.Base {
  static css = \`.st{display:grid;gap:.35rem;margin-top:.5rem}.it{display:flex;align-items:center;justify-content:space-between;gap:.4rem;padding:.38rem .55rem;border:.22rem solid transparent;border-image:var(--cr-frame) 36 / .62rem stretch;border-radius:.62rem;background:color-mix(in srgb,var(--cr-fill) 32%,var(--cr-sheet));font-size:.9rem}\`;
  render() {
    return \`<div class="cr-row"><button class="cr-btn is-solid is-sm" id="add" type="button">+ Notify</button><button class="cr-btn is-ghost is-sm" id="clr" type="button">Clear</button></div><div class="st" id="st"></div>\`;
  }
  setup() {
    let list = ['Sketch saved', 'New sticker unlocked'];
    const st = this.$('#st');
    const draw = () => {
      st.innerHTML = list.length ? list.map((m, i) => \`<div class="it"><span>\${fx.esc(m)}</span><button class="cr-ibtn is-ghost is-sm" data-i="\${i}" type="button">\${fx.iconHtml('close')}</button></div>\`).join('') : '<span class="cr-muted">All caught up!</span>';
      st.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { list.splice(Number(b.dataset.i), 1); draw(); fx.sfx('tap'); }));
    };
    draw();
    this.$('#add').addEventListener('click', () => { list.unshift('Ping #' + Math.floor(Math.random()*90+10)); list = list.slice(0, 4); draw(); fx.sfx('pop'); });
    this.$('#clr').addEventListener('click', () => { list = []; draw(); fx.sfx('trash'); });
  }
}
fx.define('crayon-notify-stack', CrayonNotifyStack);`
  },
  {
    id: 'tooltip', cat: 'Feedback & Overlays', name: 'Wax Bubble Tooltip',
    how: 'Hover or focus trigger showing a textured crayon tooltip bubble.',
    demoHtml: `<crayon-tooltip tip="Drawn with real CSS masks!">Hover here</crayon-tooltip>`,
    code: `
class CrayonTooltip extends fx.Base {
  static css = \`.w{position:relative;display:inline-flex;align-items:center;gap:.3rem;font:700 1.05rem/1.2 var(--cr-marker);cursor:help;user-select:none}.tip{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);white-space:nowrap;padding:.24rem .6rem;border:.22rem solid transparent;border-image:var(--cr-frame) 36 / .62rem stretch;border-radius:.62rem;background:var(--cr-fill) var(--cr-wax) center/140px;box-shadow:2px 2px 0 var(--cr-ink);font:400 .9rem/1.2 var(--cr-hand);opacity:0;pointer-events:none;transition:opacity .14s;z-index:30}.w:hover .tip,.w:focus-within .tip,.w.open .tip{opacity:1}\`;
  render() {
    return \`<button type="button" class="w" style="border:0;background:transparent;padding:0"><span class="cr-hl"><slot>Hover here</slot></span>\${fx.iconHtml('help')}<span class="tip" role="tooltip">\${fx.esc(this.getAttribute('tip') || 'Helpful crayon note!')}</span></button>\`;
  }
  setup() {
    const w = this.$('.w');
    w.addEventListener('click', () => { w.classList.toggle('open'); fx.sfx('tap'); });
    this.onCleanup(fx.bindDismiss(this, () => w.classList.remove('open')));
  }
}
fx.define('crayon-tooltip', CrayonTooltip);`
  },
  {
    id: 'popover', cat: 'Feedback & Overlays', name: 'Paper Frame Popover',
    how: 'Click trigger opening an inline paper-grain popover card with close disc.',
    demoHtml: `<crayon-popover></crayon-popover>`,
    code: `
class CrayonPopover extends fx.Base {
  static css = \`.w{position:relative;display:inline-block}.p{position:absolute;left:0;top:calc(100% + 6px);width:14.5rem;z-index:40}.p[hidden]{display:none}\`;
  render() {
    return \`<div class="w"><button class="cr-btn is-outline is-sm" id="tg" type="button">\${fx.iconHtml('info')} Quick note</button><div class="cr-popup p" id="p" hidden><div class="cr-row" style="justify-content:space-between;margin-bottom:.3rem"><strong style="font-family:var(--cr-marker)">Margin Note</strong><button class="cr-ibtn is-sm" id="x" type="button">\${fx.iconHtml('close')}</button></div><p class="cr-muted" style="margin:0">Keep popovers crisp, warm, and keyboard-friendly.</p></div></div>\`;
  }
  setup() {
    const p = this.$('#p');
    this.$('#tg').addEventListener('click', () => { p.hidden = !p.hidden; fx.sfx('tap'); this.emit('toggle', { open: !p.hidden }); });
    this.$('#x').addEventListener('click', () => { p.hidden = true; });
    this.onCleanup(fx.bindDismiss(this, () => { p.hidden = true; }));
  }
}
fx.define('crayon-popover', CrayonPopover);`
  },
  {
    id: 'dialog', cat: 'Feedback & Overlays', name: 'Sketch Modal Dialog',
    how: 'Accessible modal dialog framed on textured cream paper with backdrop & Esc.',
    demoHtml: `<crayon-dialog></crayon-dialog>`,
    code: `
class CrayonDialog extends fx.Base {
  render() {
    return \`<div class="cr-row"><button class="cr-btn is-solid" id="op" type="button">Open Dialog</button><span class="cr-muted" id="st">Ready</span></div>\`;
  }
  setup() {
    const st = this.$('#st');
    this.$('#op').addEventListener('click', () => {
      fx.sfx('pop');
      this.emit('open', { portal: true });
      fx.openPortal(this,
        \`.ov{position:fixed;inset:0;background:rgba(23,29,43,.45);display:grid;place-items:center;padding:1rem}.box{width:min(24rem,100%);display:grid;gap:.75rem}.hd{display:flex;align-items:center;justify-content:space-between;font:700 1.3rem/1.2 var(--cr-marker)}\`,
        \`<div class="ov" role="dialog" aria-modal="true"><div class="cr-popup box"><div class="hd"><span>Sketchbook Dialog</span><button class="cr-ibtn is-sm" id="x" type="button" aria-label="Close">\${fx.iconHtml('close')}</button></div><p style="margin:0">Mounted in a body-level Shadow DOM portal — zero clipping or CSS leaks.</p><div class="cr-row" style="justify-content:flex-end"><button class="cr-btn is-outline is-sm" id="c" type="button">Cancel</button><button class="cr-btn is-solid is-sm" id="ok" type="button">Looks good!</button></div></div></div>\`,
        ({ close, $, root }) => {
          $('#x').addEventListener('click', () => { fx.sfx('tap'); close(); });
          $('#c').addEventListener('click', () => { fx.sfx('tap'); st.textContent = 'Cancelled'; close(); });
          $('#ok').addEventListener('click', () => { fx.sfx('chime'); st.textContent = 'Confirmed!'; this.emit('confirm', { ok: true }); close(); });
          root.querySelector('.ov').addEventListener('click', (e) => { if (e.target.classList.contains('ov')) { fx.sfx('tap'); close(); } });
        }
      );
    });
  }
}
fx.define('crayon-dialog', CrayonDialog);`
  },
  {
    id: 'alert-dialog', cat: 'Feedback & Overlays', name: 'Confirm Alert Dialog',
    how: 'High-contrast destructive confirmation modal using red danger crayon action.',
    demoHtml: `<crayon-alert-dialog></crayon-alert-dialog>`,
    code: `
class CrayonAlertDialog extends fx.Base {
  render() {
    return \`<div class="cr-row"><button class="cr-btn is-outline" id="op" type="button" style="--cr-fill:#ff686a">\${fx.iconHtml('trash')} Delete Page</button><span class="cr-muted" id="st">Protected</span></div>\`;
  }
  setup() {
    const st = this.$('#st');
    this.$('#op').addEventListener('click', () => {
      fx.sfx('tap');
      this.emit('open', { portal: true });
      fx.openPortal(this,
        \`.ov{position:fixed;inset:0;background:rgba(23,29,43,.48);display:grid;place-items:center;padding:1rem}.box{width:min(23rem,100%);display:grid;gap:.7rem}\`,
        \`<div class="ov" role="alertdialog" aria-modal="true"><div class="cr-popup box"><strong style="font:700 1.25rem/1.2 var(--cr-marker)">Tear out this page?</strong><p class="cr-muted" style="margin:0">You cannot undo removing this sketch from the notebook.</p><div class="cr-row" style="justify-content:flex-end"><button class="cr-btn is-outline is-sm" id="no" type="button">Keep it</button><button class="cr-btn is-solid is-sm" id="yes" type="button" style="--cr-fill:#ff686a">Delete</button></div></div></div>\`,
        ({ close, $, root }) => {
          $('#no').addEventListener('click', () => { st.textContent = 'Kept safe!'; fx.sfx('tap'); close(); });
          $('#yes').addEventListener('click', () => { st.textContent = 'Page deleted'; fx.sfx('trash'); fx.showToast('Deleted', 'Page removed cleanly.', 'red'); this.emit('delete', { confirmed: true }); close(); });
          root.querySelector('.ov').addEventListener('click', (e) => { if (e.target.classList.contains('ov')) close(); });
        }
      );
    });
  }
}
fx.define('crayon-alert-dialog', CrayonAlertDialog);`
  },
  {
    id: 'drawer', cat: 'Feedback & Overlays', name: 'Paper Slide Drawer',
    how: 'Side sheet drawer sliding out from the right edge with hand-drawn grip.',
    demoHtml: `<crayon-drawer></crayon-drawer>`,
    code: `
class CrayonDrawer extends fx.Base {
  render() {
    return \`<div class="cr-row"><button class="cr-btn is-outline" id="op" type="button">\${fx.iconHtml('menu')} Open Drawer</button><span class="cr-muted" id="st">Closed</span></div>\`;
  }
  setup() {
    const st = this.$('#st');
    this.$('#op').addEventListener('click', () => {
      fx.sfx('pop');
      this.emit('open', { portal: true });
      fx.openPortal(this,
        \`.ov{position:fixed;inset:0;background:rgba(23,29,43,.42);display:flex;justify-content:flex-end}.pn{width:min(21rem,90vw);height:100%;background:var(--cr-paper) var(--cr-grain) center/240px;border-left:3px solid var(--cr-ink);padding:1.25rem;display:grid;align-content:start;gap:.8rem;box-shadow:-12px 0 36px rgba(23,29,43,.20);animation:sl .2s ease-out}@keyframes sl{from{transform:translateX(100%)}to{transform:translateX(0)}}.lk{appearance:none;border:.26rem solid transparent;border-image:var(--cr-frame) 36 / .72rem stretch;border-radius:10px;background:var(--cr-sheet);padding:.5rem .75rem;text-align:left;cursor:pointer;font:700 1rem/1.1 var(--cr-marker)}.lk:hover{background:var(--cr-fill)}\`,
        \`<div class="ov"><aside class="pn" role="dialog" aria-modal="true"><div class="cr-row" style="justify-content:space-between"><strong style="font:700 1.3rem/1.2 var(--cr-marker)">Notebook Menu</strong><button class="cr-ibtn is-sm" id="x" type="button" aria-label="Close">\${fx.iconHtml('close')}</button></div><div class="cr-rail"></div><button class="lk" type="button">Overview</button><button class="lk" type="button">Color Palette</button><button class="lk" type="button">Stickers</button><p class="cr-muted" style="margin:0">Click any item or press Esc to close.</p></aside></div>\`,
        ({ close, $, $$, root }) => {
          $('#x').addEventListener('click', () => { fx.sfx('tap'); close(); });
          $$('.lk').forEach((b) => b.addEventListener('click', () => { st.textContent = 'Opened ' + b.textContent; fx.sfx('pop'); this.emit('navigate', { item: b.textContent }); close(); }));
          root.querySelector('.ov').addEventListener('click', (e) => { if (e.target.classList.contains('ov')) close(); });
        }
      );
    });
  }
}
fx.define('crayon-drawer', CrayonDrawer);`
  },
  {
    id: 'menu', cat: 'Feedback & Overlays', name: 'Dropdown Action Menu',
    how: 'Textured paper action menu with crayon-filled hover items & icons.',
    demoHtml: `<crayon-menu></crayon-menu>`,
    code: `
class CrayonMenu extends fx.Base {
  static css = \`.w{position:relative;display:inline-block}.m{position:absolute;left:0;top:calc(100% + 5px);min-width:11.5rem;padding:.3rem;z-index:40;display:grid;gap:.1rem}.m[hidden]{display:none}.it{appearance:none;border:0;background:transparent;display:flex;align-items:center;gap:.5rem;padding:.36rem .6rem;border-radius:.45rem;cursor:pointer;text-align:left}.it:hover{background:var(--cr-fill) var(--cr-wax) center/160px;font-weight:700}\`;
  render() {
    return \`<div class="w"><div class="cr-row"><button class="cr-btn is-outline" id="tg" type="button">\${fx.iconHtml('list')} Songs \${fx.iconHtml('chevron-down')}</button><span class="cr-muted" id="st"></span></div><div class="cr-popup m" id="m" hidden role="menu"><button class="it" type="button">\${fx.iconHtml('play')} Play next</button><button class="it" type="button">\${fx.iconHtml('heart')} Add favorite</button><button class="it" type="button">\${fx.iconHtml('download')} Save SVG</button></div></div>\`;
  }
  setup() {
    const m = this.$('#m'), st = this.$('#st');
    this.$('#tg').addEventListener('click', () => { m.hidden = !m.hidden; fx.sfx('tap'); });
    this.$$('.it').forEach((b) => b.addEventListener('click', () => { m.hidden = true; st.textContent = b.textContent.trim(); fx.sfx('pop'); this.emit('select', { item: b.textContent.trim() }); }));
    this.onCleanup(fx.bindDismiss(this, () => { m.hidden = true; }));
  }
}
fx.define('crayon-menu', CrayonMenu);`
  },
  {
    id: 'context-menu', cat: 'Feedback & Overlays', name: 'Right-Click Menu',
    how: 'Right-click (or tap) target revealing a framed sketch context menu.',
    demoHtml: `<crayon-context-menu></crayon-context-menu>`,
    code: `
class CrayonContextMenu extends fx.Base {
  static css = \`.pad{padding:1rem;text-align:center;border:2px dashed var(--cr-ink);border-radius:.8rem;background:var(--cr-paper);cursor:context-menu;user-select:none}.m{position:absolute;min-width:10.5rem;padding:.28rem;z-index:50;display:grid;gap:.1rem}.m[hidden]{display:none}.it{border:0;background:transparent;text-align:left;padding:.32rem .55rem;border-radius:.45rem;cursor:pointer}.it:hover{background:var(--cr-fill)}\`;
  render() {
    return \`<div style="position:relative"><div class="pad" id="pad">Right-click or click me</div><div class="cr-popup m" id="m" hidden><button class="it" type="button">Duplicate</button><button class="it" type="button">Rename</button><button class="it" type="button">Delete</button></div></div>\`;
  }
  setup() {
    const pad = this.$('#pad'), m = this.$('#m');
    const open = (x, y) => { m.style.left = Math.min(x, 120) + 'px'; m.style.top = Math.min(y, 40) + 'px'; m.hidden = false; fx.sfx('tap'); };
    pad.addEventListener('contextmenu', (e) => { e.preventDefault(); const r = pad.getBoundingClientRect(); open(e.clientX - r.left, e.clientY - r.top); });
    pad.addEventListener('click', () => open(28, 22));
    this.$$('.it').forEach((b) => b.addEventListener('click', () => { m.hidden = true; pad.textContent = 'Picked: ' + b.textContent; fx.sfx('pop'); this.emit('select', { item: b.textContent }); }));
    this.onCleanup(fx.bindDismiss(this, () => { m.hidden = true; }));
  }
}
fx.define('crayon-context-menu', CrayonContextMenu);`
  },
  {
    id: 'command', cat: 'Feedback & Overlays', name: 'Command Palette',
    how: 'Quick searchable command launcher styled as a taped sketchbook modal.',
    demoHtml: `<crayon-command></crayon-command>`,
    code: `
class CrayonCommand extends fx.Base {
  render() {
    return \`<div class="cr-row"><button class="cr-btn is-outline" id="op" type="button">\${fx.iconHtml('search')} Commands <span class="cr-kbd" style="margin-left:.25rem">K</span></button><span class="cr-muted" id="st"></span></div>\`;
  }
  setup() {
    const st = this.$('#st');
    const cmds = [['Switch to Grape Purple', 'P', () => fx.setColor('purple')], ['Switch to Sunburst Yellow', 'Y', () => fx.setColor('yellow')], ['Switch to Lagoon Teal', 'T', () => fx.setColor('teal')], ['Toggle SFX Sound', 'M', () => fx.setMuted(!fx.isMuted())]];
    this.$('#op').addEventListener('click', () => {
      fx.sfx('pop');
      this.emit('open', { portal: true });
      fx.openPortal(this,
        \`.ov{position:fixed;inset:0;background:rgba(23,29,43,.45);display:grid;place-items:start center;padding:12vh 1rem}.bx{width:min(28rem,100%);display:grid;gap:.55rem}.it{display:flex;justify-content:space-between;align-items:center;border:0;background:transparent;padding:.42rem .6rem;border-radius:.45rem;cursor:pointer;width:100%;text-align:left}.it:hover{background:var(--cr-fill)}\`,
        \`<div class="ov"><div class="cr-popup bx" role="dialog" aria-modal="true"><div class="cr-row" style="justify-content:space-between"><strong style="font-family:var(--cr-marker)">Jump to...</strong><button class="cr-ibtn is-sm" id="x" type="button" aria-label="Close">\${fx.iconHtml('close')}</button></div><input class="cr-input" id="q" placeholder="Type a command..."><div id="ls"></div></div></div>\`,
        ({ close, $, root }) => {
          const q = $('#q'), ls = $('#ls');
          const draw = () => {
            const f = q.value.trim().toLowerCase();
            ls.innerHTML = cmds.filter((c) => c[0].toLowerCase().includes(f)).map((c, i) => \`<button class="it" data-i="\${i}" type="button"><span>\${c[0]}</span><span class="cr-kbd">\${c[1]}</span></button>\`).join('');
            const filtered = cmds.filter((c) => c[0].toLowerCase().includes(f));
            ls.querySelectorAll('.it').forEach((b, idx) => b.addEventListener('click', () => {
              filtered[idx][2]();
              st.textContent = 'Ran: ' + filtered[idx][0];
              fx.sfx('chime'); this.emit('execute', { command: filtered[idx][0] }); close();
            }));
          };
          draw(); q.focus();
          q.addEventListener('input', draw);
          $('#x').addEventListener('click', close);
          root.querySelector('.ov').addEventListener('click', (e) => { if (e.target.classList.contains('ov')) close(); });
        }
      );
    });
  }
}
fx.define('crayon-command', CrayonCommand);`
  },
  {
    id: 'help', cat: 'Feedback & Overlays', name: 'Help Circle Popover',
    how: 'Compact hand-drawn `?` icon disc toggling a floating tip bubble.',
    demoHtml: `<crayon-help>Click the question disc anytime for inline hints.</crayon-help>`,
    code: `
class CrayonHelp extends fx.Base {
  static css = \`.w{position:relative;display:inline-flex;align-items:center;gap:.45rem}.p{position:absolute;left:0;top:calc(100% + 6px);width:13.5rem;z-index:40;font-size:.92rem}.p[hidden]{display:none}\`;
  render() {
    return \`<div class="w"><button class="cr-ibtn is-ghost is-sm" id="tg" type="button" aria-label="Help">\${fx.iconHtml('help')}</button><span class="cr-muted">Need a hint?</span><div class="cr-popup p" id="p" hidden><slot>Helpful tip goes right here.</slot></div></div>\`;
  }
  setup() {
    this.$('#tg').addEventListener('click', () => { this.$('#p').hidden = !this.$('#p').hidden; fx.sfx('tap'); });
    this.onCleanup(fx.bindDismiss(this, () => { this.$('#p').hidden = true; }));
  }
}
fx.define('crayon-help', CrayonHelp);`
  },
  {
    id: 'progress', cat: 'Feedback & Overlays', name: 'Wax Progress Bar',
    how: 'Diagonal crosshatched crayon fill bar inside a hand-drawn pill track.',
    demoHtml: `<crayon-progress label="Ink remaining" value="72"></crayon-progress>`,
    code: `
class CrayonProgress extends fx.Base {
  render() {
    const v = Number(this.getAttribute('value') ?? 72);
    return \`<div class="cr-stack" style="gap:.25rem;width:100%"><div class="cr-row" style="justify-content:space-between"><span class="cr-lbl" style="margin:0">\${fx.esc(this.getAttribute('label') || 'Progress')}</span><span class="cr-accent" id="out" style="font:700 .98rem/1 var(--cr-marker)">\${v}%</span></div><div class="cr-bar" role="progressbar" aria-valuenow="\${v}" aria-valuemin="0" aria-valuemax="100"><div class="cr-bar-fill" id="bf" style="width:\${v}%"></div></div></div>\`;
  }
  setup() {
    this.$('.cr-bar').addEventListener('click', () => {
      const n = Math.min(100, (parseInt(this.$('#out').textContent, 10) + 14) % 112);
      this.$('#out').textContent = n + '%'; this.$('#bf').style.width = n + '%'; fx.sfx('tick');
    });
  }
}
fx.define('crayon-progress', CrayonProgress);`
  },
  {
    id: 'meter', cat: 'Feedback & Overlays', name: 'Segmented Crayon Meter',
    how: '10-cell hand-drawn wax gauge measuring input level, quota, or ink — click any cell to set.',
    demoHtml: `<crayon-meter label="Input level" value="6"></crayon-meter>`,
    code: `
class CrayonMeter extends fx.Base {
  static css = \`
    .bar{display:grid;grid-template-columns:repeat(10,1fr);border:.26rem solid transparent;border-image:var(--cr-frame) 36 / .62rem stretch;border-radius:.45rem;background:var(--cr-sheet);overflow:hidden}
    .b{height:1.35rem;border:0;border-right:1.5px solid color-mix(in srgb,var(--cr-ink) 45%,transparent);background:transparent;cursor:pointer;position:relative;padding:0}
    .b:last-child{border-right:0}
    .b.on::before{content:"";position:absolute;inset:-4% -2%;background:var(--cr-paint) var(--cr-wax) center/130px;-webkit-mask:var(--cr-scrawl-sq) center/100% 100% no-repeat;mask:var(--cr-scrawl-sq) center/100% 100% no-repeat}
  \`;
  render() {
    const v = Number(this.getAttribute('value') ?? 6);
    return \`<div class="cr-stack" style="gap:.25rem;width:100%"><div class="cr-row" style="justify-content:space-between"><span class="cr-lbl" style="margin:0">\${fx.esc(this.getAttribute('label') || 'Meter')}</span><span class="cr-accent" id="out" style="font-family:var(--cr-marker)">\${v * 10}%</span></div><div class="bar">\${Array.from({ length: 10 }, (_, i) => \`<button type="button" class="b\${i < v ? ' on' : ''}" data-n="\${i + 1}" aria-label="\${(i+1)*10}%"></button>\`).join('')}</div></div>\`;
  }
  setup() {
    this.$$('.b').forEach((el) => el.addEventListener('click', () => {
      const n = Number(el.dataset.n);
      this.$$('.b').forEach((x, i) => x.classList.toggle('on', i < n));
      this.$('#out').textContent = (n * 10) + '%'; fx.sfx('tick'); this.emit('change', { value: n });
    }));
  }
}
fx.define('crayon-meter', CrayonMeter);`
  },
  {
    id: 'spinner', cat: 'Feedback & Overlays', name: 'Sketch Loading Spinner',
    how: 'Continuous spinning hand-inked arc indicator colored by the active crayon.',
    demoHtml: `<div style="display:flex;gap:14px;align-items:center"><crayon-spinner></crayon-spinner><span style="font-size:15px">Drawing page...</span></div>`,
    code: `
class CrayonSpinner extends fx.Base {
  static css = \`.s{font-size:1.9rem;color:var(--cr-accent);display:inline-flex;border:0;background:transparent;cursor:pointer;padding:0}.paused .cr-spin{animation-play-state:paused}\`;
  render() { return \`<button type="button" class="s" id="s" role="status" aria-label="Toggle spin">\${fx.iconHtml('loading', 'cr-spin')}</button>\`; }
  setup() { this.$('#s').addEventListener('click', () => { const p = this.$('#s').classList.toggle('paused'); fx.sfx('tick'); this.emit('toggle', { spinning: !p }); }); }
}
fx.define('crayon-spinner', CrayonSpinner);`
  },
  {
    id: 'skeleton', cat: 'Feedback & Overlays', name: 'Scribble Skeleton',
    how: 'Animated crayon-stroke loading placeholders breathing gently on cream paper.',
    demoHtml: `<crayon-skeleton style="display:block;width:100%"></crayon-skeleton>`,
    code: `
class CrayonSkeleton extends fx.Base {
  static css = \`:host{display:block;width:100%}.sk{display:grid;gap:.45rem;width:100%;min-width:160px}.bar{height:.95rem;background:var(--cr-fill);-webkit-mask:var(--cr-mark) center/100% 100% no-repeat;mask:var(--cr-mark) center/100% 100% no-repeat;animation:fd 1.2s ease-in-out infinite alternate}.b2{width:76%}.b3{width:54%}@keyframes fd{from{opacity:.35}to{opacity:.78}}\`;
  render() { return \`<div class="sk"><div class="bar"></div><div class="bar b2"></div><div class="bar b3"></div></div>\`; }
}
fx.define('crayon-skeleton', CrayonSkeleton);`
  },
  {
    id: 'empty-state', cat: 'Feedback & Overlays', name: 'Doodled Empty State',
    how: 'Playful sticker-topped blank canvas card with clear recovery button.',
    demoHtml: `<crayon-empty-state></crayon-empty-state>`,
    code: `
class CrayonEmptyState extends fx.Base {
  static css = \`.es{display:grid;justify-items:center;text-align:center;gap:.35rem;padding:.9rem}\`;
  render() { return \`<div class="cr-paper es">\${fx.stickerHtml('kite')}<strong style="font:700 1.15rem/1.2 var(--cr-marker)">No sketches yet</strong><span class="cr-muted">Start doodling to fill this page.</span><button class="cr-btn is-solid is-sm" id="b" type="button" style="margin-top:.25rem">Create one</button></div>\`; }
  setup() { this.$('#b').addEventListener('click', () => { fx.sfx('pop'); this.emit('action'); }); }
}
fx.define('crayon-empty-state', CrayonEmptyState);`
  },
  {
    id: 'status-dot', cat: 'Feedback & Overlays', name: 'Live Status Pill',
    how: 'Clickable status dot badge cycling Idle, Live, Busy & Done states.',
    demoHtml: `<crayon-status-dot></crayon-status-dot>`,
    code: `
class CrayonStatusDot extends fx.Base {
  static css = \`.p{cursor:pointer;gap:.4rem}.dt{width:.62rem;height:.62rem;border-radius:50%;border:1.5px solid var(--cr-ink);background:var(--dc,#15bc65)}\`;
  render() { return \`<button class="cr-badge p" type="button"><i class="dt" id="dt"></i><span id="tx">Live</span></button>\`; }
  setup() {
    const sts = [['Live','#15bc65'],['Busy','#ff7214'],['Idle','#a8b2c6'],['Done','#105edc']];
    let i = 0;
    this.$('.p').addEventListener('click', () => {
      i = (i + 1) % sts.length;
      this.$('#tx').textContent = sts[i][0];
      this.$('#dt').style.setProperty('--dc', sts[i][1]);
      fx.sfx('tick'); this.emit('change', { status: sts[i][0] });
    });
  }
}
fx.define('crayon-status-dot', CrayonStatusDot);`
  },

  // ===== GROUP D: NAVIGATION, DATA & RICH WIDGETS (#71-#100) =====
  {
    id: 'tabs', cat: 'Nav, Data & Widgets', name: 'Scrawl Highlighter Tabs',
    how: 'Tabbed navigation where a textured crayon scrawl marks the active tab.',
    demoHtml: `<crayon-tabs></crayon-tabs>`,
    code: `
class CrayonTabs extends fx.Base {
  static css = \`.tl{display:flex;gap:.3rem;flex-wrap:wrap;margin-bottom:.5rem}.pn{padding:.55rem .7rem;background:var(--cr-paper);border-radius:.6rem;border:1.6px dashed color-mix(in srgb,var(--cr-ink) 35%,transparent)}\`;
  render() {
    return \`<div class="tl" role="tablist"><button class="cr-tab on" type="button" data-i="0">Draw</button><button class="cr-tab" type="button" data-i="1">Color</button><button class="cr-tab" type="button" data-i="2">Share</button></div><div class="pn" id="pn">Pick a nib and sketch right on warm cream paper.</div>\`;
  }
  setup() {
    const copy = ['Pick a nib and sketch right on warm cream paper.','Swipe across 9 wax hues with instant contrast tokens.','Drop single-file tags into React, Vue, or plain HTML.'];
    this.$$('.cr-tab').forEach((t) => t.addEventListener('click', () => {
      this.$$('.cr-tab').forEach((x) => x.classList.toggle('on', x === t));
      this.$('#pn').textContent = copy[Number(t.dataset.i)];
      fx.sfx('tap'); this.emit('change', { tab: t.textContent });
    }));
  }
}
fx.define('crayon-tabs', CrayonTabs);`
  },
  {
    id: 'accordion', cat: 'Nav, Data & Widgets', name: 'Hand-Ruled Accordion',
    how: 'Expandable FAQ rows divided by sketchy horizontal crayon rails.',
    demoHtml: `<crayon-accordion></crayon-accordion>`,
    code: `
class CrayonAccordion extends fx.Base {
  static css = \`.hd{display:flex;justify-content:space-between;align-items:center;width:100%;border:0;background:transparent;padding:.55rem .15rem;cursor:pointer;font:700 1.02rem/1.2 var(--cr-marker);text-align:left}.hd[aria-expanded="true"]{color:var(--cr-accent)}.hd[aria-expanded="true"] .cr-icon{transform:rotate(180deg)}.bd{padding:0 .15rem .6rem;color:var(--cr-muted);font-size:.96rem}\`;
  render() {
    const qs = [['Zero dependencies?','Yes — pure ES custom elements + Shadow DOM.'],['Works everywhere?','HTML, React, Vue, Astro, Svelte, Next.js.']];
    return qs.map(([q,a], i) => \`<button class="hd" type="button" aria-expanded="\${i === 0}" data-i="\${i}"><span>\${q}</span>\${fx.iconHtml('chevron-down')}</button><div class="bd" \${i === 0 ? '' : 'hidden'}>\${a}</div><div class="cr-rail"></div>\`).join('');
  }
  setup() {
    const bds = this.$$('.bd');
    this.$$('.hd').forEach((h, i) => h.addEventListener('click', () => {
      const open = h.getAttribute('aria-expanded') !== 'true';
      h.setAttribute('aria-expanded', String(open));
      bds[i].hidden = !open; fx.sfx('tap');
    }));
  }
}
fx.define('crayon-accordion', CrayonAccordion);`
  },
  {
    id: 'collapsible', cat: 'Nav, Data & Widgets', name: 'Foldable Note Panel',
    how: 'Single hand-ruled disclosure trigger opening extra sketchbook context.',
    demoHtml: `<crayon-collapsible></crayon-collapsible>`,
    code: `
class CrayonCollapsible extends fx.Base {
  static css = \`.bd{margin-top:.45rem;padding:.6rem .8rem;background:var(--cr-paper);border-radius:.6rem;border:1.6px solid var(--cr-ink)}\`;
  render() {
    return \`<button class="cr-btn is-outline is-sm" id="tg" type="button" aria-expanded="false">Show notes \${fx.iconHtml('chevron-down')}</button><div class="bd" id="bd" hidden>Extra sketch details fold away cleanly until clicked!</div>\`;
  }
  setup() {
    this.$('#tg').addEventListener('click', () => {
      const open = this.$('#bd').hidden;
      this.$('#bd').hidden = !open;
      this.$('#tg').setAttribute('aria-expanded', String(open));
      fx.sfx('tap');
    });
  }
}
fx.define('crayon-collapsible', CrayonCollapsible);`
  },
  {
    id: 'breadcrumbs', cat: 'Nav, Data & Widgets', name: 'Sketch Breadcrumbs',
    how: 'Clickable trail with hand-drawn chevrons showing current notebook page.',
    demoHtml: `<crayon-breadcrumbs></crayon-breadcrumbs>`,
    code: `
class CrayonBreadcrumbs extends fx.Base {
  static css = \`ol{display:flex;flex-wrap:wrap;align-items:center;gap:.3rem;list-style:none;padding:0;margin:0}button{border:0;background:transparent;padding:0;cursor:pointer;color:var(--cr-accent);font:700 .98rem/1 var(--cr-marker);text-decoration:underline}button:hover{text-decoration-style:wavy}.sep{color:var(--cr-muted);font-size:.9rem}\`;
  render() {
    return \`<nav aria-label="Breadcrumb"><ol><li><button type="button" data-p="Home">Home</button></li><li class="sep">\${fx.iconHtml('chevron-right')}</li><li><button type="button" data-p="Z-Crayon">Z-Crayon</button></li><li class="sep">\${fx.iconHtml('chevron-right')}</li><li><span class="cr-hl" id="cur" style="font-weight:700">Studio</span></li></ol></nav>\`;
  }
  setup() {
    this.$$('button').forEach((b) => b.addEventListener('click', () => { this.$('#cur').textContent = b.dataset.p; fx.sfx('tap'); this.emit('navigate', { path: b.dataset.p }); }));
  }
}
fx.define('crayon-breadcrumbs', CrayonBreadcrumbs);`
  },
  {
    id: 'pagination', cat: 'Nav, Data & Widgets', name: 'Crayon Page Strip',
    how: 'Compact page switcher highlighting the active page with a square scrawl.',
    demoHtml: `<crayon-pagination></crayon-pagination>`,
    code: `
class CrayonPagination extends fx.Base {
  static css = \`.pg{display:flex;align-items:center;gap:.25rem}.n{appearance:none;border:0;background:transparent;width:2rem;height:2rem;border-radius:6px;cursor:pointer;font:700 .98rem/1 var(--cr-marker)}.n.on{background:var(--cr-fill) var(--cr-wax) center/120px;border:1.8px solid var(--cr-ink)}\`;
  render() {
    return \`<div class="pg"><button class="cr-ibtn is-sm" id="p" type="button">\${fx.iconHtml('chevron-left')}</button>\${[1,2,3,4].map((n) => \`<button class="n\${n === 1 ? ' on' : ''}" data-n="\${n}" type="button">\${n}</button>\`).join('')}<button class="cr-ibtn is-sm" id="nx" type="button">\${fx.iconHtml('chevron-right')}</button></div>\`;
  }
  setup() {
    let cur = 1;
    const upd = () => { this.$$('.n').forEach((b) => b.classList.toggle('on', Number(b.dataset.n) === cur)); fx.sfx('tap'); this.emit('change', { page: cur }); };
    this.$$('.n').forEach((b) => b.addEventListener('click', () => { cur = Number(b.dataset.n); upd(); }));
    this.$('#p').addEventListener('click', () => { cur = Math.max(1, cur - 1); upd(); });
    this.$('#nx').addEventListener('click', () => { cur = Math.min(4, cur + 1); upd(); });
  }
}
fx.define('crayon-pagination', CrayonPagination);`
  },
  {
    id: 'toolbar', cat: 'Nav, Data & Widgets', name: 'Framed Editor Toolbar',
    how: 'Compact sketch toolbar grouping undo, redo, pencil & save disc buttons.',
    demoHtml: `<crayon-toolbar></crayon-toolbar>`,
    code: `
class CrayonToolbar extends fx.Base {
  static css = \`.tb{display:inline-flex;align-items:center;gap:.3rem;padding:.3rem .45rem;border:2px solid transparent;border-image:url("\${fx.assets}frame.webp") 36 / .8rem stretch;background:var(--cr-sheet);border-radius:.75rem}.dv{width:2px;height:1.4rem;background:var(--cr-ink);opacity:.3}\`;
  render() {
    return \`<div class="tb" role="toolbar"><button class="cr-ibtn is-ghost is-sm" data-a="undo" type="button">\${fx.iconHtml('undo')}</button><button class="cr-ibtn is-ghost is-sm" data-a="redo" type="button">\${fx.iconHtml('redo')}</button><span class="dv"></span><button class="cr-ibtn is-sm" data-a="pencil" aria-pressed="true" type="button">\${fx.iconHtml('pencil')}</button><button class="cr-ibtn is-ghost is-sm" data-a="copy" type="button">\${fx.iconHtml('copy')}</button></div>\`;
  }
  setup() { this.$$('button').forEach((b) => b.addEventListener('click', () => { fx.sfx('tap'); this.emit('action', { action: b.dataset.a }); })); }
}
fx.define('crayon-toolbar', CrayonToolbar);`
  },
  {
    id: 'sidebar', cat: 'Nav, Data & Widgets', name: 'Sketchbook Sidebar',
    how: 'Collapsible vertical nav groups with scrawl highlight on current link.',
    demoHtml: `<crayon-sidebar></crayon-sidebar>`,
    code: `
class CrayonSidebar extends fx.Base {
  static css = \`.sb{display:grid;gap:.2rem;width:100%;max-width:13rem}.g{font:700 .95rem/1.2 var(--cr-marker);color:var(--cr-accent);margin:.2rem 0}.lk{position:relative;isolation:isolate;appearance:none;border:0;background:transparent;display:flex;align-items:center;gap:.45rem;padding:.28rem .55rem;cursor:pointer;text-align:left;font-size:.98rem}.lk.on{font-weight:700}.lk.on::before{content:"";position:absolute;inset:0;z-index:-1;background:var(--cr-fill) var(--cr-wax) center/160px;-webkit-mask:var(--cr-scrawl) center/100% 100% no-repeat;mask:var(--cr-scrawl) center/100% 100% no-repeat}\`;
  render() {
    return \`<nav class="sb"><span class="g">Studio</span>\${[['home','Overview'],['pencil','Draw'],['star','Stickers'],['settings','Prefs']].map(([ic,tx],i) => \`<button class="lk\${i===0?' on':''}" type="button">\${fx.iconHtml(ic)}<span>\${tx}</span></button>\`).join('')}</nav>\`;
  }
  setup() { this.$$('.lk').forEach((b) => b.addEventListener('click', () => { this.$$('.lk').forEach((x) => x.classList.toggle('on', x === b)); fx.sfx('tap'); })); }
}
fx.define('crayon-sidebar', CrayonSidebar);`
  },
  {
    id: 'toggle-button', cat: 'Nav, Data & Widgets', name: 'Pressable Wax Toggle',
    how: 'Standalone toggle pill stamping a scrawl wax fill when pressed.',
    demoHtml: `<crayon-toggle-button pressed>Favorite</crayon-toggle-button>`,
    code: `
class CrayonToggleButton extends fx.Base {
  render() {
    const on = this.hasAttribute('pressed');
    return \`<button class="cr-btn is-outline" type="button" aria-pressed="\${on}">\${fx.iconHtml('heart')}<span><slot>Favorite</slot></span></button>\`;
  }
  setup() {
    const b = this.$('button');
    b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); fx.sfx(on ? 'pop' : 'tap'); this.emit('change', { pressed: on }); });
  }
}
fx.define('crayon-toggle-button', CrayonToggleButton);`
  },
  {
    id: 'toggle-group', cat: 'Nav, Data & Widgets', name: 'Format Toggle Group',
    how: 'Multi-select B / I / U / S formatting toggle bar with wax active state.',
    demoHtml: `<crayon-toggle-group></crayon-toggle-group>`,
    code: `
class CrayonToggleGroup extends fx.Base {
  render() {
    return \`<div class="cr-seg">\${[['B','Bold'],['I','Italic'],['U','Under']].map(([k,l],i) => \`<button type="button" class="\${i===0?'on':''}" aria-pressed="\${i===0}" aria-label="\${l}">\${k}</button>\`).join('')}</div>\`;
  }
  setup() { this.$$('button').forEach((b) => b.addEventListener('click', () => { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', String(on)); fx.sfx('tap'); })); }
}
fx.define('crayon-toggle-group', CrayonToggleGroup);`
  },
  {
    id: 'copy-button', cat: 'Nav, Data & Widgets', name: 'Copy Disc Button',
    how: 'One-click copy pill that morphs smoothly into a check mark with chime.',
    demoHtml: `<crayon-copy-button text="hello-crayon"></crayon-copy-button>`,
    code: `
class CrayonCopyButton extends fx.Base {
  render() { return \`<button class="cr-btn is-solid is-sm" id="b" type="button">\${fx.iconHtml('copy')} Copy text</button>\`; }
  setup() {
    const b = this.$('#b');
    b.addEventListener('click', async () => {
      await fx.copyText(this.getAttribute('text') || 'ShikaUI Z-Crayon');
      b.innerHTML = fx.iconHtml('check') + ' Copied!';
      fx.sfx('chime');
      setTimeout(() => { b.innerHTML = fx.iconHtml('copy') + ' Copy text'; }, 1400);
    });
  }
}
fx.define('crayon-copy-button', CrayonCopyButton);`
  },
  {
    id: 'code-block', cat: 'Nav, Data & Widgets', name: 'Framed Code Block',
    how: 'Wax-header code snippet frame with copy button & crisp monospace body.',
    demoHtml: `<crayon-code-block></crayon-code-block>`,
    code: `
class CrayonCodeBlock extends fx.Base {
  render() {
    return \`<div class="cr-code-box"><div class="cr-code-hd"><span>index.html</span><button class="cr-btn is-outline is-sm" id="cp" type="button">\${fx.iconHtml('copy')} Copy</button></div><pre id="cd">&lt;crayon-button&gt;Press me&lt;/crayon-button&gt;</pre></div>\`;
  }
  setup() {
    this.$('#cp').addEventListener('click', async () => {
      await fx.copyText(this.$('#cd').textContent);
      this.$('#cp').textContent = 'Copied!'; fx.sfx('chime');
      setTimeout(() => { this.$('#cp').innerHTML = fx.iconHtml('copy') + ' Copy'; }, 1300);
    });
  }
}
fx.define('crayon-code-block', CrayonCodeBlock);`
  },
  {
    id: 'kbd', cat: 'Nav, Data & Widgets', name: 'Crayon Keycap Chips',
    how: 'Hand-drawn keyboard shortcut caps with crisp offset ink shadow.',
    demoHtml: `<crayon-kbd keys="Ctrl,Shift,K"></crayon-kbd>`,
    code: `
class CrayonKbd extends fx.Base {
  render() {
    const keys = (this.getAttribute('keys') || 'Ctrl,K').split(',').map((s) => s.trim());
    return \`<span class="cr-row" style="gap:.28rem">\${keys.map((k,i) => \`\${i?'<span>+</span>':''}<button type="button" class="cr-kbd" style="cursor:pointer" data-k="\${fx.esc(k)}">\${fx.esc(k)}</button>\`).join('')}</span>\`;
  }
  setup() {
    this.$$('.cr-kbd').forEach((b) => b.addEventListener('click', () => { fx.sfx('tick'); fx.copyText(b.dataset.k); this.emit('key', { key: b.dataset.k }); }));
  }
}
fx.define('crayon-kbd', CrayonKbd);`
  },
  {
    id: 'table', cat: 'Nav, Data & Widgets', name: 'Wax-Header Table',
    how: 'Clean dashed-row ledger with full-width feathery wax highlighter header bar — click column to sort.',
    demoHtml: `<crayon-table></crayon-table>`,
    code: `
class CrayonTable extends fx.Base {
  static css = \`
    table{width:100%;border-collapse:collapse;font-size:.96rem}
    thead tr{position:relative;isolation:isolate}
    th{text-align:left;padding:.48rem .65rem;background:color-mix(in srgb,var(--cr-fill) 86%,transparent) var(--cr-wax) center/180px;font:700 .96rem/1 var(--cr-marker);cursor:pointer}
    th:first-child{border-radius:10px 0 0 10px}th:last-child{border-radius:0 10px 10px 0}
    td{padding:.44rem .65rem;border-bottom:1.5px dashed color-mix(in srgb,var(--cr-ink) 32%,transparent)}
    tbody tr:hover td{background:color-mix(in srgb,var(--cr-fill) 16%,transparent)}
    tr:last-child td{border-bottom:0}
  \`;
  render() {
    return \`<table><thead><tr><th data-k="0">Take &#8597;</th><th data-k="1">Crayon</th><th data-k="2">Mood</th></tr></thead><tbody id="tb"></tbody></table>\`;
  }
  setup() {
    const rows = [['1','Sunburst','Warm'],['2','Bubblegum','Playful'],['3','Lagoon','Calm'],['4','Grape','Bold']];
    let asc = true;
    const draw = () => { this.$('#tb').innerHTML = rows.map(([a,b,c]) => \`<tr><td><strong>\${a}</strong></td><td>\${b}</td><td class="cr-muted">\${c}</td></tr>\`).join(''); };
    draw();
    this.$$('th')[0].addEventListener('click', () => { asc = !asc; rows.sort((x,y) => asc ? x[0].localeCompare(y[0]) : y[0].localeCompare(x[0])); draw(); fx.sfx('tick'); this.emit('sort', { asc }); });
  }
}
fx.define('crayon-table', CrayonTable);`
  },
  {
    id: 'rating', cat: 'Nav, Data & Widgets', name: '5-Star Wax Rating',
    how: 'Interactive hand-inked stars with hover preview and pop score chime.',
    demoHtml: `<crayon-rating value="4"></crayon-rating>`,
    code: `
class CrayonRating extends fx.Base {
  static css = \`.r{display:inline-flex;gap:.2rem}.st{border:0;background:transparent;font-size:1.55rem;padding:.05rem;cursor:pointer;color:color-mix(in srgb,var(--cr-ink) 28%,transparent)}.st.on{color:var(--cr-paint);transform:scale(1.06)}\`;
  render() { return \`<div class="r">\${[1,2,3,4,5].map((n) => \`<button class="st" data-n="\${n}" type="button" aria-label="\${n} stars">\${fx.iconHtml('star')}</button>\`).join('')}</div>\`; }
  setup() {
    let v = Number(this.getAttribute('value') ?? 4);
    const draw = (n) => this.$$('.st').forEach((s, i) => s.classList.toggle('on', i < n));
    draw(v);
    this.$$('.st').forEach((s) => {
      s.addEventListener('pointerenter', () => draw(Number(s.dataset.n)));
      s.addEventListener('pointerleave', () => draw(v));
      s.addEventListener('click', () => { v = Number(s.dataset.n); draw(v); fx.sfx('pop'); this.emit('change', { value: v }); });
    });
  }
}
fx.define('crayon-rating', CrayonRating);`
  },
  {
    id: 'vote', cat: 'Nav, Data & Widgets', name: 'Sketch Upvote Counter',
    how: 'Toggleable upvote pill with wax fill pop and live tally.',
    demoHtml: `<crayon-vote count="42"></crayon-vote>`,
    code: `
class CrayonVote extends fx.Base {
  render() {
    const n = Number(this.getAttribute('count') ?? 42);
    return \`<button class="cr-btn is-outline is-sm" id="b" type="button" aria-pressed="false">\${fx.iconHtml('chevron-up')} <span id="n">\${n}</span></button>\`;
  }
  setup() {
    let n = Number(this.getAttribute('count') ?? 42), on = false;
    this.$('#b').addEventListener('click', () => { on = !on; n += on ? 1 : -1; this.$('#b').setAttribute('aria-pressed', String(on)); this.$('#n').textContent = String(n); fx.sfx(on ? 'pop' : 'tap'); this.emit('change', { count: n, voted: on }); });
  }
}
fx.define('crayon-vote', CrayonVote);`
  },
  {
    id: 'bookmark', cat: 'Nav, Data & Widgets', name: 'Save Ribbon Button',
    how: 'Bookmark toggle switching cleanly between Save & Saved with chime.',
    demoHtml: `<crayon-bookmark></crayon-bookmark>`,
    code: `
class CrayonBookmark extends fx.Base {
  render() { return \`<button class="cr-btn is-outline is-sm" id="b" type="button" aria-pressed="false">\${fx.iconHtml('star')} <span id="tx">Save page</span></button>\`; }
  setup() {
    let on = false;
    this.$('#b').addEventListener('click', () => { on = !on; this.$('#b').setAttribute('aria-pressed', String(on)); this.$('#tx').textContent = on ? 'Saved!' : 'Save page'; fx.sfx(on ? 'chime' : 'tap'); });
  }
}
fx.define('crayon-bookmark', CrayonBookmark);`
  },
  {
    id: 'spoiler', cat: 'Nav, Data & Widgets', name: 'Wax Scratch Spoiler',
    how: 'Concealed note covered with thick crayon scribble — click to reveal.',
    demoHtml: `<crayon-spoiler>Hidden doodle secret: #ffda2b</crayon-spoiler>`,
    code: `
class CrayonSpoiler extends fx.Base {
  static css = \`.sp{display:inline-flex;align-items:center;padding:.2rem .65rem;border:1.8px solid var(--cr-ink);border-radius:.5rem;background:var(--cr-ink);color:transparent;cursor:pointer;font:700 .98rem/1.2 var(--cr-marker);transition:all .18s;user-select:none}.sp.open{background:color-mix(in srgb,var(--cr-fill) 45%,var(--cr-sheet));color:var(--cr-ink)}\`;
  render() { return \`<button class="sp" id="sp" type="button"><slot>Secret note!</slot></button>\`; }
  setup() { this.$('#sp').addEventListener('click', () => { this.$('#sp').classList.toggle('open'); fx.sfx('pop'); }); }
}
fx.define('crayon-spoiler', CrayonSpoiler);`
  },
  {
    id: 'metric-ring', cat: 'Nav, Data & Widgets', name: 'Hand-Drawn Donut Gauge',
    how: 'Circular crayon-stroke progress ring updating cleanly on click.',
    demoHtml: `<crayon-metric-ring value="78"></crayon-metric-ring>`,
    code: `
class CrayonMetricRing extends fx.Base {
  static css = \`.w{position:relative;width:82px;height:82px;cursor:pointer}.w svg{width:100%;height:100%;transform:rotate(-90deg)}.num{position:absolute;inset:0;display:grid;place-items:center;font:700 1.05rem/1 var(--cr-marker)}\`;
  render() {
    const v = Number(this.getAttribute('value') ?? 78);
    return \`<div class="w" id="w" title="Click to bump"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="31" fill="none" stroke="rgba(23,29,43,.14)" stroke-width="9"/><circle id="arc" cx="40" cy="40" r="31" fill="none" stroke="var(--cr-paint)" stroke-width="9" stroke-linecap="round" stroke-dasharray="195" stroke-dashoffset="\${195 - (195 * v) / 100}"/></svg><span class="num" id="n">\${v}%</span></div>\`;
  }
  setup() {
    let v = Number(this.getAttribute('value') ?? 78);
    this.$('#w').addEventListener('click', () => { v = (v + 17) % 101; this.$('#arc').setAttribute('stroke-dashoffset', String(195 - (195 * v) / 100)); this.$('#n').textContent = v + '%'; fx.sfx('tick'); });
  }
}
fx.define('crayon-metric-ring', CrayonMetricRing);`
  },
  {
    id: 'stat', cat: 'Nav, Data & Widgets', name: 'Marker KPI Stat Card',
    how: 'Bold Kalam KPI metric with wax growth badge inside a paper card.',
    demoHtml: `<crayon-stat label="Sketches" value="1,284" delta="+18%"></crayon-stat>`,
    code: `
class CrayonStat extends fx.Base {
  static css = \`.num{font:700 2rem/1 var(--cr-marker);margin:.25rem 0}.cd{cursor:pointer}\`;
  render() {
    return \`<div class="cr-card cd" id="cd" title="Click to increment"><span class="cr-muted">\${fx.esc(this.getAttribute('label') || 'Total')}</span><div class="num" id="v">\${fx.esc(this.getAttribute('value') || '420')}</div><span class="cr-badge" id="d">\${fx.esc(this.getAttribute('delta') || '+12%')}</span></div>\`;
  }
  setup() {
    let n = parseInt(String(this.getAttribute('value') || '420').replace(/[^0-9]/g, ''), 10) || 420;
    this.$('#cd').addEventListener('click', () => { n += 12; this.$('#v').textContent = n.toLocaleString('en-US'); fx.sfx('pop'); this.emit('bump', { value: n }); });
  }
}
fx.define('crayon-stat', CrayonStat);`
  },
  {
    id: 'timeline', cat: 'Nav, Data & Widgets', name: 'Sketch Saga Timeline',
    how: 'Vertical dotted timeline marking steps with crayon dots.',
    demoHtml: `<crayon-timeline></crayon-timeline>`,
    code: `
class CrayonTimeline extends fx.Base {
  static css = \`.tl{display:grid;gap:.5rem;border-left:2.5px dashed var(--cr-ink);padding-left:.9rem;margin-left:.35rem}.it{position:relative;cursor:pointer;border:0;background:transparent;text-align:left;padding:0}.it::before{content:"";position:absolute;left:-1.3rem;top:.25rem;width:.72rem;height:.72rem;border-radius:50%;border:2px solid var(--cr-ink);background:var(--cr-sheet)}.it.on::before{background:var(--cr-paint)}.it.on strong{color:var(--cr-accent)}\`;
  render() { return \`<div class="tl"><button type="button" class="it on"><strong>Sketch</strong><div class="cr-muted">Paper wireframe</div></button><button type="button" class="it"><strong>Color</strong><div class="cr-muted">9 wax crayons</div></button><button type="button" class="it"><strong>Ship</strong><div class="cr-muted">Zero deps live</div></button></div>\`; }
  setup() {
    this.$$('.it').forEach((b, i) => b.addEventListener('click', () => {
      this.$$('.it').forEach((x, j) => x.classList.toggle('on', j <= i));
      fx.sfx('tick'); this.emit('step', { step: i + 1 });
    }));
  }
}
fx.define('crayon-timeline', CrayonTimeline);`
  },
  {
    id: 'wizard', cat: 'Nav, Data & Widgets', name: '3-Step Mini Wizard',
    how: 'Guided Back / Next stepper with crayon dot progress indicator.',
    demoHtml: `<crayon-wizard></crayon-wizard>`,
    code: `
class CrayonWizard extends fx.Base {
  static css = \`.dots{display:flex;gap:.35rem;margin-bottom:.4rem}.d{width:.75rem;height:.75rem;border-radius:50%;border:2px solid var(--cr-ink);background:var(--cr-sheet)}.d.on{background:var(--cr-paint)}\`;
  render() { return \`<div class="cr-paper cr-stack"><div class="dots">\${[0,1,2].map((i) => \`<i class="d\${i===0?' on':''}"></i>\`).join('')}</div><strong id="tx" style="font-family:var(--cr-marker)">Step 1: Pick color</strong><div class="cr-row"><button class="cr-btn is-outline is-sm" id="bk" type="button">Back</button><button class="cr-btn is-solid is-sm" id="nx" type="button">Next</button></div></div>\`; }
  setup() {
    const steps = ['Step 1: Pick color','Step 2: Draw card','Step 3: All done!'];
    let i = 0;
    const upd = () => { this.$('#tx').textContent = steps[i]; this.$$('.d').forEach((d, j) => d.classList.toggle('on', j <= i)); fx.sfx('tap'); };
    this.$('#bk').addEventListener('click', () => { i = Math.max(0, i - 1); upd(); });
    this.$('#nx').addEventListener('click', () => { i = (i + 1) % 3; upd(); });
  }
}
fx.define('crayon-wizard', CrayonWizard);`
  },
  {
    id: 'kanban', cat: 'Nav, Data & Widgets', name: 'Mini Sketch Kanban',
    how: 'Tactile task cards you can advance across To Do, Doing & Done columns.',
    demoHtml: `<crayon-kanban></crayon-kanban>`,
    code: `
class CrayonKanban extends fx.Base {
  static css = \`.cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4rem;width:100%}.col{padding:.4rem;border:1.6px dashed var(--cr-ink);border-radius:.6rem;background:var(--cr-paper);min-height:4.5rem;min-width:0}.col b{display:block;font:700 .8rem/1 var(--cr-marker);margin-bottom:.32rem}.tk{width:100%;appearance:none;text-align:left;border:1.6px solid var(--cr-ink);border-radius:6px;background:var(--cr-fill) var(--cr-wax) center/120px;padding:.24rem .4rem;font-size:.79rem;line-height:1.15;cursor:pointer;margin-bottom:.25rem;display:flex;justify-content:space-between;align-items:center;gap:.2rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\`;
  render() { return \`<div class="cr-stack" style="width:100%;gap:.4rem"><div class="cols" id="c"></div><div class="cr-row" style="justify-content:space-between"><button class="cr-btn is-outline is-sm" id="add" type="button">+ Task</button><span class="cr-muted" id="st">Click card to move →</span></div></div>\`; }
  setup() {
    let tasks = [{ t: 'Sketch', s: 0 }, { t: 'Color', s: 1 }, { t: 'Ship', s: 2 }];
    const names = ['To Do', 'Doing', 'Done'];
    const draw = () => {
      this.$('#c').innerHTML = names.map((nm, ci) => \`<div class="col"><b>\${nm}</b>\${tasks.map((tk, ti) => tk.s === ci ? \`<button class="tk" data-i="\${ti}" type="button"><span>\${fx.esc(tk.t)}</span><span>→</span></button>\` : '').join('')}</div>\`).join('');
      this.$$('.tk').forEach((b) => b.addEventListener('click', () => {
        const t = tasks[Number(b.dataset.i)]; t.s = (t.s + 1) % 3;
        this.$('#st').textContent = t.t + ' → ' + names[t.s];
        draw(); fx.sfx('pop'); this.emit('move', { task: t.t, col: names[t.s] });
      }));
    };
    draw();
    this.$('#add').addEventListener('click', () => {
      if (tasks.length >= 6) { this.$('#st').textContent = 'Max 6 cards'; return; }
      tasks.push({ t: 'Note ' + (tasks.length + 1), s: 0 }); draw(); fx.sfx('chime'); this.emit('add', { count: tasks.length });
    });
  }
}
fx.define('crayon-kanban', CrayonKanban);`
  },
  {
    id: 'sortable', cat: 'Nav, Data & Widgets', name: 'Reorderable Checklist',
    how: 'Move items up/down and check them off with instant crayon fills.',
    demoHtml: `<crayon-sortable></crayon-sortable>`,
    code: `
class CrayonSortable extends fx.Base {
  static css = \`.it{display:flex;align-items:center;gap:.4rem;padding:.3rem .45rem;border:1.6px solid var(--cr-ink);border-radius:.55rem;background:var(--cr-sheet)}.it span{flex:1;font-size:.94rem}.mv{border:0;background:transparent;cursor:pointer;padding:.1rem}\`;
  render() { return \`<div class="cr-stack" id="ls"></div>\`; }
  setup() {
    let items = ['Pack crayons', 'Tape postcard', 'Sign corner'];
    const draw = () => {
      this.$('#ls').innerHTML = items.map((x, i) => \`<div class="it"><span>\${x}</span><button class="mv" data-d="-1" data-i="\${i}" type="button">\${fx.iconHtml('chevron-up')}</button><button class="mv" data-d="1" data-i="\${i}" type="button">\${fx.iconHtml('chevron-down')}</button></div>\`).join('');
      this.$$('.mv').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.i), j = i + Number(b.dataset.d);
        if (j < 0 || j >= items.length) return;
        [items[i], items[j]] = [items[j], items[i]]; draw(); fx.sfx('tick');
      }));
    };
    draw();
  }
}
fx.define('crayon-sortable', CrayonSortable);`
  },
  {
    id: 'carousel', cat: 'Nav, Data & Widgets', name: 'Postcard Carousel',
    how: 'Swipeable 3-slide sticker card carousel with prev/next discs and dots.',
    demoHtml: `<crayon-carousel></crayon-carousel>`,
    code: `
class CrayonCarousel extends fx.Base {
  static css = \`.sl{display:grid;justify-items:center;gap:.2rem;padding:.8rem;background:color-mix(in srgb,var(--cr-fill) 32%,var(--cr-sheet)) var(--cr-wax) center/160px;border:2px solid var(--cr-ink);border-radius:.75rem;text-align:center}.nav{display:flex;justify-content:center;align-items:center;gap:.6rem;margin-top:.45rem}\`;
  render() { return \`<div class="sl" id="sl"></div><div class="nav"><button class="cr-ibtn is-sm" id="p" type="button">\${fx.iconHtml('chevron-left')}</button><span class="cr-muted" id="ct">1 / 3</span><button class="cr-ibtn is-sm" id="n" type="button">\${fx.iconHtml('chevron-right')}</button></div>\`; }
  setup() {
    const slides = [['planet','Orbit Sketch'],['rainbow','Nine Wax Hues'],['cassette','Lo-Fi Beats']];
    let i = 0;
    const draw = () => { this.$('#sl').innerHTML = \`\${fx.stickerHtml(slides[i][0])}<strong style="font-family:var(--cr-marker)">\${slides[i][1]}</strong>\`; this.$('#ct').textContent = (i+1) + ' / 3'; };
    draw();
    this.$('#p').addEventListener('click', () => { i = (i + 2) % 3; draw(); fx.sfx('tap'); });
    this.$('#n').addEventListener('click', () => { i = (i + 1) % 3; draw(); fx.sfx('tap'); });
  }
}
fx.define('crayon-carousel', CrayonCarousel);`
  },
  {
    id: 'calendar-mini', cat: 'Nav, Data & Widgets', name: 'Pocket Month Calendar',
    how: 'Compact inline calendar sheet with clickable wax-circled day picker.',
    demoHtml: `<crayon-calendar-mini></crayon-calendar-mini>`,
    code: `
class CrayonCalendarMini extends fx.Base {
  static css = \`.gd{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center;font-size:.86rem}.gd b{color:var(--cr-accent);font-family:var(--cr-marker)}.d{border:0;background:transparent;padding:.2rem 0;border-radius:6px;cursor:pointer}.d.on{background:var(--cr-fill);outline:1.6px solid var(--cr-ink);font-weight:700}\`;
  render() { return \`<div class="cr-paper"><div class="cr-row" style="justify-content:space-between;margin-bottom:.3rem"><strong style="font-family:var(--cr-marker)">Dec 2026</strong><span class="cr-muted" id="pk">Day 24</span></div><div class="gd">\${['S','M','T','W','T','F','S'].map((x)=>\`<b>\${x}</b>\`).join('')}\${Array.from({length:28},(_,i)=>\`<button class="d\${i+1===24?' on':''}" data-d="\${i+1}" type="button">\${i+1}</button>\`).join('')}</div></div>\`; }
  setup() { this.$$('.d').forEach((b) => b.addEventListener('click', () => { this.$$('.d').forEach((x) => x.classList.toggle('on', x === b)); this.$('#pk').textContent = 'Day ' + b.dataset.d; fx.sfx('tick'); })); }
}
fx.define('crayon-calendar-mini', CrayonCalendarMini);`
  },
  {
    id: 'timer', cat: 'Nav, Data & Widgets', name: 'Focus Kitchen Timer',
    how: 'Live ticking countdown clock with start, pause & reset crayon buttons.',
    demoHtml: `<crayon-timer></crayon-timer>`,
    code: `
class CrayonTimer extends fx.Base {
  static css = \`.tm{font:700 2rem/1 var(--cr-marker);font-variant-numeric:tabular-nums;text-align:center;margin-bottom:.4rem}\`;
  render() { return \`<div class="cr-card" style="text-align:center"><div class="tm" id="t">05:00</div><div class="cr-row" style="justify-content:center"><button class="cr-btn is-solid is-sm" id="go" type="button">Start</button><button class="cr-btn is-outline is-sm" id="rs" type="button">Reset</button></div></div>\`; }
  setup() {
    let sec = 300, iv = null;
    const fmt = () => { this.$('#t').textContent = String(Math.floor(sec/60)).padStart(2,'0') + ':' + String(sec%60).padStart(2,'0'); };
    this.$('#go').addEventListener('click', () => {
      if (iv) { clearInterval(iv); iv = null; this.$('#go').textContent = 'Start'; fx.sfx('tap'); }
      else { this.$('#go').textContent = 'Pause'; fx.sfx('pop'); iv = setInterval(() => { if (sec > 0) sec--; fmt(); }, 1000); }
    });
    this.$('#rs').addEventListener('click', () => { clearInterval(iv); iv = null; sec = 300; fmt(); this.$('#go').textContent = 'Start'; });
    this.teardown = () => clearInterval(iv);
  }
}
fx.define('crayon-timer', CrayonTimer);`
  },
  {
    id: 'chat-bubble', cat: 'Nav, Data & Widgets', name: 'Notebook Chat Stream',
    how: 'Hand-drawn message bubbles with instant composer to append notes.',
    demoHtml: `<crayon-chat-bubble></crayon-chat-bubble>`,
    code: `
class CrayonChatBubble extends fx.Base {
  static css = \`.msgs{display:grid;gap:.35rem;margin-bottom:.45rem;max-height:7.5rem;overflow:auto}.b{padding:.32rem .6rem;border:1.8px solid var(--cr-ink);border-radius:.65rem;background:var(--cr-sheet);width:fit-content;max-width:90%;font-size:.92rem}.b.me{margin-left:auto;background:var(--cr-fill) var(--cr-wax) center/140px}\`;
  render() { return \`<div class="msgs" id="ms"><div class="b">Love this wax paper theme!</div><div class="b me">Zero dependencies too.</div></div><div class="cr-row" style="flex-wrap:nowrap"><input class="cr-input" id="in" placeholder="Say hi..."><button class="cr-btn is-solid is-sm" id="sd" type="button">Send</button></div>\`; }
  setup() {
    const go = () => {
      const v = this.$('#in').value.trim(); if (!v) return;
      const d = document.createElement('div'); d.className = 'b me'; d.textContent = v;
      this.$('#ms').appendChild(d); this.$('#in').value = ''; this.$('#ms').scrollTop = 999; fx.sfx('pop');
    };
    this.$('#sd').addEventListener('click', go);
    this.$('#in').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  }
}
fx.define('crayon-chat-bubble', CrayonChatBubble);`
  },
  {
    id: 'diff-view', cat: 'Nav, Data & Widgets', name: 'Sketch Code Diff',
    how: 'Clean green/red marker diff panel with Apply Patch toggle button.',
    demoHtml: `<crayon-diff-view></crayon-diff-view>`,
    code: `
class CrayonDiffView extends fx.Base {
  static css = \`.ln{padding:.18rem .5rem;font:.82rem/1.4 var(--cr-mono)}.add{background:rgba(21,188,101,.2)}.del{background:rgba(236,39,59,.16);text-decoration:line-through}.ok{background:rgba(21,188,101,.14);color:#0f5132}\`;
  render() { return \`<div class="cr-code-box"><div class="cr-code-hd"><span>theme.css</span><button class="cr-btn is-outline is-sm" id="ap" type="button">Apply Patch</button></div><div id="df"></div></div>\`; }
  setup() {
    let merged = false;
    const draw = () => {
      this.$('#df').innerHTML = merged
        ? \`<div class="ln ok">  background: #fffaf0;</div><div class="ln ok">  font-family: "CrayonHand";</div>\`
        : \`<div class="ln del">- background: #fff;</div><div class="ln add">+ background: #fffaf0;</div><div class="ln add">+ font-family: "CrayonHand";</div>\`;
      this.$('#ap').textContent = merged ? 'Revert' : 'Apply Patch';
    };
    draw();
    this.$('#ap').addEventListener('click', () => { merged = !merged; draw(); fx.sfx(merged ? 'chime' : 'tap'); this.emit('mode', { merged }); });
  }
}
fx.define('crayon-diff-view', CrayonDiffView);`
  },
  {
    id: 'color-ramp', cat: 'Nav, Data & Widgets', name: '5-Step Crayon Ramp',
    how: 'Tonal crayon swatch ramp — click any step to copy its exact hex value.',
    demoHtml: `<crayon-color-ramp></crayon-color-ramp>`,
    code: `
class CrayonColorRamp extends fx.Base {
  static css = \`.rp{display:grid;grid-template-columns:repeat(5,1fr);gap:.32rem}.sw{height:3rem;border:1.8px solid var(--cr-ink);border-radius:8px;cursor:pointer;font:600 .72rem/1 var(--cr-mono);display:grid;place-items:end center;padding:.28rem .25rem;background-image:var(--cr-wax);background-size:140px;transition:transform .14s}.sw:hover{transform:translateY(-2px)}\`;
  render() {
    const ramps = {
      yellow: [['#fff3b0','#171d2b'],['#ffe066','#171d2b'],['#ffcb12','#171d2b'],['#cc9600','#fffef8'],['#765400','#fffef8']],
      orange: [['#ffe5cc','#171d2b'],['#ffc285','#171d2b'],['#ff7214','#171d2b'],['#c84f00','#fffef8'],['#803000','#fffef8']],
      red: [['#ffd9da','#171d2b'],['#ff9a9c','#171d2b'],['#ec273b','#fffef8'],['#b8172b','#fffef8'],['#7a0c1b','#fffef8']],
      pink: [['#ffe0ee','#171d2b'],['#ffadd2','#171d2b'],['#ff4095','#fffef8'],['#c61b69','#fffef8'],['#801045','#fffef8']],
      purple: [['#eee3ff','#171d2b'],['#cfb5ff','#171d2b'],['#7838cd','#fffef8'],['#5a269f','#fffef8'],['#3d186f','#fffef8']],
      blue: [['#dcecff','#171d2b'],['#9cc8ff','#171d2b'],['#105edc','#fffef8'],['#0c46a6','#fffef8'],['#072d6e','#fffef8']],
      teal: [['#d9f7f3','#171d2b'],['#88e8dc','#171d2b'],['#00b7a3','#171d2b'],['#008275','#fffef8'],['#00524a','#fffef8']],
      green: [['#daf7e5','#171d2b'],['#92e6b2','#171d2b'],['#15bc65','#171d2b'],['#0d8748','#fffef8'],['#06542b','#fffef8']],
      graphite: [['#e6e9ef','#171d2b'],['#b8c0d0','#171d2b'],['#67728a','#fffef8'],['#384158','#fffef8'],['#171d2b','#fffef8']],
    };
    const steps = ramps[this.getAttribute('data-crayon') || fx.getColor()] || ramps.yellow;
    return \`<div class="rp" id="rp">\${steps.map(([bg,fg]) => \`<button class="sw" type="button" data-h="\${bg}" style="background-color:\${bg};color:\${fg}">\${bg.slice(1)}</button>\`).join('')}</div><span class="cr-muted" id="st" style="display:block;margin-top:.38rem">Click any shade to copy hex</span>\`;
  }
  setup() {
    const bind = () => this.$$('.sw').forEach((b) => b.addEventListener('click', async () => { await fx.copyText(b.dataset.h); this.$('#st').textContent = 'Copied ' + b.dataset.h; fx.sfx('tick'); this.emit('copy', { hex: b.dataset.h }); }));
    bind();
    const onTheme = () => { this.paint(); };
    this.addEventListener('crayon-theme', onTheme);
    this.onCleanup(() => this.removeEventListener('crayon-theme', onTheme));
  }
}
fx.define('crayon-color-ramp', CrayonColorRamp);`
  },
  {
    id: 'voice-memo', cat: 'Nav, Data & Widgets', name: 'Cassette Voice Memo',
    how: 'Live ticking audio memo recorder with 10-bar animated wax waveform.',
    demoHtml: `<crayon-voice-memo></crayon-voice-memo>`,
    code: `
class CrayonVoiceMemo extends fx.Base {
  static css = \`.wv{display:flex;align-items:center;justify-content:center;gap:4px;height:2.2rem;margin:.35rem 0}.wv i{width:5px;border-radius:99px;background:var(--cr-paint);border:1.2px solid var(--cr-ink);height:8px;transition:height .15s}\`;
  render() { return \`<div class="cr-paper" style="text-align:center"><div class="cr-row" style="justify-content:center">\${fx.iconHtml('microphone')}<strong id="tm" style="font:700 1.2rem/1 var(--cr-marker)">00:00</strong></div><div class="wv" id="wv">\${Array.from({length:10},()=>'<i></i>').join('')}</div><div class="cr-row" style="justify-content:center"><button class="cr-btn is-solid is-sm" id="rc" type="button">Record</button><button class="cr-btn is-outline is-sm" id="cl" type="button">Clear</button></div></div>\`; }
  setup() {
    let on = false, s = 0, iv = null;
    const bars = this.$$('.wv i');
    this.$('#rc').addEventListener('click', () => {
      on = !on; this.$('#rc').textContent = on ? 'Stop' : 'Record'; fx.sfx(on ? 'pop' : 'tap');
      clearInterval(iv);
      if (on) {
        iv = setInterval(() => {
          s++; this.$('#tm').textContent = '00:' + String(s).padStart(2, '0');
          bars.forEach((b) => { b.style.height = (6 + Math.random() * 24).toFixed(0) + 'px'; });
        }, 350);
      } else { bars.forEach((b) => { b.style.height = '8px'; }); }
      this.emit('change', { recording: on, seconds: s });
    });
    this.$('#cl').addEventListener('click', () => { clearInterval(iv); on = false; s = 0; this.$('#tm').textContent = '00:00'; this.$('#rc').textContent = 'Record'; bars.forEach((b) => { b.style.height = '8px'; }); fx.sfx('trash'); this.emit('clear'); });
    this.teardown = () => clearInterval(iv);
  }
}
fx.define('crayon-voice-memo', CrayonVoiceMemo);`
  },
];
