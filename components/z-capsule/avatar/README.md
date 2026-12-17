# Close Up

Swipe through the fighters or crop your own photo. Tap either side or use Left and Right. Press Set to save the crop.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/avatar/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/avatar.json
```

Or copy [avatar.js](avatar.js) (1138 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/avatar.js"></script>
<shika-avatar></shika-avatar>
<script>
  document.querySelector('shika-avatar').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `2`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Each preview slides into the center and powers up. Set prints the circular crop.

## Limits

Zero-based carousel index, or null for a local photo. Exports a 512 × 512 PNG.
