# Fusion Rift

Slide the vertical curtain between Super Saiyan Vegito and Gogeta Blue. Drag horizontally across the split magazine panel or press Left and Right arrows.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/compare/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/compare.json
```

Or copy [compare.js](compare.js) (860 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/compare.js"></script>
<shika-compare></shika-compare>
<script>
  document.querySelector('shika-compare').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `50`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The vertical seam wipes live between potara Super Vegito and metamoran Gogeta Blue.

## Limits

Emits percentage integer 5 to 95. Great for before/after visuals.
