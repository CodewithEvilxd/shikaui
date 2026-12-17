# Stopwatch Lap

Time millisecond splits on an analog bezel chronometer and record split laps. Press Start/Pause to drive the sweep hand, tap Lap to log splits, or Reset to zero.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/stopwatch/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/stopwatch.json
```

Or copy [stopwatch.js](stopwatch.js) (934 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/stopwatch.js"></script>
<shika-stopwatch></shika-stopwatch>
<script>
  document.querySelector('shika-stopwatch').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"running":false,"elapsed":0,"laps":[]}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Hit Time-Skip shatters into SSB Kaio-Ken x20 Goku as split laps lock onto the ledger.

## Limits

Emits { running, elapsed, laps } with millisecond precision splits.
