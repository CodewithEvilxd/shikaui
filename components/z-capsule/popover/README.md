# Kai Info

Tap INFO ? to pop open an inked comic speech callout. Click INFO ? to toggle the floating speech balloon or click Got It to dismiss.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/popover/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/popover.json
```

Or copy [popover.js](popover.js) (893 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/popover.js"></script>
<shika-popover></shika-popover>
<script>
  document.querySelector('shika-popover').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `false`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Scholar Glasses Gohan awakens crimson-eyed Gohan Beast while the speech bubble pops in.

## Limits

Emits boolean popover open state with clear accessible expansion state.
