# Zen Edit

Edit live JSON config with instant syntax check between Ultra Ego and Frieza alert. Edit raw JSON inside the dark editor, press Format to prettify/repair, or Save valid JSON.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/diffeditor/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/diffeditor.json
```

Or copy [diffeditor.js](diffeditor.js) (853 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/diffeditor.js"></script>
<shika-diffeditor></shika-diffeditor>
<script>
  document.querySelector('shika-diffeditor').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"valid":true,"saved":false,"text":"{\"hero\":\"Goku\",\"bp\":9001}"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Invalid syntax flips Ultra Ego Vegeta into a red Frieza scouter warning until valid JSON is restored.

## Limits

Emits { valid, saved, text } validating JSON syntax live on keystrokes.
