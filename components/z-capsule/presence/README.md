# Avatar Stack

Toggle online status for stacked fighter collaborators and invite Vegito Blue. Toggle individual fighter statuses or click Invite Vegito and Sync All to fill the squad.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/presence/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/presence.json
```

Or copy [presence.js](presence.js) (1147 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/presence.js"></script>
<shika-presence></shika-presence>
<script>
  document.querySelector('shika-presence').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"online":["daima","piccolo","vegeta"],"invited":false,"count":3}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Stacked overlapping Daima Goku, Orange Piccolo, SSJ4 Vegeta and Vegito Blue badges light live.

## Limits

Emits { online, invited, count } tracking multiplayer presence state.
