# 404 Portal

Recover a 404 timeline error back to 200 OK as SSB Goku emerges from Space Pod. Choose a recovery route pill and press Warp Home to exit the 404 timeline rift.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/notfound/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/notfound.json
```

Or copy [notfound.js](notfound.js) (887 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/notfound.js"></script>
<shika-notfound></shika-notfound>
<script>
  document.querySelector('shika-notfound').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"route":"/home","warped":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Lost Space Pod transforms into SSB Goku and switches 404 status into 200 OK on arrival.

## Limits

Emits { route, warped } representing chosen destination and recovery status.
