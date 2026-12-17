# Carbon Copy

Pull a duplicate ticket to copy the link. Tap, drag down or press Enter.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/copy/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/copy.json
```

Or copy [copy.js](copy.js) (1117 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/copy.js"></script>
<shika-copy></shika-copy>
<script>
  document.querySelector('shika-copy').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `""`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

A second ink print peels away. A receipt confirms the clipboard write.

## Limits

Copies an example.org link. A selectable fallback appears when access is denied.
