# Power Rank

Sort tournament columns or pick rows on the ledger table. Click PWR or SPD headers to sort ascending/descending, or click any fighter row to inspect.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/table/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/table.json
```

Or copy [table.js](table.js) (1223 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/table.js"></script>
<shika-table></shika-table>
<script>
  document.querySelector('shika-table').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"sort":"pwr","dir":"desc","row":0}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Active #1 seed transforms the right portrait medallion across Full Power Jiren, Ultra Instinct Goku, Gohan Beast and Ultra Ego Vegeta.

## Limits

Emits { sort, dir, row }. Built with semantic roles and sortable state.
