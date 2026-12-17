# Grant Wish

Hold to light all seven Dragon Balls and summon Shenron. Press and hold the trigger (or hold Space/Enter) until all 7 orbs shine, or tap to reset.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/confirm/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/confirm.json
```

Or copy [confirm.js](confirm.js) (960 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/confirm.js"></script>
<shika-confirm></shika-confirm>
<script>
  document.querySelector('shika-confirm').addEventListener('change', event => {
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

Each Dragon Ball ignites in sequence until Eternal Dragon Shenron rises behind the banner. Release early to cancel safely.

## Limits

Set label on the host to customize button text. Emits true on confirmation and false on reset.
