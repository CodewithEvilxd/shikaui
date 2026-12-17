# Command Rail

Collapse the dashboard navigation rail and switch telemetry views. Click Collapse to shrink the left rail to icon-only mode or select a telemetry section.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/sidebar/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/sidebar.json
```

Or copy [sidebar.js](sidebar.js) (1456 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/sidebar.js"></script>
<shika-sidebar></shika-sidebar>
<script>
  document.querySelector('shika-sidebar').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"collapsed":false,"tab":"overview"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Main workspace content reflows cleanly beside Base Goku, Scouter Vegeta, Android 17 and UI Goku.

## Limits

Emits { collapsed, tab } for responsive admin shell state.
