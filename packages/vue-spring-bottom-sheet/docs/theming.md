# Theming

The stylesheet exposes CSS custom properties. Override them on `:root` (or on an ancestor of the
sheet) to retheme every instance:

| Variable                      | Default                            | Applies to                                  |
| ----------------------------- | ---------------------------------- | ------------------------------------------- |
| `--vsbs-bg`                   | `#ffffff`                          | Container background                        |
| `--vsbs-text`                 | `#18221d`                          | Container text color                        |
| `--vsbs-backdrop-bg`          | `rgba(0, 0, 0, 0.45)`              | Backdrop                                    |
| `--vsbs-handle-bg`            | `rgba(0, 0, 0, 0.2)`               | Drag handle                                 |
| `--vsbs-shadow`               | `0 -10px 40px rgba(0, 0, 0, 0.12)` | Container shadow                            |
| `--vsbs-border-radius`        | `20px`                             | Top corner radius                           |
| `--vsbs-max-width`            | `640px`                            | Container width cap, centered               |
| `--vsbs-z-index`              | `9999`                             | Sheet stacking context                      |
| `--vsbs-snap-height`          | set at runtime                     | Current height in px                        |
| `--vsbs-snap-max-height`      | set at runtime                     | Tallest snap height in px                   |
| `--vsbs-snap-progress`        | set at runtime                     | `0` lowest … `1` tallest                    |
| `--vsbs-content-touch-action` | set at runtime                     | `pan-y`, or `none` during content expansion |

The three `--vsbs-snap-*` variables are only written when `snapPoints` is set, and update on every
drag frame, so they are safe to use in your own transitions:

```css
.my-sheet-header {
  opacity: calc(0.4 + var(--vsbs-snap-progress, 1) * 0.6);
}
```

The sheet teleports to `<body>` by default, so a wrapper class inside your app will not reach it.
Set the variables on `:root`/`html`, or point `teleport-to` at an ancestor you control and theme
that element instead.

```css
html[data-theme='dark'] {
  --vsbs-bg: #14181c;
  --vsbs-text: #e6ece9;
  --vsbs-backdrop-bg: rgb(0 0 0 / 0.6);
  --vsbs-handle-bg: rgb(255 255 255 / 0.24);
  --vsbs-shadow: 0 -10px 40px rgb(0 0 0 / 0.5);
}
```

Class names are predictable, if you need to target internals:

- Root: `.vue-spring-bottom-sheet`, with `.has-snap-points` and `.is-dragging` as state classes.
- Parts: `.vue-spring-bottom-sheet__container`, `.vue-spring-bottom-sheet__backdrop`,
  `.vue-spring-bottom-sheet__header-region`, `.vue-spring-bottom-sheet__header`,
  `.vue-spring-bottom-sheet__handle-wrapper`, `.vue-spring-bottom-sheet__handle`,
  `.vue-spring-bottom-sheet__content`, `.vue-spring-bottom-sheet__footer`.
- The container and backdrop also receive `.is-dragging` during a gesture.
- Transitions use the `vsbs-sheet` name.
