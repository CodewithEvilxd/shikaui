# ShikaUI

One hundred web controls from Shikake FM, a Dragon Ball pirate radio station. Scratch a record to change the mix. Pull a cord to put Lord Beerus to sleep. Summon Shenron by holding all seven Dragon Balls. Create, rename, clone, delete or chmod files, toggle responsive site headers, mega-menus, sidebars, Kanban boards, SVG sparklines, live QR passes, 3D flip cards, REST API testers, heatmaps, stopwatches, terminals, MPC beat pads and the #100 ZenKai Collector Pass — powered by crisp Trazo SVG vector icons.

Each control is one plain JavaScript file. Its artwork, fonts, audio and license notices travel with it. Load the script and use its custom element in HTML.

![ShikaUI, all one hundred controls](gallery/title.jpg)

## Collections

ShikaUI opens on the **Collections Portal Homepage** (`index.html`), so multiple themed packs live cleanly side by side without mixing styles.

- **Vol. 01 — [Z-Capsule](z-capsule/)**: All **100** Dragon Ball paper-cut web controls (`#01`–`#100`) with custom Shadow DOM styles, Trazo SVG vectors, and synthesized Web Audio SFX.
- **Radio Tape Deck — [Shikake FM Player](dist/)**: Single-stage Side A (`01–06`) + Side B (`07–100`) interactive showcase player.
- **Adding Future Volumes**: Register new collection folders in [tools/collections.mjs](tools/collections.mjs) and run `node tools/docs.mjs` to add new folder boxes to the homepage automatically.

## All 100 controls (Z-Capsule Vol. 01)

