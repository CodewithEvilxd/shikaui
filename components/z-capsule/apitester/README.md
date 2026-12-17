# API Runner

Fire live REST requests across endpoints and inspect 200 OK JSON payloads. Pick GET/POST/PATCH/DELETE methods and endpoint chips, then hit Send to trace latency.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/apitester/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/apitester.json
```

Or copy [apitester.js](apitester.js) (1199 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/apitester.js"></script>
<shika-apitester></shika-apitester>
<script>
  document.querySelector('shika-apitester').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"method":"GET","ep":"/v1/power","status":200,"runs":0}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Whis channels requests into Ultra Instinct Sign and Mastered UI Goku with animated packets.

## Limits

Emits { method, ep, status, runs } after method selection or endpoint requests.
