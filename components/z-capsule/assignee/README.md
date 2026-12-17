# Cast Call

Click a name or drag to choose a fighter. Click the header to open the list. Click a row or its portrait, or drag from the header and release. Arrow keys preview fighters, Enter selects and Escape closes.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/assignee/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/assignee.json
```

Or copy [assignee.js](assignee.js) (843 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/assignee.js"></script>
<shika-assignee></shika-assignee>
<script>
  document.querySelector('shika-assignee').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `"Son Goku"`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The card lifts, each fighter powers up into Super Saiyan or Orange form, then the matching portrait slides into place within the header.

## Limits

Three fixed sample fighters.
