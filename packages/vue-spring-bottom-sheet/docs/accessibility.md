# Accessibility and behavior

## Accessibility & UX

- The root has `role="dialog"` and defaults to `aria-modal="true"`. Pass `:aria-modal="false"`
  for a non-modal sheet. The compound `Sheet.Backdrop` has `aria-hidden="true"`.
- There is no built-in `aria-labelledby` — pass it through attributes, which land on the root:
  `<Sheet aria-labelledby="sheet-title">`.
- <kbd>Escape</kbd> closes the topmost open sheet only, compared by computed `z-index` and then DOM
  order. IME composition, key repeats, and already-handled events are ignored.
- The library does **not** trap focus or move it into the sheet. The demo adds a small
  [`containFocus`](https://github.com/megaarmos/vue-spring-bottom-sheet/blob/master/apps/demo/app/utils/containFocus.ts)
  helper on the container's `keydown` that cycles <kbd>Tab</kbd> within the sheet.
- `--vsbs-content-touch-action` is `none` while `expandOnContentDrag` is active and the sheet is
  not fully expanded; without snap points that is the whole time.
- `prefers-reduced-motion: reduce` disables the sheet's transitions via a media query in
  `style.css`.
- Drags starting inside `input`, `textarea`, `select`, or a `contenteditable` element are ignored,
  so text selection and typing are unaffected.

## Behavior notes

- **Teleport and SSR.** The sheet is teleported to `body` by default and renders nothing while
  `v-model` is `false`, so a closed sheet produces no server markup. Bind `:teleport-to="false"` to
  render it in place, or pass a selector to target your own layer — the target must exist when the
  sheet opens.
- **Gestures.** Drags use `pointeract` with a single primary pointer; multi-pointer, secondary
  buttons, and pointer cancel abort the gesture. A drag starts after 5px of movement, is ignored
  when it is more horizontal than vertical, and the click that follows a drag is suppressed.
- **Scroll containment.** The container sets `touch-action: none`; the content sets `pan-y`, or
  `none` while it is being used to expand the sheet. `overscroll-behavior: contain` limits scroll
  chaining from the content. Add a page scroll lock in the app for a modal sheet.
- **Styling hooks.** `.is-dragging` is present during gestures and disables the CSS transition,
  which is how the drag stays glued to the pointer.
