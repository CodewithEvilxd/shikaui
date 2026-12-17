# Sound Check

Slide the switch to ring the bell. Tap or press Space to turn alerts on and off.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/mute/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/mute.json
```

Or copy [mute.js](mute.js) (1153 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/mute.js"></script>
<shika-mute></shika-mute>
<script>
  document.querySelector('shika-mute').addEventListener('change', event => {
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

The singer leans into a note as the bell rings.

## Limits

True means alerts are on. This switch only plays a test sound.
