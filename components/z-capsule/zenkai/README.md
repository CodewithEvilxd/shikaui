# ZenKai Pass

Inspect 5-axis SVG fighter radar stats and crown the #100 Legendary Champion pass. Pick between SSJ4 Gogeta, Vegito Blue, Black Frieza or Zeno, slide power %, and press Ascend #100.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/zenkai/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/zenkai.json
```

Or copy [zenkai.js](zenkai.js) (919 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/zenkai.js"></script>
<shika-zenkai></shika-zenkai>
<script>
  document.querySelector('shika-zenkai').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"fighter":"SSJ4 GOGETA","lvl":100,"crowned":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Five-axis SVG stat polygon morphs live beside a rotating collector crest and confetti ribbons.

## Limits

Emits { fighter, lvl, crowned } for ShikaUI’s 100th showcase widget.
