# Ki Equalizer

Adjust Bass, Mids and Treble sliders or load EQ presets on Kame House deck. Drag any frequency slider or press Chill, Rock or Overdrive presets to push total dB higher.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/mixer/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/mixer.json
```

Or copy [mixer.js](mixer.js) (968 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/mixer.js"></script>
<shika-mixer></shika-mixer>
<script>
  document.querySelector('shika-mixer').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"bass":45,"mid":50,"treble":40}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Live 12-band analyzer spikes transform chill Master Roshi into Max Power Roshi and Full Power Jiren above 230 dB.

## Limits

Emits { bass, mid, treble } across 0 to 100 per band.
