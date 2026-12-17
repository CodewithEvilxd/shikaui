# Ink Wipe

Scratch off the foil canvas or tap to reveal promo code VEGITO99. Drag across the zebra foil canvas to rub off real ink strokes, tap to unveil, or copy the revealed code.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/spoiler/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/spoiler.json
```

Or copy [spoiler.js](spoiler.js) (1162 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/spoiler.js"></script>
<shika-spoiler></shika-spoiler>
<script>
  document.querySelector('shika-spoiler').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `false`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Future Trunks powers into Super Saiyan Trunks mid-scratch before fusing into Super Saiyan Vegito on full reveal.

## Limits

Optional code attribute customizes revealed text. Emits boolean revealed state and copies cleanly.
