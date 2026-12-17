# ShikaUI

One hundred web controls from Shikake FM, a Dragon Ball pirate radio station. Scratch a record to change the mix. Pull a cord to put Lord Beerus to sleep. Summon Shenron by holding all seven Dragon Balls. Create, rename, clone, delete or chmod files, toggle responsive site headers, mega-menus, sidebars, Kanban boards, SVG sparklines, live QR passes, 3D flip cards, REST API testers, heatmaps, stopwatches, terminals, MPC beat pads and the #100 ZenKai Collector Pass — powered by crisp Trazo SVG vector icons.

Each control is one plain JavaScript file. Its artwork, fonts, audio and license notices travel with it. Load the script and use its custom element in HTML.

![ShikaUI, all one hundred controls](site/gallery/title.jpg)

## Collections

ShikaUI opens on the **Collections Portal Homepage** (`index.html`), so multiple themed packs live cleanly side by side without mixing styles.

- **Vol. 01 — [Z-Capsule](components/z-capsule/)**: All **100** Dragon Ball paper-cut web controls (`#01`–`#100`) with custom Shadow DOM styles, Trazo SVG vectors, and synthesized Web Audio SFX.
- **Radio Tape Deck — [Shikake FM Player](dist/)**: Single-stage Side A (`01–06`) + Side B (`07–100`) interactive showcase player.
- **Adding Future Volumes**: Register new collection folders in [src/tools/collections.mjs](src/engine/tools/collections.mjs) and run `node src/tools/docs.mjs` to add new folder boxes to the homepage automatically.

## All 100 controls (Z-Capsule Vol. 01)

