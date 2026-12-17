# Ki Charge

Step through build stages along Goku Black Rosé’s scythe gauge. Tap Charge Build repeatedly to step from 0% Idle to 100% Deployed.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/progress/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/progress.json
```

Or copy [progress.js](progress.js) (928 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/progress.js"></script>
<shika-progress></shika-progress>
<script>
  document.querySelector('shika-progress').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"percent":0,"stage":"idle"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Base Goku Black ignites dark lightning and transforms into Super Saiyan Rosé wielding his Ki Scythe.

## Limits

Emits { percent, stage } on every stage change.
