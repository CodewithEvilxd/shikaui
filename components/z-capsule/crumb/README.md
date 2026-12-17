# Warp Path

Navigate ancestors and bloodlines across hierarchical Saiyan breadcrumbs. Switch between Goku Line and Vegeta Line or click any breadcrumb tier stage to jump transformations.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/crumb/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/crumb.json
```

Or copy [crumb.js](crumb.js) (2220 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/crumb.js"></script>
<shika-crumb></shika-crumb>
<script>
  document.querySelector('shika-crumb').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"line":"goku","step":1}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Walks canonically across Kid, Base, Super Saiyan, Blue, Ultra Instinct and Ultra Ego forms.

## Limits

Emits { line, step }. Fits nested docs, categories and multi-variant explorers.
