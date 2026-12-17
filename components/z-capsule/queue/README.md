# Cut in Line

Lift a track to reorder the queue. Drag or use Space, arrows and Enter. Escape cancels the move.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/queue/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/queue.json
```

Or copy [queue.js](queue.js) (3407 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/queue.js"></script>
<shika-queue></shika-queue>
<script>
  document.querySelector('shika-queue').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `[0,1,2]`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

A claw pulls the row out. Pause in a gap to hear two beats before dropping it.

## Limits

Three sample tracks. The value lists their zero-based indices in playback order.
