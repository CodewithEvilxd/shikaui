# Page Warp

Tap a Time-Skip crystal or Prev/Next to paginate. Click crystal page shards 1 to 5 or use Previous and Next buttons.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/pager/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/pager.json
```

Or copy [pager.js](pager.js) (613 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/pager.js"></script>
<shika-pager></shika-pager>
<script>
  document.querySelector('shika-pager').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `1`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Hit leaps across fractured violet crystals with Time-Skip afterimage clones trailing behind.

## Limits

Supports optional total attribute (3 to 7 pages). Emits integer page number.
