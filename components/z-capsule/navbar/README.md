# Capsule Header

Switch desktop/mobile widths, dark mode, and routes across a live site header. Select site routes, toggle Mobile layout with hamburger menu, or switch Light/Dark surface themes.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/navbar/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/navbar.json
```

Or copy [navbar.js](navbar.js) (1022 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/navbar.js"></script>
<shika-navbar></shika-navbar>
<script>
  document.querySelector('shika-navbar').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"route":"docs","mobile":false,"dark":false,"menuOpen":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Bulma yields to Ultra Instinct Goku when Dark mode engages on the responsive site navigation header.

## Limits

Emits { route, mobile, dark, menuOpen } for responsive navbar state.
