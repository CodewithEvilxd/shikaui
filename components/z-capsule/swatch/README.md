# Aura Palette

Choose an aura swatch to change the UI accent color. Click a color swatch or use arrow keys across the four Saiyan forms.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/swatch/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/swatch.json
```

Or copy [swatch.js](swatch.js) (728 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/swatch.js"></script>
<shika-swatch></shika-swatch>
<script>
  document.querySelector('shika-swatch').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"name":"gold","hex":"#ffe030"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The card switches across SSJ Gold, Kaio-Ken Crimson, Broly Emerald and Ultra Instinct Silver.

## Limits

Read event.detail.value.hex and apply it to your accent CSS variable.
