# Telemetry Pulse

Inspect live SVG sparkline data nodes across RPS, Latency and Revenue metrics. Switch metric tabs, choose timeframe presets, and hover or tap any chart node.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/sparkline/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/sparkline.json
```

Or copy [sparkline.js](sparkline.js) (1061 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/sparkline.js"></script>
<shika-sparkline></shika-sparkline>
<script>
  document.querySelector('shika-sparkline').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"metric":"rps","range":"7D","pt":5}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Scouter Vegeta evolves into SSJ4 Vegeta and Ultra Ego Vegeta at peak telemetry locks.

## Limits

Emits { metric, range, pt, val } on metric switches or node inspection.
