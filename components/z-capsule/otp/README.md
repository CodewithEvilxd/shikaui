# Vault Code

Type a four-digit PIN into Whis’s Angelic Vault tiles. Type four digits, paste a PIN, or press Clear to reset. Arrow keys move between tiles.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/otp/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/otp.json
```

Or copy [otp.js](otp.js) (705 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/otp.js"></script>
<shika-otp></shika-otp>
<script>
  document.querySelector('shika-otp').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `""`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Whis raises his angel staff in golden glow when verified, or shakes on a mismatch.

## Limits

Optional code attribute validates a fixed PIN; otherwise any 4 digits unlock. Value is the string code.
