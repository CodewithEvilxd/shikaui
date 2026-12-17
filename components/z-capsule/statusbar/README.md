# Scouter Footer

Toggle git branch, sync pulse, and IDE output logs on the live status bar. Toggle git branch main/dev, trigger repository sync, or expand the IDE output log panel.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/statusbar/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/statusbar.json
```

Or copy [statusbar.js](statusbar.js) (992 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/statusbar.js"></script>
<shika-statusbar></shika-statusbar>
<script>
  document.querySelector('shika-statusbar').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"branch":"main","synced":true,"drawer":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Switching to dev transforms SSJ Goku to Goku Black Rose beside an expandable telemetry strip.

## Limits

Emits { branch, synced, drawer } mirroring live IDE status telemetry.
