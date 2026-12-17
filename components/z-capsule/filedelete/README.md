# Hakai Trash

Delete files into Beerus’s Hakai bin or restore them back to the workspace. Click Delete on any active file or switch to Trash view to restore files cleanly.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/filedelete/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/filedelete.json
```

Or copy [filedelete.js](filedelete.js) (684 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/filedelete.js"></script>
<shika-filedelete></shika-filedelete>
<script>
  document.querySelector('shika-filedelete').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"view":"work","files":["config.env","secret.key","build.log"],"trash":[]}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Lord Beerus snaps awake with Hakai destruction energy whenever files sit inside the trash bin.

## Limits

Emits { view, files, trash } tracking live workspace and bin arrays.
