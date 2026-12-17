# Vault Lock

Toggle Public/Private access and chmod R/W/X bits for Future Trunks. Switch visibility between Private Vault and Public Access or toggle Read, Write and Exec bits.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/fileperm/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/fileperm.json
```

Or copy [fileperm.js](fileperm.js) (873 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/fileperm.js"></script>
<shika-fileperm></shika-fileperm>
<script>
  document.querySelector('shika-fileperm').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"vis":"private","r":true,"w":false,"x":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Octal permissions recompute immediately while Future Trunks unlocks into Super Saiyan when access opens.

## Limits

Emits { vis, r, w, x } permission flags.
