# Capsule Card

Customize cardholder details, switch VIP tiers, and flip the 3D billing card. Type cardholder name, pick Silver, Beast or Omni tiers, and press Flip 180 to inspect CVV.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/cardvault/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/cardvault.json
```

Or copy [cardvault.js](cardvault.js) (1097 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/cardvault.js"></script>
<shika-cardvault></shika-cardvault>
<script>
  document.querySelector('shika-cardvault').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"tier":"beast","flipped":false,"holder":"SON GOKU"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Gohan ascends from Glasses Gohan to Gohan Beast and Vegito Blue as card tiers escalate.

## Limits

Emits { tier, flipped, holder } for 3D card checkout previews.
