# Power Diff

Inspect code diff lines in Unified or Split view and apply the Golden patch. Toggle Split View or Unified View, then press Apply Patch to commit Golden Frieza stats.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/diff/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/diff.json
```

Or copy [diff.js](diff.js) (681 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/diff.js"></script>
<shika-diff></shika-diff>
<script>
  document.querySelector('shika-diff').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"split":false,"applied":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Final Form Frieza shifts into radiant Golden Frieza as red diff deletions commit into clean emerald status lines.

## Limits

Emits { split, applied } on layout toggle or commit action.
