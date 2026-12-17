# Audio Waveform

Scrub 22 interactive soundwave bars, toggle playback and cycle 1x-2x speeds. Tap any waveform column to scrub the playhead, toggle Play, or cycle 1x/1.5x/2x speeds.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/voicewave/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/voicewave.json
```

Or copy [voicewave.js](voicewave.js) (1113 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/voicewave.js"></script>
<shika-voicewave></shika-voicewave>
<script>
  document.querySelector('shika-voicewave').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"playing":false,"pct":32,"spd":1}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Max Power Roshi accelerates to SSJ3 Goku and SSJ4 Gogeta as deck speed climbs to 2x.

## Limits

Emits { playing, pct, spd } for audio/podcast scrubbing widgets.
