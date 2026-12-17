# Night Shift

Pull the light cord to put Beerus to sleep. Tap the handle or press Space. Drag up to wake Lord Beerus.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/theme/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/theme.json
```

Or copy [theme.js](theme.js) (695 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/theme.js"></script>
<shika-theme></shika-theme>
<script>
  document.querySelector('shika-theme').addEventListener('change', event => {
    document.body.classList.toggle('night', event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `false`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The shade closes in nine strips. Beerus lands on the desk, breathes and snores.

## Limits

True means night. Set the surrounding theme in your change listener.
