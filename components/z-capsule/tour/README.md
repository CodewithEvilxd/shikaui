# Kai Walkthru

Step through an interactive dark spotlight onboarding walkthrough. Press Next or Back to glide the cutout spotlight across UI zones, guided by Whis.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/tour/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/tour.json
```

Or copy [tour.js](tour.js) (1189 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/tour.js"></script>
<shika-tour></shika-tour>
<script>
  document.querySelector('shika-tour').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `0`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Goku powers up step-by-step from Kid Goku on Nimbus to Base, Super Saiyan and Mastered Ultra Instinct on completion.

## Limits

Emits zero-based spotlight step index (0 to 3).
