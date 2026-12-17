# Capsule Batch

Queue multiple assets and batch-upload them to unlock SSJ2 Kefla. Queue extra assets with + Add Asset, remove rows individually, or hit Upload All to complete 100%.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/uploadmulti/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/uploadmulti.json
```

Or copy [uploadmulti.js](uploadmulti.js) (981 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/uploadmulti.js"></script>
<shika-uploadmulti></shika-uploadmulti>
<script>
  document.querySelector('shika-uploadmulti').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"items":[{"name":"sprites.webp","pct":40},{"name":"manifest.json","pct":70}],"done":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Capsule Pod opens into SSJ2 Kefla triumph aura when all queued asset bars finish reaching 100%.

## Limits

Emits { done, items } tracking queued filenames and upload percentages.
