# Capsule Plan

Switch Monthly or Yearly billing on the Capsule Corp plan card. Click Monthly or Yearly to toggle savings, then click Pick Pro Plan.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/pricing/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/pricing.json
```

Or copy [pricing.js](pricing.js) (846 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/pricing.js"></script>
<shika-pricing></shika-pricing>
<script>
  document.querySelector('shika-pricing').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"cycle":"monthly","price":19,"selected":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The Capsule Jet transforms into Super Saiyan Blue Vegeta VIP as prices update between $19 and $15/mo.

## Limits

Emits { cycle, price, selected } on every billing or selection change.
