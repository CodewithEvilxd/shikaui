# Scouter QR

Generate live vector QR Capsule passes with custom payload and foil styles. Type any pass code to regenerate the 13x13 SVG matrix, pick a style theme, or copy pass link.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/qrcode/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/qrcode.json
```

Or copy [qrcode.js](qrcode.js) (1221 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/qrcode.js"></script>
<shika-qrcode></shika-qrcode>
<script>
  document.querySelector('shika-qrcode').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"text":"SHIKAUI-100","style":"cyber","copied":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Bulma yields to Future Trunks and SSJ4 Gogeta across Cyber, Gold and Crimson foils.

## Limits

Emits { text, style, copied } for live ticket encoding.
