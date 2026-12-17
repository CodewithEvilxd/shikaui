# Locale Matrix

Switch website copy, typography and currency pricing live across US, JP, ES and IN. Pick any language-currency tile to translate headline copy and pricing live on stage.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/i18n/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/i18n.json
```

Or copy [i18n.js](i18n.js) (1081 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/i18n.js"></script>
<shika-i18n></shika-i18n>
<script>
  document.querySelector('shika-i18n').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"code":"en","price":"$29 / MO"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

North Kai hands control to Whis and Zeno Omni-King across localized universes.

## Limits

Emits { code, price } representing selected storefront locale.