| Control | Element | Gesture |
| --- | --- | --- |
| [01 Cast Call](assignee/) | `<shika-assignee>` | Click a name or drag to choose a fighter. |
| [02 No Peeking](password/) | `<shika-password>` | Type a sample password and slide the star to reveal it. |
| [03 Save for Later](save/) | `<shika-save>` | Pull the bookmark to save the record sleeve. |
| [04 Night Circuit](scratch/) | `<shika-scratch>` | Play the beat and scratch the vinyl in either direction. |
| [05 Sound Check](mute/) | `<shika-mute>` | Slide the switch to ring the bell. |
| [06 Paper Jam](undo/) | `<shika-undo>` | Shred Take 07 and wind the five pieces back together. |
| [07 Carbon Copy](copy/) | `<shika-copy>` | Pull a duplicate ticket to copy the link. |
| [08 Hot Mic](voice/) | `<shika-voice>` | Hold the microphone to record a voice message. |
| [09 Cut in Line](queue/) | `<shika-queue>` | Lift a track to reorder the queue. |
| [10 Close Up](avatar/) | `<shika-avatar>` | Swipe through the fighters or crop your own photo. |
| [11 Star Power](rating/) | `<shika-rating>` | Slide across the row to rate the mix. |
| [12 Night Shift](theme/) | `<shika-theme>` | Pull the light cord to put Beerus to sleep. |
| [13 Radar Scan](search/) | `<shika-search>` | Type to scan the Dragon Radar or filter by scope. |
| [14 Senzu Pack](stepper/) | `<shika-stepper>` | Tap minus or plus, or drag across the count to adjust. |
| [15 Capsule Drop](upload/) | `<shika-upload>` | Drop any file onto the capsule or click to browse. |
| [16 Form Shift](tabs/) | `<shika-tabs>` | Slide the marker or tap to switch Majin Buu forms. |
| [17 Grant Wish](confirm/) | `<shika-confirm>` | Hold to light all seven Dragon Balls and summon Shenron. |
| [18 Power Level](slider/) | `<shika-slider>` | Slide the scouter reticle across Frieza’s power meter. |
| [19 Sword Slice](accordion/) | `<shika-accordion>` | Tap the FAQ strip for Future Trunks to slice it open. |
| [20 Kame Blast](toast/) | `<shika-toast>` | Launch a Kamehameha alert toast with an auto-dismiss timer. |
| [21 Vault Code](otp/) | `<shika-otp>` | Type a four-digit PIN into Whis’s Angelic Vault tiles. |
| [22 Instant Hop](steps/) | `<shika-steps>` | Click a checkpoint or press Warp Next to teleport Goku. |
| [23 Fusion Sync](tags/) | `<shika-tags>` | Toggle two or more skill chips to spark a fusion. |
| [24 Cell Clock](timer/) | `<shika-timer>` | Pick a duration and start Perfect Cell’s tournament countdown. |
| [25 Aura Palette](swatch/) | `<shika-swatch>` | Choose an aura swatch to change the UI accent color. |
| [26 Capsule Plan](pricing/) | `<shika-pricing>` | Switch Monthly or Yearly billing on the Capsule Corp plan card. |
| [27 Page Warp](pager/) | `<shika-pager>` | Tap a Time-Skip crystal or Prev/Next to paginate. |
| [28 Dual Bound](range/) | `<shika-range>` | Drag both energy handles independently to set a min/max range. |
| [29 Pod Hatch](modal/) | `<shika-modal>` | Open the Saiyan Space Pod cockpit dialog to confirm or dismiss. |
| [30 Kai Shortcut](command/) | `<shika-command>` | Filter and run commands from North Kai’s telepathy palette. |
| [31 Nimbus Glide](carousel/) | `<shika-carousel>` | Swipe through cards while Kid Goku banks along Flying Nimbus. |
| [32 Ki Charge](progress/) | `<shika-progress>` | Step through build stages along Goku Black Rosé’s scythe gauge. |
| [33 Dende Pulse](share/) | `<shika-share>` | Open Namekian sharing petals and pick a share channel. |
| [34 Time Machine](date/) | `<shika-date>` | Select a weekday and time slot to book the Time Machine. |
| [35 Champion Belt](banner/) | `<shika-banner>` | Accept, decline, or claim promo code SATAN25 on the consent bar. |
| [36 Gravity Dial](knob/) | `<shika-knob>` | Twist the rotary Capsule dial up to 500G. |
| [37 Fusion Rift](compare/) | `<shika-compare>` | Slide the vertical curtain between Super Saiyan Vegito and Gogeta Blue. |
| [38 Kame Vault](drawer/) | `<shika-drawer>` | Pull open or drag the slide-out navigation spine menu. |
| [39 Spirit Gauge](meter/) | `<shika-meter>` | Sweep the analog VU needle or tap surge presets to measure load. |
| [40 Scout Select](select/) | `<shika-select>` | Choose a fighter in the cascading cardex select menu. |
| [41 Ink Wipe](spoiler/) | `<shika-spoiler>` | Scratch off the foil canvas or tap to reveal promo code VEGITO99. |
| [42 Kai Info](popover/) | `<shika-popover>` | Tap INFO ? to pop open an inked comic speech callout. |
| [43 Draft Cards](flip/) | `<shika-flip>` | Flip or cycle the comic collector trading cards. |
| [44 FM Broadcast](ticker/) | `<shika-ticker>` | Control Shikake FM’s spinning reel-to-reel news marquee. |
| [45 Saiyan Mood](mood/) | `<shika-mood>` | Rate the site across four escalating Dragon Ball moods. |
| [46 Power Rank](table/) | `<shika-table>` | Sort tournament columns or pick rows on the ledger table. |
| [47 Senzu Sync](skeleton/) | `<shika-skeleton>` | Toggle animated skeleton wireframe to hydrated SSB Kaio-Ken card. |
| [48 Z-Combo Keys](hotkey/) | `<shika-hotkey>` | Tap mechanical keycaps or press keyboard shortcuts to run combos. |
| [49 Squad Draft](transfer/) | `<shika-transfer>` | Shuttle fighters between Bench Pool and Active Squad lists. |
| [50 Scouter Menu](context/) | `<shika-context>` | Right-click the arena card or tap Menu to open cursor actions. |
| [51 Chamber Split](splitpane/) | `<shika-splitpane>` | Drag the brass center divider to resize responsive panes. |
| [52 Capsule Tree](tree/) | `<shika-tree>` | Expand folders and explore files inside Bulma’s schematic tree. |
| [53 Kai Walkthru](tour/) | `<shika-tour>` | Step through an interactive dark spotlight onboarding walkthrough. |
| [54 Tenkaichi Poll](poll/) | `<shika-poll>` | Cast an MVP vote to animate live poll bars and crown a leader. |
| [55 Scouter Ping](mention/) | `<shika-mention>` | Insert and remove inline @fighter autocomplete mention pills. |
| [56 Oracle Prompt](prompt/) | `<shika-prompt>` | Compose an AI prompt, pick reasoning speed, and generate an Oracle response. |
| [57 Beam Scrubber](timeline/) | `<shika-timeline>` | Scrub the collision timeline or play chapters across the beam clash. |
| [58 Capsule Pay](checkout/) | `<shika-checkout>` | Apply promo code DBZ50, pick a wallet, and dispatch your express order. |
| [59 Scouter Alerts](inbox/) | `<shika-inbox>` | Read incoming combat notifications or clear all unread alerts to zero. |
| [60 Warp Path](crumb/) | `<shika-crumb>` | Navigate ancestors and bloodlines across hierarchical Saiyan breadcrumbs. |
| [61 Power Diff](diff/) | `<shika-diff>` | Inspect code diff lines in Unified or Split view and apply the Golden patch. |
| [62 Dragon Quest](checklist/) | `<shika-checklist>` | Check off Saiyan training trials or toggle the tri-state master checkbox. |
| [63 Ki Lock](pattern/) | `<shika-pattern>` | Connect nodes across the 3x3 Majin seal matrix or press Z-Sigil unlock. |
| [64 Ki Equalizer](mixer/) | `<shika-mixer>` | Adjust Bass, Mids and Treble sliders or load EQ presets on Kame House deck. |
| [65 Capsule Pop](unbox/) | `<shika-unbox>` | Tap three times to crack open the mystery Hoi-Poi capsule crate. |
| [66 Capsule Forge](filecreate/) | `<shika-filecreate>` | Create new typed files as Goku ascends through forms. |
| [67 Hakai Trash](filedelete/) | `<shika-filedelete>` | Delete files to Beerus’s Hakai bin or restore them cleanly. |
| [68 Identity Shift](filerename/) | `<shika-filerename>` | Inline rename files to trigger Gohan Beast transformation. |
| [69 Multi-Form Copy](fileclone/) | `<shika-fileclone>` | Duplicate file cards while Piccolo evolves to Orange Piccolo. |
| [70 Vault Lock](fileperm/) | `<shika-fileperm>` | Toggle Public/Private vault access and chmod R/W/X permissions. |
| [71 Capsule Header](navbar/) | `<shika-navbar>` | Test responsive site header, mobile drawer, and dark surface mode. |
| [72 Shikake Footer](footer/) | `<shika-footer>` | Navigate sitemap links and subscribe to summon Porunga. |
| [73 Saiyan Hero](herocta/) | `<shika-herocta>` | Switch website hero layouts and fire the launch CTA. |
| [74 Capsule Mega](megamenu/) | `<shika-megamenu>` | Explore multi-column dropdown mega-menus with fighter previews. |
| [75 Command Rail](sidebar/) | `<shika-sidebar>` | Collapse the left dashboard rail and switch telemetry views. |
| [76 Capsule Batch](uploadmulti/) | `<shika-uploadmulti>` | Queue multi-file uploads and batch-dispatch to SSJ2 Kefla. |
| [77 Zen Edit](diffeditor/) | `<shika-diffeditor>` | Edit JSON live with instant validation and format repair. |
| [78 Alert Stack](toaststack/) | `<shika-toaststack>` | Push and dismiss stacked toast alerts up to LSSJ Broly overload. |
| [79 Scouter Footer](statusbar/) | `<shika-statusbar>` | Toggle git branch, sync pulse, and output log drawer. |
| [80 404 Portal](notfound/) | `<shika-notfound>` | Recover a 404 timeline error back to 200 OK with SSB Goku. |
| [81 Kanban Sprint](kanban/) | `<shika-kanban>` | Move task cards across TODO, DOING and DONE columns for Vegito Blue. |
| [82 Telemetry Pulse](sparkline/) | `<shika-sparkline>` | Inspect interactive SVG sparkline nodes up to Ultra Ego Vegeta. |
| [83 Scouter QR](qrcode/) | `<shika-qrcode>` | Generate live 13x13 vector QR passes across Cyber, Gold and Crimson foils. |
| [84 Filter Facets](facet/) | `<shika-facet>` | Filter storefront items by category, free shipping and price ceiling. |
| [85 Capsule Card](cardvault/) | `<shika-cardvault>` | Customize VIP tiers and flip the 3D billing card to reveal CVV. |
| [86 API Runner](apitester/) | `<shika-apitester>` | Fire live HTTP requests across endpoints with animated JSON payloads. |
| [87 Bento Toggle](layoutgrid/) | `<shika-layoutgrid>` | Switch Grid, Bento and List layouts plus Compact/Cozy card spacing. |
| [88 Zen Calendar](heatmap/) | `<shika-heatmap>` | Tap 7x4 training heatmap tiles or log sessions up to SSJ4 Goku. |
| [89 Stopwatch Lap](stopwatch/) | `<shika-stopwatch>` | Measure millisecond splits on a live chronometer with Hit & SSB Goku. |
| [90 Locale Matrix](i18n/) | `<shika-i18n>` | Switch website headline copy and currency live across US, JP, ES and IN. |
| [91 Command Shell](terminal/) | `<shika-terminal>` | Execute CLI commands inside the CRT terminal up to Black Frieza deploy. |
| [92 Audio Waveform](voicewave/) | `<shika-voicewave>` | Scrub 22 soundwave bars, toggle playback and switch 1x-2x deck speeds. |
| [93 Avatar Stack](presence/) | `<shika-presence>` | Toggle live collaborator statuses and invite Vegito Blue to the squad. |
| [94 Markdown Split](markdown/) | `<shika-markdown>` | Edit Markdown source live alongside its styled HTML preview pane. |
| [95 Cookie Vault](privacy/) | `<shika-privacy>` | Configure GDPR privacy toggles and lock Android 17's 100% shield. |
| [96 Tier Slider](usagebar/) | `<shika-usagebar>` | Calculate SaaS seat pricing and NVMe quota up to Black Frieza tier. |
| [97 Changelog Feed](changelog/) | `<shika-changelog>` | Filter release notes, inspect expanded patch cards and star releases. |
| [98 Zen Palette](themestudio/) | `<shika-themestudio>` | Customize live CSS tokens, corner radii and border weights in real time. |
| [99 Synth Pad](drumpad/) | `<shika-drumpad>` | Play 8 Web Audio MPC pads synced with Gotenks, Broly, Kefla and Jiren. |
| [100 ZenKai Pass](zenkai/) | `<shika-zenkai>` | Morph 5-axis SVG fighter radar stats and crown the #100 Champion pass. |

