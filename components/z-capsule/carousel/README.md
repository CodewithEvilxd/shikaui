# Nimbus Glide

Swipe through cards while Kid Goku banks along Flying Nimbus. Tap Prev or Next buttons or click any pagination dot below the deck.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/carousel/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/carousel.json
```

Or copy [carousel.js](carousel.js) (1133 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/carousel.js"></script>
<shika-carousel></shika-carousel>
<script>
  document.querySelector('shika-carousel').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `0`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Goku transforms across every slide from Kid Goku on Nimbus to Base, Super Saiyan and Ultra Instinct.

## Limits

Emits zero-based slide index (0 to 3).
