# Spirit Gauge

Sweep the analog VU needle or tap surge presets to measure load. Drag along the semicircle angle, tap 20%/65%/100% presets, or use arrow keys.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/meter/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/meter.json
```

Or copy [meter.js](meter.js) (1187 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/meter.js"></script>
<shika-meter></shika-meter>
<script>
  document.querySelector('shika-meter').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `40`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Base Goku ascends through Kaio-Ken crimson, Super Saiyan gold, and crackling SSJ3 Overdrive as a live Spirit orb and peak-hold pin climb.

## Limits

Emits integer 0 to 100. Fits CPU, quota, or audio level meters.
