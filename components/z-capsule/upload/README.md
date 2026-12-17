# Capsule Drop

Drop any file onto the capsule or click to browse. Click the dashed card, drop a file from disk, or press Eject to clear it.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/upload/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/upload.json
```

Or copy [upload.js](upload.js) (927 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/upload.js"></script>
<shika-upload></shika-upload>
<script>
  document.querySelector('shika-upload').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `null`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Bulma cheers as a comic smoke burst reveals the loaded file card inside Capsule #09.

## Limits

Accepts standard accept attribute. Value is { name, size, type } (with .file) or null.
