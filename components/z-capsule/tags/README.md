# Fusion Sync

Toggle two or more skill chips to spark a fusion. Click chips to toggle skills. Pick two or more to unite Kid Trunks and Goten.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/tags/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/tags.json
```

Or copy [tags.js](tags.js) (649 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/tags.js"></script>
<shika-tags></shika-tags>
<script>
  document.querySelector('shika-tags').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `["ssj"]`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Both boys lean closer until Gotenks blasts onto the center showcase card.

## Limits

Supports comma-separated four-tag options attribute. Value is an array of active lowercase tags.
