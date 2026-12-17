# Beam Scrubber

Scrub the collision timeline or play chapters across the beam clash. Drag the scrubber bar, tap chapter presets (00:15, 00:50, 01:40), or press Play to animate.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/timeline/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/timeline.json
```

Or copy [timeline.js](timeline.js) (936 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/timeline.js"></script>
<shika-timeline></shika-timeline>
<script>
  document.querySelector('shika-timeline').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"pct":15,"playing":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The Ki collision orb expands across the clash track as defenders transform through SSB Goku, SSJ2 Kefla and Full Power Jiren.

## Limits

Emits { pct, playing }. Great for video scrubbers and keyframes.
