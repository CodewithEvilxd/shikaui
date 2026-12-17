# No Peeking

Type a sample password and slide the star to reveal it. Click Show, press Space on the button or drag the star. Edit the text in either state.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/password/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/password.json
```

Or copy [password.js](password.js) (786 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/password.js"></script>
<shika-password></shika-password>
<script>
  document.querySelector('shika-password').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `false`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

One wipe exchanges two prints as the password becomes readable.

## Limits

Use sample text only. The value is the visibility flag. The control never emits the password in change events.
