<div align="center">

[![ShikaUI — 374 zero-dependency Web Components across Z-Capsule, Z-Sakuga, Z-Crayon and Z-Impact](https://shikaui.vercel.app/gallery/og-preview.jpg)](https://shikaui.vercel.app/)

# ShikaUI

**374 zero-dependency Web Components in four themed collections.**  
Load one classic script, place the custom element, and keep the interaction, Shadow DOM styles, and sound with the control.

[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](https://github.com/CodewithEvilxd/shikaui/blob/main/LICENSE)
[![Dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](https://github.com/CodewithEvilxd/shikaui/blob/main/package.json)
[![Web Components: 374](https://img.shields.io/badge/Web%20Components-374-blue.svg)](https://shikaui.vercel.app/r/registry.json)
[![Live site](https://img.shields.io/badge/live-shikaui.vercel.app-orange.svg)](https://shikaui.vercel.app/)

[Live gallery](https://shikaui.vercel.app/) · [Z-Capsule](https://shikaui.vercel.app/z-capsule/) · [Z-Sakuga](https://shikaui.vercel.app/z-sakuga/) · [Z-Crayon](https://shikaui.vercel.app/z-crayon/) · [Z-Impact](https://shikaui.vercel.app/z-impact/) · [Full registry](https://shikaui.vercel.app/r/registry.json)

</div>

ShikaUI is a set of hand-built custom elements. Each control lives in its own JavaScript file, registers a tag, and renders inside Shadow DOM. The four collections share that delivery model and keep their own visual language: paper-cut Dragon Ball UI, canvas VFX, wax-crayon sketchbook controls, and manga impact physics.

## Why ShikaUI

- **One file per control.** Load a classic `<script>` and place the matching custom element. Pages can use the controls with no bundler step.
- **Zero dependencies.** [`package.json`](https://github.com/CodewithEvilxd/shikaui/blob/main/package.json) declares no `dependencies` or `devDependencies`. Component scripts run as classic JavaScript with no `import` or `require`.
- **Shadow DOM isolation.** Every published control calls `attachShadow`, so host CSS stays outside the control.
- **Synthesized Web Audio.** Sound cues are generated in the browser. Component sources ship without MP3 files.
- **Plain HTML and React.** The live site documents a script-and-tag embed and a React ref plus `change` listener for Z-Capsule controls.
- **shadcn CLI install.** Each control has a registry item at `https://shikaui.vercel.app/r/<name>.json`. The combined index lists all 374 items.

## Collections

| Collection | Count | Style | Live folder | Source |
| --- | ---: | --- | --- | --- |
| **Z-Capsule** · Vol. 01 | 100 | Dragon Ball paper-cut UI with Trazo SVG artwork and synthesized cues. Tags use the `shika-` prefix. | [z-capsule](https://shikaui.vercel.app/z-capsule/) | [`packages/z-capsule/`](https://github.com/CodewithEvilxd/shikaui/tree/main/packages/z-capsule) |
| **Z-Sakuga** · Vol. 02 | 100 | Dragon Ball canvas VFX controls with spring motion, five aura themes, and 38 brushed Katakana word drawings. Tags use the `sakuga-` prefix. | [z-sakuga](https://shikaui.vercel.app/z-sakuga/) | [`packages/z-sakuga/`](https://github.com/CodewithEvilxd/shikaui/tree/main/packages/z-sakuga) |
| **Z-Crayon** · Vol. 03 | 100 | Hand-drawn wax-crayon controls on cream paper, with 9 crayon themes, 5 mascots, inline icons, and 16 stickers. Tags use the `crayon-` prefix. | [z-crayon](https://shikaui.vercel.app/z-crayon/) | [`packages/z-crayon/`](https://github.com/CodewithEvilxd/shikaui/tree/main/packages/z-crayon) |
| **Z-Impact** · Vol. 04 | 74 | Manga-physics controls with elastic motion, halftone fills, Katakana impact lettering, and procedural Web Audio. Tags use the `impact-` prefix. | [z-impact](https://shikaui.vercel.app/z-impact/) | [`packages/z-impact/`](https://github.com/CodewithEvilxd/shikaui/tree/main/packages/z-impact) |

Z-Capsule files embed their artwork, fonts, and audio, so those scripts are larger. Measured sizes in this repo run from about 441 KiB to about 3.3 MiB. Load only the controls a page needs.

Z-Sakuga scripts resolve shared fonts from the site `/fonts/` path used by the collection pages. Z-Crayon scripts load [`fonts/`](https://github.com/CodewithEvilxd/shikaui/tree/main/packages/z-crayon/fonts) and [`assets/`](https://github.com/CodewithEvilxd/shikaui/tree/main/packages/z-crayon/assets) relative to the script URL, unless you set `window.CRAYON_FONTS` and `window.CRAYON_ASSETS`.

## Quick start

### shadcn CLI

Z-Capsule items use the folder slug. The other collections prefix the slug.

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/kanban.json
npx shadcn@latest add https://shikaui.vercel.app/r/z-sakuga-button.json
npx shadcn@latest add https://shikaui.vercel.app/r/z-crayon-button.json
npx shadcn@latest add https://shikaui.vercel.app/r/z-impact-button.json
```

The registry writes files under `public/shikaui/`. Z-Capsule `kanban` targets `public/shikaui/kanban.js`. Prefixed items target a collection folder, for example `public/shikaui/z-sakuga/button.js`.

You can also copy a file from this repository:

```text
packages/z-capsule/kanban/kanban.js
packages/z-sakuga/button/button.js
packages/z-crayon/button/button.js
packages/z-impact/button/button.js
```

Keep the MIT notice and any embedded font licenses with the files you distribute.

### Plain HTML

Z-Capsule Kanban Sprint emits a bubbling `change` event. Read `event.detail.value`, or read `.value` after the element connects.

```html
<script src="/shikaui/kanban.js"></script>
<shika-kanban></shika-kanban>
<script>
  const board = document.querySelector('shika-kanban')
  board.addEventListener('change', (event) => {
    console.log(event.detail.value)
  })
</script>
```

Other collections use their own tags. Event names vary by control. The demo page for that control lists the event it fires.

```html
<script src="/shikaui/z-sakuga/button.js"></script>
<sakuga-button>Kamehameha!</sakuga-button>

<script src="/shikaui/z-crayon/button.js"></script>
<crayon-button>Press me</crayon-button>

<script src="/shikaui/z-impact/button.js"></script>
<impact-button>Confirm</impact-button>
```

### React

Custom elements work in React when the script is loaded on the client. Attach the listener with a ref, as shown on the [live site](https://shikaui.vercel.app/). If the framework renders on the server, keep the script load and DOM listener inside a client boundary.

```jsx
import { useEffect, useRef } from 'react'
import './public/shikaui/kanban.js'

export function Board({ onMove }) {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    const onChange = (event) => onMove?.(event.detail.value)
    node?.addEventListener('change', onChange)
    return () => node?.removeEventListener('change', onChange)
  }, [onMove])

  return <shika-kanban ref={ref} />
}
```

### npm

The [`@rajdevxd/shikaui`](https://www.npmjs.com/package/@rajdevxd/shikaui) package (`1.1.0`) bundles all **374** standalone controls across all four collections (`packages/z-capsule/`, `packages/z-sakuga/`, `packages/z-crayon/` + fonts/assets, and `packages/z-impact/` + assets), along with their cores, registries, and `llms.txt` indexes.

```sh
npm i @rajdevxd/shikaui
```

## Preview

The homepage and collection folders are the interactive preview. Day and night paper studies from the making-of notes:

![Day paper study](https://raw.githubusercontent.com/CodewithEvilxd/shikaui/main/src/docs/day.png)
![Night paper study](https://raw.githubusercontent.com/CodewithEvilxd/shikaui/main/src/docs/night.png)

Open a single demo, or add `?embed=1` to hide the page chrome:

- [Kanban Sprint](https://shikaui.vercel.app/z-capsule/kanban/)
- [Saiyan Impact Button](https://shikaui.vercel.app/z-sakuga/button/)
- [Crayon Pill Button](https://shikaui.vercel.app/z-crayon/button/)
- [Slam Button](https://shikaui.vercel.app/z-impact/button/)

## Events, motion, and sound

**Z-Capsule.** Controls share `window.ShikaUI` for font registration and for publishing state. A typical host sets `.value` and dispatches a bubbling `change` event with `{ detail: { value } }`. Per-control attributes and value shapes are listed in [`src/site/llms.txt`](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/llms.txt) and in each folder README.

**Z-Sakuga.** Scripts install `window.SakugaFX`. Aura themes are `Saiyan Gold`, `SSJ Blue`, `Ultra Instinct`, `Gohan Beast`, and `Manga Ink`. Set `SakugaFX.tune.muted = true` to silence cues.

**Z-Crayon.** Scripts install `window.CrayonFX`. Use `CrayonFX.setMuted(true)` and `CrayonFX.isMuted()`. Theme color is available through `CrayonFX.setColor` and `CrayonFX.getColor`.

**Z-Impact.** Scripts install `window.ZImpact`. Set `ZImpact.muted = true` to silence cues.

Every component file in all four collections contains a `prefers-reduced-motion` check. Several controls also expose keyboard interaction on their demo pages. Each demo is the source of truth for that control’s focus order and shortcuts.

Z-Capsule `<shika-mute>` is a sample switch that plays a test bell.

## Browser notes

These controls need Custom Elements, Shadow DOM, and, when a cue plays, Web Audio. The automated suite in [`src/tools/test.mjs`](https://github.com/CodewithEvilxd/shikaui/blob/main/src/tools/test.mjs) runs Chromium with a phone-sized viewport, simulated touch, and a fake microphone.

Microphone capture, clipboard writes, and the record-deck AudioWorklet work best on HTTPS or localhost. The Z-Capsule voice demo asks for permission and stops at one minute. Recordings and photos stay on the device.

The people, tracks, promo codes, and sample files in the demos are fixtures. Supply your own persistence, form wiring, and backend calls.

## Project structure

```text
shikaui/
├── api/                 Vercel routes, including the /r/<name>.json registry
├── packages/
│   ├── z-capsule/       100 paper-cut controls
│   ├── z-sakuga/        100 canvas VFX controls
│   ├── z-crayon/        100 wax-crayon controls, plus shared assets and fonts
│   └── z-impact/        74 manga-physics controls
├── src/
│   ├── config/          Site and sponsor configuration
│   ├── docs/            Making-of notes and the ShikaUI skill
│   ├── engine/          Z-Capsule source drawings, styles, and helpers
│   ├── lib/             Registry map and shared server helpers
│   ├── site/            Homepage, fonts, gallery art, llms.txt, registry.json
│   ├── tests/           Additional Node tests
│   └── tools/           Dev server, builders, docs generator, browser suite
├── LICENSE
└── package.json
```

[`src/site/registry.json`](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/registry.json) lists the 100 Z-Capsule items. [`https://shikaui.vercel.app/r/registry.json`](https://shikaui.vercel.app/r/registry.json) lists all 374.

## Local development

Use a current Node.js release. From the repository root:

```sh
node src/tools/dev.mjs
```

The server listens on `http://127.0.0.1:8000/` by default. Set `PORT` to change the port. Then open a collection such as `http://127.0.0.1:8000/z-capsule/`.

Rebuild and verify generated output:

```sh
node src/tools/build.mjs
node src/tools/docs.mjs
node src/tools/build.mjs --check
node src/tools/docs.mjs --check
node src/tools/build-sakuga.mjs
node src/tools/crayon/build.mjs
node src/tools/impact/build.mjs
```

`--check` is implemented by the shared writer in [`src/tools/files.mjs`](https://github.com/CodewithEvilxd/shikaui/blob/main/src/tools/files.mjs), which `build.mjs` and `docs.mjs` use. Z-Sakuga also accepts `node src/tools/build-sakuga.mjs --check`.

Browser tests need the local server, Playwright Core, and Chromium:

```sh
npm install --no-save --package-lock=false playwright-core
node src/tools/test.mjs http://localhost:8000/gallery/
```

Set `CHROME` if Chromium is not at `/usr/bin/chromium`. `/gallery/` forwards to the Z-Capsule collection.

To rebuild the synthesized Z-Capsule mixes from scratch, install NumPy, SciPy, and SoundFile for Python 3, then run `node src/tools/build.mjs --remix` and regenerate the docs. The cue generator is [`src/tools/synthesize.py`](https://github.com/CodewithEvilxd/shikaui/blob/main/src/tools/synthesize.py).

Edit Z-Capsule source in [`src/engine/`](https://github.com/CodewithEvilxd/shikaui/tree/main/src/engine), shared helpers in [`src/engine/core.js`](https://github.com/CodewithEvilxd/shikaui/blob/main/src/engine/core.js), and control descriptions in [`src/tools/spec.mjs`](https://github.com/CodewithEvilxd/shikaui/blob/main/src/tools/spec.mjs). Collection cards on the homepage come from [`src/tools/collections.mjs`](https://github.com/CodewithEvilxd/shikaui/blob/main/src/tools/collections.mjs).

## Component catalog

Folder names are the install slugs. Z-Capsule registry names match the folder. The other collections prefix the folder name with `z-sakuga-`, `z-crayon-`, or `z-impact-`.

<details>
<summary><strong>Z-Capsule · 100 controls · <code>shika-*</code></strong></summary>

`accordion`, `apitester`, `assignee`, `avatar`, `banner`, `cardvault`, `carousel`, `changelog`, `checklist`, `checkout`, `command`, `compare`, `confirm`, `context`, `copy`, `crumb`, `date`, `diff`, `diffeditor`, `drawer`, `drumpad`, `facet`, `fileclone`, `filecreate`, `filedelete`, `fileperm`, `filerename`, `flip`, `footer`, `heatmap`, `herocta`, `hotkey`, `i18n`, `inbox`, `kanban`, `knob`, `layoutgrid`, `markdown`, `megamenu`, `mention`, `meter`, `mixer`, `modal`, `mood`, `mute`, `navbar`, `notfound`, `otp`, `pager`, `password`, `pattern`, `poll`, `popover`, `presence`, `pricing`, `privacy`, `progress`, `prompt`, `qrcode`, `queue`, `range`, `rating`, `save`, `scratch`, `search`, `select`, `share`, `sidebar`, `skeleton`, `slider`, `sparkline`, `splitpane`, `spoiler`, `statusbar`, `stepper`, `steps`, `stopwatch`, `swatch`, `table`, `tabs`, `tags`, `terminal`, `theme`, `themestudio`, `ticker`, `timeline`, `timer`, `toast`, `toaststack`, `tour`, `transfer`, `tree`, `unbox`, `undo`, `upload`, `uploadmulti`, `usagebar`, `voice`, `voicewave`, `zenkai`

</details>

<details>
<summary><strong>Z-Sakuga · 100 controls · <code>sakuga-*</code></strong></summary>

`accordion`, `agent-status`, `alert`, `api-tester`, `audio-btn`, `avatar`, `avatar-stack`, `badge`, `banner`, `bookmark`, `breadcrumb`, `button`, `calendar-mini`, `carousel`, `chat-bubble`, `checkbox`, `checkout-card`, `chips`, `code-block`, `color-picker`, `color-ramp`, `combobox`, `command`, `compare`, `composer`, `confirm-check`, `context-menu`, `copy`, `copy-chip`, `countdown-chip`, `counter`, `cropper`, `date-picker`, `dial`, `dialog`, `diff-view`, `dock`, `drawer`, `dropzone`, `empty-badge`, `empty-state`, `fab-menu`, `file-tree`, `file-upload`, `filter-pill`, `hold-button`, `inline-edit`, `input`, `kanban`, `kbd`, `link-preview`, `metric-ring`, `newsletter`, `notify-stack`, `otp`, `pagination`, `password`, `popover`, `pricing-switch`, `progress`, `pull-refresh`, `pulse-bar`, `qty-row`, `radio`, `range`, `rating`, `reaction-bar`, `search-bar`, `segmented`, `select`, `shortcut-pal`, `skeleton`, `slider`, `sortable`, `split-button`, `split-pane`, `spoiler`, `spotlight`, `star-rating`, `stat`, `status-dot`, `step-dots`, `stepper`, `strength-meter`, `swipe-deck`, `table`, `tabs`, `tags`, `textarea`, `theme-btn`, `timeline`, `timer`, `toast`, `toggle`, `toggle-group`, `tooltip`, `transfer`, `voice-memo`, `vote`, `wizard`

</details>

<details>
<summary><strong>Z-Crayon · 100 controls · <code>crayon-*</code></strong></summary>

`accordion`, `alert`, `alert-dialog`, `audio-player`, `autocomplete`, `avatar-builder`, `avatar-portrait`, `badge`, `banner`, `bookmark`, `breadcrumbs`, `button`, `button-group`, `calendar-mini`, `callout`, `carousel`, `chat-bubble`, `checkbox`, `checkbox-group`, `clipboard-text`, `code-block`, `collapsible`, `color-picker`, `color-ramp`, `combobox`, `command`, `confirm-check`, `context-menu`, `copy-button`, `crayon-picker`, `date-picker`, `dialog`, `diff-view`, `drawer`, `dropzone`, `empty-state`, `fieldset`, `file-upload`, `flow`, `grid`, `heading`, `help`, `highlight`, `icon`, `icon-button`, `input`, `input-group`, `kanban`, `kbd`, `layer-card`, `layer-dialog`, `link`, `menu`, `meter`, `metric-ring`, `newsletter`, `notify-stack`, `number-field`, `otp`, `pagination`, `paper`, `play-button`, `popover`, `progress`, `radio`, `radio-group`, `range`, `rating`, `segmented`, `select`, `sensitive-input`, `separator`, `sidebar`, `skeleton`, `slider`, `sortable`, `spinner`, `spoiler`, `stat`, `status-dot`, `sticker`, `sticker-postcard`, `strength-meter`, `switch`, `table`, `tabs`, `tags`, `text`, `textarea`, `timeline`, `timer`, `toast`, `toc`, `toggle-button`, `toggle-group`, `toolbar`, `tooltip`, `voice-memo`, `vote`, `wizard`

</details>

<details>
<summary><strong>Z-Impact · 74 controls · <code>impact-*</code></strong></summary>

`accordion`, `alert`, `approve`, `badge`, `banner`, `battery`, `bell`, `bookmark`, `breadcrumb`, `button`, `card`, `chat`, `checkbox`, `checklist`, `coin-flip`, `color-swatch`, `confetti`, `copy`, `date-pill`, `delete`, `dial`, `dice`, `download`, `drawer-trigger`, `drop`, `dropdown`, `drum-pad`, `equalizer`, `fab`, `hold-confirm`, `inbox`, `input`, `kanban`, `kbd-combo`, `keypad`, `like`, `meter`, `modal-trigger`, `orb`, `otp`, `pagination`, `password`, `pitch-pad`, `popover`, `power-bar`, `progress`, `radio`, `range`, `rating`, `refresh`, `search`, `segmented`, `share`, `skeleton`, `slider`, `speedometer`, `spinner`, `split-btn`, `stepper`, `stopwatch`, `switch-group`, `table`, `tabs`, `tags`, `textarea`, `tilt-card`, `timer`, `toast`, `toggle`, `tooltip`, `undo-btn`, `upvote`, `voice`, `volume-bars`

</details>

## Make your own

Start with the [ShikaUI skill](https://github.com/CodewithEvilxd/shikaui/blob/main/src/docs/skills/shikaui/SKILL.md) and its [working button](https://github.com/CodewithEvilxd/shikaui/blob/main/src/docs/skills/shikaui/starter.html). The [making-of notes](https://github.com/CodewithEvilxd/shikaui/blob/main/src/docs/making-of/README.md) describe the Z-Capsule paper-cut drawings, registration of transformed portraits, and synthesized cues.

## Contributing

Issues and pull requests are welcome on [GitHub](https://github.com/CodewithEvilxd/shikaui/issues).

1. Change source files, then rebuild the collection you touched.
2. Run the matching `--check` command when the tool supports it.
3. Open the demo locally and confirm the gesture, keyboard path, reduced-motion path, and sound-off path.

## License

The code, artwork, and synthesized audio are [MIT licensed](https://github.com/CodewithEvilxd/shikaui/blob/main/LICENSE). Copyright 2026 codewithevilxd.

Bundled fonts keep their SIL Open Font License notices:

- [Anton](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/fonts/anton-OFL.txt)
- [Archivo Black](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/fonts/archivoblack-OFL.txt)
- [JetBrains Mono](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/fonts/jetbrainsmono-OFL.txt)
- [Space Grotesk](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/fonts/spacegrotesk-OFL.txt)
- [Caveat Brush](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/fonts/caveatbrush-OFL.txt)
- [Kaushan Script](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/fonts/kaushanscript-OFL.txt)
- [Gabarito](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/fonts/gabarito-OFL.txt)
- [Geist](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/fonts/geist-OFL.txt)
- [Geist Mono](https://github.com/CodewithEvilxd/shikaui/blob/main/src/site/fonts/geist-mono-OFL.txt)

Z-Capsule component files embed the Anton, Archivo Black, JetBrains Mono, Space Grotesk, Caveat Brush, and Kaushan Script notices. The live [license page](https://shikaui.vercel.app/license/) repeats the MIT text.

## Credits

ShikaUI is made by [codewithevilxd](https://github.com/CodewithEvilxd).

- GitHub: [@CodewithEvilxd](https://github.com/CodewithEvilxd)
- X: [@codewithevilxd](https://x.com/codewithevilxd)
- Site: [https://shikaui.vercel.app/](https://shikaui.vercel.app/)

Dragon Ball characters and names belong to their respective owners. This project is an independent MIT-licensed UI collection.

## Star the repo

If ShikaUI is useful in your project, star [CodewithEvilxd/shikaui](https://github.com/CodewithEvilxd/shikaui) so other builders can find the collections.
