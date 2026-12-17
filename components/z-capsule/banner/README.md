# Champion Belt

Accept, decline, or claim promo code SATAN25 on the consent bar. Choose Accept All, Claim SATAN25 or Decline across the World Champion banner.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/banner/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/banner.json
```

Or copy [banner.js](banner.js) (1097 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/banner.js"></script>
<shika-banner></shika-banner>
<script>
  document.querySelector('shika-banner').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"status":"pending","code":"SATAN25"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Mr. Satan erupts into golden Super Satan beside the gleaming World Champion belt.

## Limits

Emits { status, code }. Great for cookie consent or sitewide promo banners.
