# Capsule Tree

Expand folders and explore files inside Bulma’s schematic tree. Click folder headers to collapse/expand branches and pick JSON, CAD, DAT or SIG files.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/tree/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/tree.json
```

Or copy [tree.js](tree.js) (1339 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/tree.js"></script>
<shika-tree></shika-tree>
<script>
  document.querySelector('shika-tree').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `"core-500g"`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Bulma updates the inspector bay beside the matching Capsule #09, Jet, Jiren dossier or Championship Belt artifact.

## Limits

Emits selected file node slug. Accessible WAI-ARIA treeitem hierarchy.
