# Cookie Vault

Manage GDPR consent toggles, inspect live shield score and lock 100% strict privacy. Toggle Telemetry, Theme Memory and Promo Beacons or hit Strict 100% and Save Shield.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/privacy/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/privacy.json
```

Or copy [privacy.js](privacy.js) (894 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/privacy.js"></script>
<shika-privacy></shika-privacy>
<script>
  document.querySelector('shika-privacy').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"analytics":true,"personal":false,"ads":false,"saved":false,"score":75}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Android 17 summons his rotating emerald barrier before yielding to Zeno on strict save.

## Limits

Emits { analytics, personal, ads, saved, score } GDPR preference state.
