# FM Broadcast

Control Shikake FM’s spinning reel-to-reel news marquee. Toggle Play/Pause or click 2x Turbo to spin reels faster.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/ticker/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/ticker.json
```

Or copy [ticker.js](ticker.js) (891 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/ticker.js"></script>
<shika-ticker></shika-ticker>
<script>
  document.querySelector('shika-ticker').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"playing":true,"speed":1}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

At 2x Turbo speed, Goku erupts into Super Saiyan 3 as the broadcast marquee accelerates.

## Limits

Emits { playing, speed } where speed is 1 or 2.
