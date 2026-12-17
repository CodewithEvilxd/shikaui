# Time Machine

Select a weekday and time slot to book the Time Machine. Pick a day (Mon-Fri), select a departure hour and tap Book Time Slot.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/date/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/date.json
```

Or copy [date.js](date.js) (893 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/date.js"></script>
<shika-date></shika-date>
<script>
  document.querySelector('shika-date').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"day":"WED","slot":"14:00","booked":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The Time Machine ignites wormhole stars and Future Trunks powers up into Super Saiyan Rage on booking.

## Limits

Emits { day, slot, booked }. Supply your own backend booking call in the listener.
