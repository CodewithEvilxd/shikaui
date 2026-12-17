# Kame Vault

Pull open or drag the slide-out navigation spine menu. Drag the vertical menu handle or click Pull Drawer to slide open route links HOME, CAPSULES, ARENA and SHOP.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/drawer/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/drawer.json
```

Or copy [drawer.js](drawer.js) (687 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/drawer.js"></script>
<shika-drawer></shika-drawer>
<script>
  document.querySelector('shika-drawer').addEventListener('change', event => {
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

Android 17 powers up his rotating three-layer emerald hexagonal Barrier field while active nav routes switch sector themes.

## Limits

Emits boolean open state. Clickable route links highlight the active page cleanly.
