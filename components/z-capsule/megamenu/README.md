# Capsule Mega

Open multi-column dropdown menus featuring SSJ3 Goku, Whis and Bulma. Click Components, Resources, or Company triggers to inspect multi-column site links.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/megamenu/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/megamenu.json
```

Or copy [megamenu.js](megamenu.js) (1155 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/megamenu.js"></script>
<shika-megamenu></shika-megamenu>
<script>
  document.querySelector('shika-megamenu').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"open":"components"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Each dropdown column reveals dedicated Dragon Ball showcase art inside the comic surface card.

## Limits

Emits currently expanded menu category key or null when collapsed.
