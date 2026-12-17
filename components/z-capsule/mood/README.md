# Saiyan Mood

Rate the site across four escalating Dragon Ball moods. Pick MEH, OKAY, GREAT or LEGEND across the four badge pills or arrow between options.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/mood/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/mood.json
```

Or copy [mood.js](mood.js) (1106 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/mood.js"></script>
<shika-mood></shika-mood>
<script>
  document.querySelector('shika-mood').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `"okay"`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Warriors escalate through Hit, Glasses Gohan, Super Vegito and purple Ultra Ego Vegeta.

## Limits

Emits bad, okay, great or legend for CSAT and user sentiment widgets.
