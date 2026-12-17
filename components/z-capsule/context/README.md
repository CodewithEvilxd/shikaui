# Scouter Menu

Right-click the arena card or tap Menu to open cursor actions. Right-click anywhere inside the arena (or click Menu) and pick Scan Ki, Copy ID Tag, Berserk or Reset.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/context/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/context.json
```

Or copy [context.js](context.js) (1094 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/context.js"></script>
<shika-context></shika-context>
<script>
  document.querySelector('shika-context').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `"scan"`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Calm Base Broly transforms into raging Legendary Super Saiyan Broly or beams SSB Kaio-Ken on clipboard copy.

## Limits

Emits last executed action slug (scan, copy or berserk). Anchors popup cleanly at pointer.
