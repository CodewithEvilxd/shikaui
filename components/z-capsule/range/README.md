# Dual Bound

Drag both energy handles independently to set a min/max range. Drag the blue Vegeta handle or red Goku handle, or adjust either with arrow keys.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/range/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/range.json
```

Or copy [range.js](range.js) (636 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/range.js"></script>
<shika-range></shika-range>
<script>
  document.querySelector('shika-range').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"min":20,"max":75}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Vegeta Blue and Goku Blue clash with growing energy aura flames as the beam compresses.

## Limits

Supports min and max host attributes (default 0 to 100). Emits { min, max }.
