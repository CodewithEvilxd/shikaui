# Zen Calendar

Tap 7x4 training heatmap tiles or log sessions to escalate Saiyan streaks. Click any calendar cell to cycle intensity 0 to 3, or tap Log Today to surge all active tiles.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/heatmap/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/heatmap.json
```

Or copy [heatmap.js](heatmap.js) (1111 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/heatmap.js"></script>
<shika-heatmap></shika-heatmap>
<script>
  document.querySelector('shika-heatmap').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"total":43,"sel":13,"lvl":3}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Kid Goku on Nimbus ascends through SSJ3 and SSJ4 Goku as cumulative points cross milestones.

## Limits

Emits { total, sel, lvl } tracking streak score and selected day tile.
