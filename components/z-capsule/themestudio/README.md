# Zen Palette

Switch live design tokens, border thickness and corner radii on an embedded preview card. Select Comic, Dark, Cyber or Rose presets and tune pixel corner radii and borders live.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/themestudio/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/themestudio.json
```

Or copy [themestudio.js](themestudio.js) (912 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/themestudio.js"></script>
<shika-themestudio></shika-themestudio>
<script>
  document.querySelector('shika-themestudio').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"preset":"comic","rad":8,"bw":4}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Daima Goku alternates with Goku Black Rosé and SSJ4 Gogeta matching live palette tokens.

## Limits

Emits { preset, rad, bw } representing live CSS token configuration.
