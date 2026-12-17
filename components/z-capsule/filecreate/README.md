# Capsule Forge

Pick an extension and mint new files while Kid Goku ascends to Ultra Instinct. Pick TSX, CSS, or JSON and tap Create File to mint a new component file card.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/filecreate/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/filecreate.json
```

Or copy [filecreate.js](filecreate.js) (982 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/filecreate.js"></script>
<shika-filecreate></shika-filecreate>
<script>
  document.querySelector('shika-filecreate').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"ext":"tsx","files":["hero.tsx"]}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Kid Goku powers up to Super Saiyan and Ultra Instinct as files accumulate beside Trazo vector stickers.

## Limits

Emits { ext, files } matching active typed filenames.
