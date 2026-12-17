# Command Shell

Execute interactive Capsule CLI commands inside the CRT terminal. Click quick command chips or type a custom command and press Run / Enter.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/terminal/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/terminal.json
```

Or copy [terminal.js](terminal.js) (890 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/terminal.js"></script>
<shika-terminal></shika-terminal>
<script>
  document.querySelector('shika-terminal').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"cmd":"shikaui init","tier":0,"lines":3}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Daima Goku hands off to SSJ4 Vegeta and Black Frieza on edge production deploy.

## Limits

Emits { cmd, tier, lines } logging executed shell commands.
