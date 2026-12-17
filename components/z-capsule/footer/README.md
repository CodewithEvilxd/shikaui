# Shikake Footer

Navigate footer sitemap links and subscribe via newsletter to awaken Porunga. Select sitemap links or enter an email address and click Subscribe in the dark footer slab.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/footer/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/footer.json
```

Or copy [footer.js](footer.js) (1055 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/footer.js"></script>
<shika-footer></shika-footer>
<script>
  document.querySelector('shika-footer').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"link":"changelog","subscribed":false}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Shenron transforms into Namekian Porunga with paper-plane confetti when newsletter subscription succeeds.

## Limits

Emits { link, subscribed } reflecting selected footer route and opt-in status.
