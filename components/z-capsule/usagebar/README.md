# Tier Slider

Calculate SaaS seat pricing and NVMe storage quota up to Black Frieza enterprise tier. Step seats up/down, drag the NVMe storage slider, or launch Scale Enterprise.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/usagebar/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/usagebar.json
```

Or copy [usagebar.js](usagebar.js) (914 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/usagebar.js"></script>
<shika-usagebar></shika-usagebar>
<script>
  document.querySelector('shika-usagebar').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"seats":8,"gb":150,"monthly":98}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Frieza escalates cleanly from Final Form through Golden Frieza to Black Frieza above 78% quota.

## Limits

Emits { seats, gb, monthly } pricing and quota metrics.
