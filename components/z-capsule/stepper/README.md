# Senzu Pack

Tap plus or minus, or drag across the count to adjust. Tap minus or plus, drag across the center pill, or use arrow keys.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/stepper/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/stepper.json
```

Or copy [stepper.js](stepper.js) (909 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/stepper.js"></script>
<shika-stepper></shika-stepper>
<script>
  document.querySelector('shika-stepper').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `3`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Krillin grins and tosses extra green Senzu beans beside Korin’s pouch as the counter grows.

## Limits

Supports min, max and value attributes (default 1 to 10). Value is an integer.
