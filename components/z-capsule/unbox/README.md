# Capsule Pop

Tap three times to crack open the mystery Hoi-Poi capsule crate. Click Tap to Crack repeatedly across three integrity hits until the shell shatters cleanly.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/unbox/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/unbox.json
```

Or copy [unbox.js](unbox.js) (1497 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/unbox.js"></script>
<shika-unbox></shika-unbox>
<script>
  document.querySelector('shika-unbox').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"taps":0,"rarity":0}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Hoi-Poi Capsule #09 develops jagged red cracks before exploding into a rotating SSR Gogeta Blue, Beast, Piccolo, Ego or Jiren pull.

## Limits

Emits { taps, rarity } cycling across five SSR champions.
