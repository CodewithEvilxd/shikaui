# Paper Jam

Shred Take 07 and wind the five pieces back together. Press Shred. Turn the crank counterclockwise, press Left on the crank or tap Undo.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/undo/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/undo.json
```

Or copy [undo.js](undo.js) (981 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/undo.js"></script>
<shika-undo></shika-undo>
<script>
  document.querySelector('shika-undo').addEventListener('change', event => {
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

The rollers feed the paper through five slits. Turn the crank to line the strips up again.

## Limits

True means shredded. The ticket is a sample track and no files are deleted.
