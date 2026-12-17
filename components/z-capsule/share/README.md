# Dende Pulse

Open Namekian sharing petals and pick a share channel. Click Share Pulse or click any surrounding channel petal directly.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/share/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/share.json
```

Or copy [share.js](share.js) (931 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/share.js"></script>
<shika-share></shika-share>
<script>
  document.querySelector('shika-share').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"open":false,"channel":null}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Emerald lightning cracks open behind Dende to summon the giant Namekian dragon Porunga.

## Limits

Emits { open, channel } where channel is link, post, mail or code.
