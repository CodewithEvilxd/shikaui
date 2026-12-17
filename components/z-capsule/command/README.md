# Kai Shortcut

Filter and run commands from North Kai’s telepathy palette. Type inside the filter box or click any command row to run it immediately.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/command/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/command.json
```

Or copy [command.js](command.js) (944 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/command.js"></script>
<shika-command></shika-command>
<script>
  document.querySelector('shika-command').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `""`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

North Kai erupts into Kaio-Ken Goku crimson lightning with a Kaio-Ken! stamp when commands run.

## Limits

Read event.detail.value for the last executed command slug.
