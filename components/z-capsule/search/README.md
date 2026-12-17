# Radar Scan

Type to scan the Dragon Radar or filter by scope. Type inside the search box, toggle a scope pill, or click Clear.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/search/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/search.json
```

Or copy [search.js](search.js) (926 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/search.js"></script>
<shika-search></shika-search>
<script>
  document.querySelector('shika-search').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"query":"","scope":"all"}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Android 18 raises a cyber scanner visor as the radar sweeps and locks target blips.

## Limits

Set placeholder on the host element if needed. Value emits { query, scope }.