| Control | Element | Gesture |
| --- | --- | --- |
| [01 Cast Call](components/z-capsule/assignee/) | `<shika-assignee>` | Click a name or drag to choose a fighter. |
| [02 No Peeking](components/z-capsule/password/) | `<shika-password>` | Type a sample password and slide the star to reveal it. |
| [03 Save for Later](components/z-capsule/save/) | `<shika-save>` | Pull the bookmark to save the record sleeve. |
| [04 Night Circuit](components/z-capsule/scratch/) | `<shika-scratch>` | Play the beat and scratch the vinyl in either direction. |
| [05 Sound Check](components/z-capsule/mute/) | `<shika-mute>` | Slide the switch to ring the bell. |
| [06 Paper Jam](components/z-capsule/undo/) | `<shika-undo>` | Shred Take 07 and wind the five pieces back together. |
| [07 Carbon Copy](components/z-capsule/copy/) | `<shika-copy>` | Pull a duplicate ticket to copy the link. |
| [08 Hot Mic](components/z-capsule/voice/) | `<shika-voice>` | Hold the microphone to record a voice message. |
| [09 Cut in Line](components/z-capsule/queue/) | `<shika-queue>` | Lift a track to reorder the queue. |
| [10 Close Up](components/z-capsule/avatar/) | `<shika-avatar>` | Swipe through the fighters or crop your own photo. |
| [11 Star Power](components/z-capsule/rating/) | `<shika-rating>` | Slide across the row to rate the mix. |
| [12 Night Shift](components/z-capsule/theme/) | `<shika-theme>` | Pull the light cord to put Beerus to sleep. |
| [13 Radar Scan](components/z-capsule/search/) | `<shika-search>` | Type to scan the Dragon Radar or filter by scope. |
| [14 Senzu Pack](components/z-capsule/stepper/) | `<shika-stepper>` | Tap minus or plus, or drag across the count to adjust. |
| [15 Capsule Drop](components/z-capsule/upload/) | `<shika-upload>` | Drop any file onto the capsule or click to browse. |
| [16 Form Shift](components/z-capsule/tabs/) | `<shika-tabs>` | Slide the marker or tap to switch Majin Buu forms. |
| [17 Grant Wish](components/z-capsule/confirm/) | `<shika-confirm>` | Hold to light all seven Dragon Balls and summon Shenron. |
| [18 Power Level](components/z-capsule/slider/) | `<shika-slider>` | Slide the scouter reticle across Frieza’s power meter. |
| [19 Sword Slice](components/z-capsule/accordion/) | `<shika-accordion>` | Tap the FAQ strip for Future Trunks to slice it open. |
| [20 Kame Blast](components/z-capsule/toast/) | `<shika-toast>` | Launch a Kamehameha alert toast with an auto-dismiss timer. |
| [21 Vault Code](components/z-capsule/otp/) | `<shika-otp>` | Type a four-digit PIN into Whis’s Angelic Vault tiles. |
| [22 Instant Hop](components/z-capsule/steps/) | `<shika-steps>` | Click a checkpoint or press Warp Next to teleport Goku. |
| [23 Fusion Sync](components/z-capsule/tags/) | `<shika-tags>` | Toggle two or more skill chips to spark a fusion. |
| [24 Cell Clock](components/z-capsule/timer/) | `<shika-timer>` | Pick a duration and start Perfect Cell’s tournament countdown. |
| [25 Aura Palette](components/z-capsule/swatch/) | `<shika-swatch>` | Choose an aura swatch to change the UI accent color. |
| [26 Capsule Plan](components/z-capsule/pricing/) | `<shika-pricing>` | Switch Monthly or Yearly billing on the Capsule Corp plan card. |
| [27 Page Warp](components/z-capsule/pager/) | `<shika-pager>` | Tap a Time-Skip crystal or Prev/Next to paginate. |
| [28 Dual Bound](components/z-capsule/range/) | `<shika-range>` | Drag both energy handles independently to set a min/max range. |
| [29 Pod Hatch](components/z-capsule/modal/) | `<shika-modal>` | Open the Saiyan Space Pod cockpit dialog to confirm or dismiss. |
| [30 Kai Shortcut](components/z-capsule/command/) | `<shika-command>` | Filter and run commands from North Kai’s telepathy palette. |
| [31 Nimbus Glide](components/z-capsule/carousel/) | `<shika-carousel>` | Swipe through cards while Kid Goku banks along Flying Nimbus. |
| [32 Ki Charge](components/z-capsule/progress/) | `<shika-progress>` | Step through build stages along Goku Black Rosé’s scythe gauge. |
| [33 Dende Pulse](components/z-capsule/share/) | `<shika-share>` | Open Namekian sharing petals and pick a share channel. |
| [34 Time Machine](components/z-capsule/date/) | `<shika-date>` | Select a weekday and time slot to book the Time Machine. |
| [35 Champion Belt](components/z-capsule/banner/) | `<shika-banner>` | Accept, decline, or claim promo code SATAN25 on the consent bar. |
| [36 Gravity Dial](components/z-capsule/knob/) | `<shika-knob>` | Twist the rotary Capsule dial up to 500G. |
| [37 Fusion Rift](components/z-capsule/compare/) | `<shika-compare>` | Slide the vertical curtain between Super Saiyan Vegito and Gogeta Blue. |
| [38 Kame Vault](components/z-capsule/drawer/) | `<shika-drawer>` | Pull open or drag the slide-out navigation spine menu. |
| [39 Spirit Gauge](components/z-capsule/meter/) | `<shika-meter>` | Sweep the analog VU needle or tap surge presets to measure load. |
| [40 Scout Select](components/z-capsule/select/) | `<shika-select>` | Choose a fighter in the cascading cardex select menu. |
| [41 Ink Wipe](components/z-capsule/spoiler/) | `<shika-spoiler>` | Scratch off the foil canvas or tap to reveal promo code VEGITO99. |
| [42 Kai Info](components/z-capsule/popover/) | `<shika-popover>` | Tap INFO ? to pop open an inked comic speech callout. |
| [43 Draft Cards](components/z-capsule/flip/) | `<shika-flip>` | Flip or cycle the comic collector trading cards. |
| [44 FM Broadcast](components/z-capsule/ticker/) | `<shika-ticker>` | Control Shikake FM’s spinning reel-to-reel news marquee. |
| [45 Saiyan Mood](components/z-capsule/mood/) | `<shika-mood>` | Rate the site across four escalating Dragon Ball moods. |
| [46 Power Rank](components/z-capsule/table/) | `<shika-table>` | Sort tournament columns or pick rows on the ledger table. |
| [47 Senzu Sync](components/z-capsule/skeleton/) | `<shika-skeleton>` | Toggle animated skeleton wireframe to hydrated SSB Kaio-Ken card. |
| [48 Z-Combo Keys](components/z-capsule/hotkey/) | `<shika-hotkey>` | Tap mechanical keycaps or press keyboard shortcuts to run combos. |
| [49 Squad Draft](components/z-capsule/transfer/) | `<shika-transfer>` | Shuttle fighters between Bench Pool and Active Squad lists. |
| [50 Scouter Menu](components/z-capsule/context/) | `<shika-context>` | Right-click the arena card or tap Menu to open cursor actions. |
| [51 Chamber Split](components/z-capsule/splitpane/) | `<shika-splitpane>` | Drag the brass center divider to resize responsive panes. |
| [52 Capsule Tree](components/z-capsule/tree/) | `<shika-tree>` | Expand folders and explore files inside Bulma’s schematic tree. |
| [53 Kai Walkthru](components/z-capsule/tour/) | `<shika-tour>` | Step through an interactive dark spotlight onboarding walkthrough. |
| [54 Tenkaichi Poll](components/z-capsule/poll/) | `<shika-poll>` | Cast an MVP vote to animate live poll bars and crown a leader. |
| [55 Scouter Ping](components/z-capsule/mention/) | `<shika-mention>` | Insert and remove inline @fighter autocomplete mention pills. |
| [56 Oracle Prompt](components/z-capsule/prompt/) | `<shika-prompt>` | Compose an AI prompt, pick reasoning speed, and generate an Oracle response. |
| [57 Beam Scrubber](components/z-capsule/timeline/) | `<shika-timeline>` | Scrub the collision timeline or play chapters across the beam clash. |
| [58 Capsule Pay](components/z-capsule/checkout/) | `<shika-checkout>` | Apply promo code DBZ50, pick a wallet, and dispatch your express order. |
| [59 Scouter Alerts](components/z-capsule/inbox/) | `<shika-inbox>` | Read incoming combat notifications or clear all unread alerts to zero. |
| [60 Warp Path](components/z-capsule/crumb/) | `<shika-crumb>` | Navigate ancestors and bloodlines across hierarchical Saiyan breadcrumbs. |
| [61 Power Diff](components/z-capsule/diff/) | `<shika-diff>` | Inspect code diff lines in Unified or Split view and apply the Golden patch. |
| [62 Dragon Quest](components/z-capsule/checklist/) | `<shika-checklist>` | Check off Saiyan training trials or toggle the tri-state master checkbox. |
| [63 Ki Lock](components/z-capsule/pattern/) | `<shika-pattern>` | Connect nodes across the 3x3 Majin seal matrix or press Z-Sigil unlock. |
| [64 Ki Equalizer](components/z-capsule/mixer/) | `<shika-mixer>` | Adjust Bass, Mids and Treble sliders or load EQ presets on Kame House deck. |
| [65 Capsule Pop](components/z-capsule/unbox/) | `<shika-unbox>` | Tap three times to crack open the mystery Hoi-Poi capsule crate. |
| [66 Capsule Forge](components/z-capsule/filecreate/) | `<shika-filecreate>` | Create new typed files as Goku ascends through forms. |
| [67 Hakai Trash](components/z-capsule/filedelete/) | `<shika-filedelete>` | Delete files to Beerus’s Hakai bin or restore them cleanly. |
| [68 Identity Shift](components/z-capsule/filerename/) | `<shika-filerename>` | Inline rename files to trigger Gohan Beast transformation. |
| [69 Multi-Form Copy](components/z-capsule/fileclone/) | `<shika-fileclone>` | Duplicate file cards while Piccolo evolves to Orange Piccolo. |
| [70 Vault Lock](components/z-capsule/fileperm/) | `<shika-fileperm>` | Toggle Public/Private vault access and chmod R/W/X permissions. |
| [71 Capsule Header](components/z-capsule/navbar/) | `<shika-navbar>` | Test responsive site header, mobile drawer, and dark surface mode. |
| [72 Shikake Footer](components/z-capsule/footer/) | `<shika-footer>` | Navigate sitemap links and subscribe to summon Porunga. |
| [73 Saiyan Hero](components/z-capsule/herocta/) | `<shika-herocta>` | Switch website hero layouts and fire the launch CTA. |
| [74 Capsule Mega](components/z-capsule/megamenu/) | `<shika-megamenu>` | Explore multi-column dropdown mega-menus with fighter previews. |
| [75 Command Rail](components/z-capsule/sidebar/) | `<shika-sidebar>` | Collapse the left dashboard rail and switch telemetry views. |
| [76 Capsule Batch](components/z-capsule/uploadmulti/) | `<shika-uploadmulti>` | Queue multi-file uploads and batch-dispatch to SSJ2 Kefla. |
| [77 Zen Edit](components/z-capsule/diffeditor/) | `<shika-diffeditor>` | Edit JSON live with instant validation and format repair. |
| [78 Alert Stack](components/z-capsule/toaststack/) | `<shika-toaststack>` | Push and dismiss stacked toast alerts up to LSSJ Broly overload. |
| [79 Scouter Footer](components/z-capsule/statusbar/) | `<shika-statusbar>` | Toggle git branch, sync pulse, and output log drawer. |
| [80 404 Portal](components/z-capsule/notfound/) | `<shika-notfound>` | Recover a 404 timeline error back to 200 OK with SSB Goku. |
| [81 Kanban Sprint](components/z-capsule/kanban/) | `<shika-kanban>` | Move task cards across TODO, DOING and DONE columns for Vegito Blue. |
| [82 Telemetry Pulse](components/z-capsule/sparkline/) | `<shika-sparkline>` | Inspect interactive SVG sparkline nodes up to Ultra Ego Vegeta. |
| [83 Scouter QR](components/z-capsule/qrcode/) | `<shika-qrcode>` | Generate live 13x13 vector QR passes across Cyber, Gold and Crimson foils. |
| [84 Filter Facets](components/z-capsule/facet/) | `<shika-facet>` | Filter storefront items by category, free shipping and price ceiling. |
| [85 Capsule Card](components/z-capsule/cardvault/) | `<shika-cardvault>` | Customize VIP tiers and flip the 3D billing card to reveal CVV. |
| [86 API Runner](components/z-capsule/apitester/) | `<shika-apitester>` | Fire live HTTP requests across endpoints with animated JSON payloads. |
| [87 Bento Toggle](components/z-capsule/layoutgrid/) | `<shika-layoutgrid>` | Switch Grid, Bento and List layouts plus Compact/Cozy card spacing. |
| [88 Zen Calendar](components/z-capsule/heatmap/) | `<shika-heatmap>` | Tap 7x4 training heatmap tiles or log sessions up to SSJ4 Goku. |
| [89 Stopwatch Lap](components/z-capsule/stopwatch/) | `<shika-stopwatch>` | Measure millisecond splits on a live chronometer with Hit & SSB Goku. |
| [90 Locale Matrix](components/z-capsule/i18n/) | `<shika-i18n>` | Switch website headline copy and currency live across US, JP, ES and IN. |
| [91 Command Shell](components/z-capsule/terminal/) | `<shika-terminal>` | Execute CLI commands inside the CRT terminal up to Black Frieza deploy. |
| [92 Audio Waveform](components/z-capsule/voicewave/) | `<shika-voicewave>` | Scrub 22 soundwave bars, toggle playback and switch 1x-2x deck speeds. |
| [93 Avatar Stack](components/z-capsule/presence/) | `<shika-presence>` | Toggle live collaborator statuses and invite Vegito Blue to the squad. |
| [94 Markdown Split](components/z-capsule/markdown/) | `<shika-markdown>` | Edit Markdown source live alongside its styled HTML preview pane. |
| [95 Cookie Vault](components/z-capsule/privacy/) | `<shika-privacy>` | Configure GDPR privacy toggles and lock Android 17's 100% shield. |
| [96 Tier Slider](components/z-capsule/usagebar/) | `<shika-usagebar>` | Calculate SaaS seat pricing and NVMe quota up to Black Frieza tier. |
| [97 Changelog Feed](components/z-capsule/changelog/) | `<shika-changelog>` | Filter release notes, inspect expanded patch cards and star releases. |
| [98 Zen Palette](components/z-capsule/themestudio/) | `<shika-themestudio>` | Customize live CSS tokens, corner radii and border weights in real time. |
| [99 Synth Pad](components/z-capsule/drumpad/) | `<shika-drumpad>` | Play 8 Web Audio MPC pads synced with Gotenks, Broly, Kefla and Jiren. |
| [100 ZenKai Pass](components/z-capsule/zenkai/) | `<shika-zenkai>` | Morph 5-axis SVG fighter radar stats and crown the #100 Champion pass. |

