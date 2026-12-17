# Markdown Split

Write Markdown syntax in the live editor pane and view formatted output side-by-side. Use quick insert buttons, edit raw Markdown on the left, or switch Edit/Split/Preview modes.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/markdown/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/markdown.json
```

Or copy [markdown.js](markdown.js) (1125 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/markdown.js"></script>
<shika-markdown></shika-markdown>
<script>
  document.querySelector('shika-markdown').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"raw":"# Z-DOCS\n**Beast** `Ki` v100","mode":"split"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Scholar Gohan shifts into Gohan Beast and Ultra Instinct Sign when switching preview views.

## Limits

Emits { raw, mode } with live XSS-escaped Markdown previewing.
