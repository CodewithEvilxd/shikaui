# Cell Clock

Pick a duration and start Perfect Cell’s tournament countdown. Choose 10S, 30S or 60S presets and press Start, Pause or Reset.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/timer/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/timer.json
```

Or copy [timer.js](timer.js) (646 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/timer.js"></script>
<shika-timer></shika-timer>
<script>
  document.querySelector('shika-timer').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"running":false,"remaining":30,"duration":30}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Perfect Cell’s ring gauge shifts toward crimson near zero and rings the gong on completion.

## Limits

Supports optional duration attribute in seconds (5 to 3600). Emits { running, remaining, duration }.
