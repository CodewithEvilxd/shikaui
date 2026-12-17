# Senzu Sync

Toggle animated skeleton wireframe to hydrated SSB Kaio-Ken card. Click Hydrate Data to swap shimmering wireframe bars for the loaded profile card, or reset back to skeleton.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/skeleton/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/skeleton.json
```

Or copy [skeleton.js](skeleton.js) (950 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/skeleton.js"></script>
<shika-skeleton></shika-skeleton>
<script>
  document.querySelector('shika-skeleton').addEventListener('change', event => {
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

Dimmed Base Goku charges through wireframe sync until SSB Kaio-Ken x20 Goku bursts into full color with paper fold ribbons.

## Limits

Emits boolean hydrated state. Ideal for async profile and feed loading states.
