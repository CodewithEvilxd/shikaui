# Changelog Feed

Filter release notes by category, expand patch diffs and star milestones. Filter All/Feat/Perf/Fix badges, click any version card to expand details, and tap Star.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/changelog/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/changelog.json
```

Or copy [changelog.js](changelog.js) (1208 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/changelog.js"></script>
<shika-changelog></shika-changelog>
<script>
  document.querySelector('shika-changelog').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"filter":"all","exp":0,"stars":14}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

UI Sign Goku ascends to Mastered UI and Gogeta Blue while browsing release timelines.

## Limits

Emits { filter, exp, stars } for product release widgets.
