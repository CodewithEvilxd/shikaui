# Gravity Dial

Twist the rotary Capsule dial up to 500G. Drag circularly around the brass dial, click 500G Max, or press arrow keys.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/knob/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/knob.json
```

Or copy [knob.js](knob.js) (1178 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/knob.js"></script>
<shika-knob></shika-knob>
<script>
  document.querySelector('shika-knob').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `100`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Goku climbs through Base, Super Saiyan, Super Saiyan 3 and Ultra Instinct as gravity rises.

## Limits

Supports optional max attribute (default 500) and value attribute. Emits integer gravity value.
