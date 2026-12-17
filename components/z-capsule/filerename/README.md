# Identity Shift

Edit file slugs inline or tap presets to unlock Gohan Beast Mode. Click Rename to edit inline with Enter/Save or pick a quick preset slug below.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/filerename/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/filerename.json
```

Or copy [filerename.js](filerename.js) (914 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/filerename.js"></script>
<shika-filerename></shika-filerename>
<script>
  document.querySelector('shika-filerename').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"editing":false,"name":"draft-v1.md"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Base Gohan bursts directly into Beast Gohan whenever the document slug shifts from its initial draft name.

## Limits

Emits { editing, name } holding the current committed filename.
