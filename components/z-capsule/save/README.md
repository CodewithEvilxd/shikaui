# Save for Later

Pull the bookmark to save the record sleeve. Click the ribbon or press Space to toggle it.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/save/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/save.json
```

Or copy [save.js](save.js) (779 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/save.js"></script>
<shika-save></shika-save>
<script>
  document.querySelector('shika-save').addEventListener('change', event => {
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

The sleeve flips to its masked cover and the vinyl slides out. A check marks the saved state.

## Limits

The host app handles saving.
