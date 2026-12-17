# Draft Cards

Flip or cycle the comic collector trading cards. Click Flip Card to transform the active fighter card or Next Card to advance through three cards.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/flip/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/flip.json
```

Or copy [flip.js](flip.js) (1075 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/flip.js"></script>
<shika-flip></shika-flip>
<script>
  document.querySelector('shika-flip').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"index":0,"flipped":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Base fighters flip 180 degrees onto holographic crimson-gold Ultra and Beast backs.

## Limits

Emits { index, flipped } across three collectible cards.