## The look

Heavy black ink, off-white paper, red folds and gold stars featuring Dragon Ball characters (*Goku, Vegeta, Gohan, Piccolo, Future Trunks, Lord Beerus, Android 18, Krillin, Bulma Briefs, Majin Buu, Shenron, Frieza, Master Roshi, Whis, Kid Goten, Kid Trunks, Gotenks, Perfect Cell, Broly, Hit, Goku Black Rosé, Kid Goku, North Kai, Dende, Porunga, Mr. Satan, Gogeta Blue, Gohan Beast, Orange Piccolo, Ultra Ego Vegeta, Android 17, SSJ3 Goku, Super Vegito, Full Power Jiren, SSB Kaio-Ken Goku, SSJ2 Kefla, SSJ4 Goku, SSJ4 Vegeta, SSJ4 Gogeta, Kid Goku Mini Daima, Zeno Omni-King, UI Sign Goku, Vegito Blue, and Black Frieza*). Each transformed expression is aligned to its base portrait. The [making of](docs/making-of/) shows how the prints line up, how the strips weave around the cast and where the scratch sounds come from.

## Try them

Open the [live gallery](https://shikaui.vercel.app/). To run it locally, use the repository root and visit [localhost:8000](http://localhost:8000/).

```sh
node src/tools/dev.mjs
```

Every demo also works on its own. Try [Paper Jam](http://localhost:8000/z-capsule/undo/) or [just the control](http://localhost:8000/z-capsule/undo/?embed=1).

## Use one

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/undo.json
```

For Z-Sakuga VFX controls, prefix with `z-sakuga-` (for example `https://shikaui.vercel.app/r/z-sakuga-button.json`). You can also install all 200 standalone files from npm with `npm i @rajdevxd/shikaui`.

Replace `undo` with any directory name in the table. Or copy [undo.js](components/z-capsule/undo/undo.js) to `public/shikaui/`. Your page needs the script and the element.

```html
<script src="/shikaui/undo.js"></script>
<shika-undo></shika-undo>
<script>
  document.querySelector('shika-undo').addEventListener('change', event => {
    console.log(event.detail.value ? 'Shredded' : 'Restored')
  })
</script>
```

Read the current state from `.value`. Each control uses Shadow DOM. Scripts share `window.ShikaUI` for font registration and events. The [registry](registry.json) and [text guide](llms.txt) list the files and APIs.

## Make your own

Start with the [ShikaUI skill](docs/skills/shikaui/SKILL.md) and its [working button](docs/skills/shikaui/starter.html). The starter shows the focus target, state, animation and change event together.

## Project structure

```text
shikaui/
├── api/          Vercel serverless endpoints (registry, sponsor checkout/claim/webhook)
├── components/   z-capsule/ (100 UI controls) + z-sakuga/ (100 Canvas VFX controls)
├── config/       Sponsor configuration & generated seat ledger
├── docs/         Screenshots, making-of/ notes & agent skills/
├── site/         Static assets & pages (assets/, fonts/, gallery/, sounds/, sponsor/)
└── src/          Engine sources (engine/), server helpers (lib/), tests/ & tools/
```

## Working on this repo

Edit the source in `src/`, the shared helper in `core.js` and the control descriptions in `src/tools/spec.mjs`. Run these commands with a recent Node.js version.

```sh
node src/tools/build.mjs
node src/tools/docs.mjs
node src/tools/build.mjs --check
node src/tools/docs.mjs --check
```

With the local server running, install the browser driver for tests and run the suite. Set `CHROME` to your Chromium executable if it lives outside `/usr/bin/chromium`.

```sh
npm install --no-save --package-lock=false playwright-core
node src/tools/test.mjs http://localhost:8000/gallery/
```

To build the original two-sided player, run `node build.mjs`, then `node src/tools/check.mjs`. Open [the player](http://localhost:8000/dist/) on the same server. The standalone scripts and the player use the same source drawings. Ordinary builds verify and reuse the synthesized mixes embedded in the components. To resynthesize from scratch, install NumPy, SciPy and SoundFile for Python 3 and run `node src/tools/build.mjs --remix`, then rebuild the docs and player. The synthesized beat and effects in `sounds/` can be rebuilt with `python3 src/tools/synthesize.py`.

## Limits

- These are interactive examples. The people, tracks and link are fixtures. The editable password demo starts empty. Supply your own persistence and form integration. Type a made-up password only. The visibility toggle emits a boolean.
- Microphone access, clipboard writes and the audio worklet work best on HTTPS or localhost. The voice control asks permission and stops at one minute. Recordings and photos stay on the device.
- Each script embeds its own assets. The largest is roughly 4.9 MiB. Load only the controls you need. A strict content security policy must allow the embedded media and the deck's blob worklet.
- The automated suite uses Chromium with simulated touch and microphone input. Physical phones, other engines and screen readers need separate testing.

## License

Made by codewithevilxd. The code, artwork and synthesized audio are [MIT licensed](LICENSE). [Anton](fonts/anton-OFL.txt) and [Archivo Black](fonts/archivoblack-OFL.txt) retain their SIL Open Font Licenses.
