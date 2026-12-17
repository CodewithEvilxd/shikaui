# Tenkaichi Poll

Cast an MVP vote to animate live poll bars and crown a leader. Click any fighter ballot bar to cast your +6 MVP ballot and watch percentages animate live.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/poll/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/poll.json
```

Or copy [poll.js](poll.js) (1218 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/poll.js"></script>
<shika-poll></shika-poll>
<script>
  document.querySelector('shika-poll').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `"goku"`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Leading contender bursts onto the Tenkaichi champion podium across UI Goku, Gohan Beast, Ultra Ego Vegeta and Full Power Jiren.

## Limits

Emits winning/voted contender slug. Animates proportional bar widths smoothly.
