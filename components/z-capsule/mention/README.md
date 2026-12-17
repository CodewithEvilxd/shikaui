# Scouter Ping

Insert and remove inline @fighter autocomplete mention pills. Type @ in the input or toggle @ADD to pick fighters, then tap tags to remove them.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/mention/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/mention.json
```

Or copy [mention.js](mention.js) (1262 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/mention.js"></script>
<shika-mention></shika-mention>
<script>
  document.querySelector('shika-mention').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `["goku"]`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Every ping locks the scouter onto that fighter’s peak form across SSB Kaio-Ken, Jiren, SSJ2 Kefla, Gogeta Blue and LSSJ Broly.

## Limits

Emits array of active mentioned fighter slugs. Includes filtered suggestion popup.
