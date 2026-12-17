# Pod Hatch

Open the Saiyan Space Pod cockpit dialog to confirm or dismiss. Click Open Dialog, confirm your action or press Seal / Escape.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/modal/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/modal.json
```

Or copy [modal.js](modal.js) (853 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/modal.js"></script>
<shika-modal></shika-modal>
<script>
  document.querySelector('shika-modal').addEventListener('change', event => {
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

Super Saiyan Blue Vegeta bursts out of the open Saiyan Space Pod beside the dialog window.

## Limits

Supports heading, text and open attributes. Value is dialog open boolean.
