# Synth Pad

Play 8 velocity-lit Web Audio synth & percussion pads on the MPC beat deck. Click any tactile MPC pad to synthesize live Kick, Snare, Synth, Bass, Slash and Over9 SFX.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/drumpad/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/drumpad.json
```

Or copy [drumpad.js](drumpad.js) (1420 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/drumpad.js"></script>
<shika-drumpad></shika-drumpad>
<script>
  document.querySelector('shika-drumpad').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"last":"KICK","hits":0,"kit":"Z7"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Gotenks, LSSJ Broly, SSJ2 Kefla and Full Power Jiren pop across active pad banks.

## Limits

Emits { last, hits, kit } firing isolated Web Audio synthesis SFX.
