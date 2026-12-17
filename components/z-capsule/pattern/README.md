# Ki Lock

Connect nodes across the 3x3 Majin seal matrix or press Z-Sigil unlock. Tap matrix nodes 1 to 9 in order to draw glowing Ki circuitry or tap Z-Sigil / Clear.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/pattern/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/pattern.json
```

Or copy [pattern.js](pattern.js) (662 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/pattern.js"></script>
<shika-pattern></shika-pattern>
<script>
  document.querySelector('shika-pattern').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `[0,1,2,4,6]`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Majin Buu evolves from Innocent Fat Buu (0-2 nodes) through Evil Super Buu into Unchained Kid Buu at 5+ nodes.

## Limits

Emits array of active connected matrix node indices.