## The look

Heavy black ink, off-white paper, red folds and gold stars featuring Dragon Ball characters (*Goku, Vegeta, Gohan, Piccolo, Future Trunks, Lord Beerus, Android 18, Krillin, Bulma Briefs, Majin Buu, Shenron, Frieza, Master Roshi, Whis, Kid Goten, Kid Trunks, Gotenks, Perfect Cell, Broly, Hit, Goku Black Rosé, Kid Goku, North Kai, Dende, Porunga, Mr. Satan, Gogeta Blue, Gohan Beast, Orange Piccolo, Ultra Ego Vegeta, Android 17, SSJ3 Goku, Super Vegito, Full Power Jiren, SSB Kaio-Ken Goku, SSJ2 Kefla, SSJ4 Goku, SSJ4 Vegeta, SSJ4 Gogeta, Kid Goku Mini Daima, Zeno Omni-King, UI Sign Goku, Vegito Blue, and Black Frieza*). Each transformed expression is aligned to its base portrait. The [making of](making-of/) shows how the prints line up, how the strips weave around the cast and where the scratch sounds come from.

## Try them

Open the [live gallery](https://shikaui.vercel.app/). To run it locally, use the repository root and visit [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000
```

Every demo also works on its own. Try [Paper Jam](http://localhost:8000/undo/) or [just the control](http://localhost:8000/undo/?embed=1).

## Use one

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/undo.json
```

For Z-Sakuga VFX controls, prefix with `z-sakuga-` (for example `https://shikaui.vercel.app/r/z-sakuga-button.json`). You can also install all 200 standalone files from npm with `npm i @rajdevxd/shikaui`.

Replace `undo` with any directory name in the table. Or copy [undo.js](undo/undo.js) to `public/shikaui/`. Your page needs the script and the element.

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

Start with the [ShikaUI skill](skills/shikaui/SKILL.md) and its [working button](skills/shikaui/starter.html). The starter shows the focus target, state, animation and change event together.

## Working on this repo

Edit the source in `src/`, the shared helper in `core.js` and the control descriptions in `tools/spec.mjs`. Run these commands with a recent Node.js version.

```sh
node tools/build.mjs
node tools/docs.mjs
node tools/build.mjs --check
node tools/docs.mjs --check
```

With the local server running, install the browser driver for tests and run the suite. Set `CHROME` to your Chromium executable if it lives outside `/usr/bin/chromium`.

```sh
npm install --no-save --package-lock=false playwright-core
node tools/test.mjs http://localhost:8000/gallery/
```

To build the original two-sided player, run `node build.mjs`, then `node tools/check.mjs`. Open [the player](http://localhost:8000/dist/) on the same server. The standalone scripts and the player use the same source drawings. Ordinary builds verify and reuse the synthesized mixes embedded in the components. To resynthesize from scratch, install NumPy, SciPy and SoundFile for Python 3 and run `node tools/build.mjs --remix`, then rebuild the docs and player. The synthesized beat and effects in `sounds/` can be rebuilt with `python3 tools/synthesize.py`.

## Limits

- These are interactive examples. The people, tracks and link are fixtures. The editable password demo starts empty. Supply your own persistence and form integration. Type a made-up password only. The visibility toggle emits a boolean.
- Microphone access, clipboard writes and the audio worklet work best on HTTPS or localhost. The voice control asks permission and stops at one minute. Recordings and photos stay on the device.
- Each script embeds its own assets. The largest is roughly 4.9 MiB. Load only the controls you need. A strict content security policy must allow the embedded media and the deck's blob worklet.
- The automated suite uses Chromium with simulated touch and microphone input. Physical phones, other engines and screen readers need separate testing.

## License

Made by codewithevilxd. The code, artwork and synthesized audio are [MIT licensed](LICENSE). [Anton](fonts/anton-OFL.txt) and [Archivo Black](fonts/archivoblack-OFL.txt) retain their SIL Open Font Licenses.
