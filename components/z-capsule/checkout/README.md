# Capsule Pay

Apply promo code DBZ50, pick a wallet, and dispatch your express order. Toggle promo DBZ50 to slash $49 to $24, choose Card or Capsule Pay, and press Pay.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/checkout/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/checkout.json
```

Or copy [checkout.js](checkout.js) (1387 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/checkout.js"></script>
<shika-checkout></shika-checkout>
<script>
  document.querySelector('shika-checkout').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"promo":false,"method":"card","paid":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Bulma’s Capsule #09 shifts into an armed Capsule Pod on discount before bursting into Gogeta Blue when paid.

## Limits

Emits { promo, method, paid }. Supply your own checkout backend listener.
