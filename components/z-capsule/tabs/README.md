# Form Shift

Slide the marker or tap to switch Majin Buu forms. Click a tab, drag the red marker, or use arrow keys across the bar.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/tabs/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/tabs.json
```

Or copy [tabs.js](tabs.js) (587 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/tabs.js"></script>
<shika-tabs></shika-tabs>
<script>
  document.querySelector('shika-tabs').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `0`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Innocent Fat Buu, Super Buu and Kid Buu light up in turn as the selector glides across the track.

## Limits

Set options="A,B,C" on the host for custom three-tab labels. Emits zero-based index.
