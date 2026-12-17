# Night Circuit

Play the beat and scratch the vinyl in either direction. Use Play, scrub the vinyl or press the arrow keys on the record to change the mix.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/scratch/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/scratch.json
```

Or copy [scratch.js](scratch.js) (831 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/scratch.js"></script>
<shika-scratch></shika-scratch>
<script>
  document.querySelector('shika-scratch').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `3`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The hand becomes a glove. Playback follows the direction and speed of the drag.

## Limits

AudioWorklet needs HTTPS or localhost. The value is a mix number from 1 to 5.
