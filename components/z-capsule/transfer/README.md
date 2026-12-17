# Squad Draft

Shuttle fighters between Bench Pool and Active Squad lists. Click any fighter to move across columns or use ADD, DROP and ALL shuttle controls.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/transfer/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/transfer.json
```

Or copy [transfer.js](transfer.js) (911 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/transfer.js"></script>
<shika-transfer></shika-transfer>
<script>
  document.querySelector('shika-transfer').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `["piccolo","17"]`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Active Squad synergy levels up from Glasses Gohan to Android 17 Barrier, Orange Piccolo and full-team Gohan Beast.

## Limits

Emits array of active squad fighter IDs. Supports single-click item move and bulk draft.
