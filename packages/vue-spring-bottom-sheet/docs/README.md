# Vue Spring Bottom Sheet documentation

- [Getting started](getting-started.md) — installation, stylesheet, and first sheet
- [Sheet APIs](usage.md) — compound parts and slots
- [Snap points](snap-points.md) — heights, scrolling, gestures, and programmatic control
- [API reference](api-reference.md) — props, events, exposed instance, and TypeScript
- [Theming](theming.md) — CSS variables, classes, and transitions
- [Accessibility and behavior](accessibility.md) — focus, Escape, scrolling, and SSR
- [Migrating from v3 to v4](migration-v4.md) — changes and upgrade examples
- [Development](development.md) — workspace commands and contributor resources

## Why

- **Snap points that read like CSS.** `[0, 80, 0.5, 1]` is closed, 80px, half the viewport, and
  full height. Negative values are offsets from the top.
- **Velocity-aware settling.** On release the sheet projects the swipe into the nearest snap point,
  so a quick flick can cross a point you would not have reached by distance alone.
- **Real scroll handoff.** With snap points and `expandOnContentDrag`, a content drag moves the
  sheet until it is fully expanded, then the browser scrolls the list; pulling down from the top
  collapses the sheet again.
- **Live CSS variables.** With snap points, `--vsbs-snap-height`, `--vsbs-snap-max-height`, and
  `--vsbs-snap-progress` update while you drag, so your own CSS can follow the sheet.
- **Independent dismissal controls.** Backdrop click, Escape, and swipe-close are separate flags,
  and `:dismissible="false"` prevents the sheet from dismissing itself while keeping visible snap
  points available.
- **Two APIs, one engine.** Compound `Sheet.*` parts for structure, slot-based
  `VueSpringBottomSheet` for simple layouts. Same props, events, and exposed methods.
