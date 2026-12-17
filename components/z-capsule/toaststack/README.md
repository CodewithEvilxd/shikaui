# Alert Stack

Stack and dismiss live notification cards as Broly powers up to Overload. Push Info or Warn cards into the queue or dismiss individual notifications cleanly.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/toaststack/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/toaststack.json
```

Or copy [toaststack.js](toaststack.js) (1040 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/toaststack.js"></script>
<shika-toaststack></shika-toaststack>
<script>
  document.querySelector('shika-toaststack').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `["info"]`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Alerts escalate from Krillin to Android 18 and Legendary Super Saiyan Broly at three simultaneous toasts.

## Limits

Emits array of currently queued notification severity keys.
