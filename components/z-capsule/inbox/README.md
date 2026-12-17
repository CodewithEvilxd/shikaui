# Scouter Alerts

Read incoming combat notifications or clear all unread alerts to zero. Click individual warning cards to toggle read state or press Mark All Read to clear all three.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/inbox/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/inbox.json
```

Or copy [inbox.js](inbox.js) (1095 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/inbox.js"></script>
<shika-inbox></shika-inbox>
<script>
  document.querySelector('shika-inbox').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `[1,2,3]`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Golden Frieza’s red alert warning cools past Whis into peaceful Kid Goku on Flying Nimbus at Inbox Zero.

## Limits

Emits array of remaining unread alert IDs. Emits empty array on Inbox Zero.
