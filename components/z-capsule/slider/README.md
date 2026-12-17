# Power Level

Slide the scouter reticle across Frieza’s power meter. Drag across the meter track or use arrow keys, Home and End.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/slider/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/slider.json
```

Or copy [slider.js](slider.js) (641 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/slider.js"></script>
<shika-slider></shika-slider>
<script>
  document.querySelector('shika-slider').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `4500`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Final Form Frieza shifts into Golden Frieza with an Over 9000 scouter burst at peak power.

## Limits

Supports min, max, step and value attributes (default 0 to 10000). Value is numeric.
