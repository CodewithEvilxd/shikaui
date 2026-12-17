# Kanban Sprint

Move task cards across TODO, DOING and DONE columns while Vegito Blue awakens. Click any task card to advance it across columns, add new tasks with + Task, or reset the board.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/z-capsule/kanban/) or browse [Z-Capsule collection](http://localhost:8000/z-capsule/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn@latest add https://shikaui.vercel.app/r/kanban.json
```

Or copy [kanban.js](kanban.js) (1238 KiB) into `public/shikaui/`. Keep the [license](../../../LICENSE) and font notices with your distribution.

```html
<script src="/shikaui/kanban.js"></script>
<shika-kanban></shika-kanban>
<script>
  document.querySelector('shika-kanban').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `{"tasks":[{"id":1,"t":"AUTH API","col":0},{"id":2,"t":"TRAZO SVG","col":1}],"pct":25}`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Daima Mini Goku powers into Super Saiyan and Vegito Blue as sprint velocity reaches 100%.

## Limits

Emits { tasks, pct } holding current sprint columns and completion percentage.
