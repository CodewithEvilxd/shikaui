# Z-Combo Keys

Tap mechanical keycaps or press keyboard shortcuts to run combos. Click SHIFT+K, SHIFT+J, SHIFT+B or ESC buttons, or press K, J, B and Escape directly.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/hotkey/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/hotkey.json
```

Or copy [hotkey.js](hotkey.js) (1227 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/hotkey.js"></script>
<shika-hotkey></shika-hotkey>
<script>
  document.querySelector('shika-hotkey').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `"shift+k"`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Mechanical switches depress and launch SSJ2 Kefla, Full Power Jiren, LSSJ Broly or Kid Goku.

## Limits

Emits combo string slug. Captures keyboard shortcuts while focused cleanly.
