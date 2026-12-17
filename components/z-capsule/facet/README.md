# Filter Facets

Filter store items by category chips, shipping flags, and price slider. Toggle category pills, Free Ship chip, and max price ceiling slider to filter live cards.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/facet/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/facet.json
```

Or copy [facet.js](facet.js) (960 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/facet.js"></script>
<shika-facet></shika-facet>
<script>
  document.querySelector('shika-facet').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"cat":"all","ship":false,"max":80,"count":4}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Krillin sharpens past Android 18 into SSJ4 Goku when results narrow to a precision lock.

## Limits

Emits { cat, ship, max, count } matching active storefront filters.
