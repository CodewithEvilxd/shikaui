# Dragon Quest

Check off Saiyan training trials or toggle the tri-state master checkbox. Click individual checkboxes or toggle the parent tri-state box between none, partial and all mastered.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/checklist/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/checklist.json
```

Or copy [checklist.js](checklist.js) (1217 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/checklist.js"></script>
<shika-checklist></shika-checklist>
<script>
  document.querySelector('shika-checklist').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `["kaioken","ssj"]`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Goku evolves step-by-step from Kid Goku through Kaio-Ken, Super Saiyan, SSJ3 and Mastered Ultra Instinct at 4/4.

## Limits

Emits array of completed trial IDs. Accessible tri-state indeterminate support.
