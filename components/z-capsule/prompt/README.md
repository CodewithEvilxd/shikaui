# Oracle Prompt

Compose an AI prompt, pick reasoning speed, and generate an Oracle response. Switch between FAST, DEEP and ULTRA tiers, type or insert a prompt, and click Generate.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/prompt/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/prompt.json
```

Or copy [prompt.js](prompt.js) (1255 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/prompt.js"></script>
<shika-prompt></shika-prompt>
<script>
  document.querySelector('shika-prompt').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"mode":"deep","text":"","runs":0}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Base Goku ascends through SSB Kaio-Ken x20 into autonomous Mastered Ultra Instinct inside a spinning angel halo.

## Limits

Emits { mode, text, runs } on tier switch or prompt execution.
