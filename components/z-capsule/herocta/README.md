# Saiyan Hero

Switch split, centered, or minimal website hero layouts and launch the CTA. Switch website hero composition presets or press Launch Hero to fire the campaign CTA.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/herocta/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/herocta.json
```

Or copy [herocta.js](herocta.js) (1061 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/herocta.js"></script>
<shika-herocta></shika-herocta>
<script>
  document.querySelector('shika-herocta').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"layout":"split","launched":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Vegito and Gogeta Blue reposition with layout geometry before igniting launched confetti folds.

## Limits

Emits { layout, launched } for active hero variant and deployment state.
