# Sword Slice

Tap the FAQ strip for Future Trunks to slice it open. Click the header banner or press Space or Enter to toggle.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/accordion/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/accordion.json
```

Or copy [accordion.js](accordion.js) (1072 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/accordion.js"></script>
<shika-accordion></shika-accordion>
<script>
  document.querySelector('shika-accordion').addEventListener('change', event => {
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

Future Trunks transforms into Super Saiyan Trunks and slices his blade across the seal to unfold the answer drawer.

## Limits

Supports title, body and open attributes. Value is the expanded boolean.
