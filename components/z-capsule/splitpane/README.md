# Chamber Split

Drag the brass center divider to resize responsive panes. Drag the vertical sash handle, tap Snap 50/50, or press Left and Right arrow keys.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/splitpane/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/splitpane.json
```

Or copy [splitpane.js](splitpane.js) (1128 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/splitpane.js"></script>
<shika-splitpane></shika-splitpane>
<script>
  document.querySelector('shika-splitpane').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `52`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Left blueprint grid dynamically reflows between 1-column and 2-column layout while Trunks shifts into Super Saiyan Trunks or SSB Kaio-Ken Goku.

## Limits

Emits integer percentage 20 to 80. Preserves responsive layout breakpoints.
