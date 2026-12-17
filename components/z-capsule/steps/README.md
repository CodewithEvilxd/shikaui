# Instant Hop

Click a checkpoint or press Warp Next to teleport Goku. Click any stage button or use Back and Warp Next to advance.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/steps/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/steps.json
```

Or copy [steps.js](steps.js) (669 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/steps.js"></script>
<shika-steps></shika-steps>
<script>
  document.querySelector('shika-steps').addEventListener('change', event => {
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

Goku locks two fingers to his forehead and teleports across each checkpoint with a crimson trail.

## Limits

Supports comma-separated four-stage options attribute. Value is zero-based stage index.
