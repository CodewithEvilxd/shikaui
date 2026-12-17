# Scout Select

Choose a fighter in the cascading cardex select menu. Click the trigger button to flip open the options list and choose a form.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/select/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/select.json
```

Or copy [select.js](select.js) (854 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/select.js"></script>
<shika-select></shika-select>
<script>
  document.querySelector('shika-select').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `"adult-gohan"`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Quiet Glasses Gohan blasts into Gohan Beast, Orange Piccolo or Ultra Ego Vegeta.

## Limits

Emits selected fighter id string. WAI-ARIA listbox markup inside shadow DOM.
