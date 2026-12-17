# Kame Blast

Launch a Kamehameha alert toast with an auto-dismiss timer. Press Launch Toast to fire the banner, or press Dismiss before the fuse expires.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/toast/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/toast.json
```

Or copy [toast.js](toast.js) (663 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/toast.js"></script>
<shika-toast></shika-toast>
<script>
  document.querySelector('shika-toast').addEventListener('change', event => {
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

Max Power Roshi fires a comic beam into a timed notification card that dismisses automatically.

## Limits

Supports message and duration attributes in milliseconds. Value is true while open.
