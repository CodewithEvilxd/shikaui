# Bento Toggle

Switch Grid, Bento and List dashboard layouts plus Compact/Cozy card density. Select Grid, Bento or List layout modes and toggle Compact spacing density.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/layoutgrid/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/layoutgrid.json
```

Or copy [layoutgrid.js](layoutgrid.js) (1090 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/layoutgrid.js"></script>
<shika-layoutgrid></shika-layoutgrid>
<script>
  document.querySelector('shika-layoutgrid').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"view":"bento","compact":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Dende morphs into Orange Piccolo and SSJ4 Gogeta as tile layouts reflow dynamically.

## Limits

Emits { view, compact } for responsive container layout switches.
