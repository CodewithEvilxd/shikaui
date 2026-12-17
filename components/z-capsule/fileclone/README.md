# Multi-Form Copy

Duplicate stacked file cards as Piccolo evolves to Orange Piccolo. Tap Duplicate to stack up to three live numbered file copies or Clear to reset.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/fileclone/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/fileclone.json
```

Or copy [fileclone.js](fileclone.js) (1086 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/fileclone.js"></script>
<shika-fileclone></shika-fileclone>
<script>
  document.querySelector('shika-fileclone').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"copies":0}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Piccolo evolves across Base, Turban Namekian, and Orange Piccolo with each cloned file card.

## Limits

Emits { copies } counting active duplicated variants from 0 to 3.
