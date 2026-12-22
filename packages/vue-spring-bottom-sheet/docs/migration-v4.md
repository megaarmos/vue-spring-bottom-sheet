# Migrating from v3 to v4

## Imports and open state

Update your app to Vue `>=3.4`. Switch from the default `BottomSheet` import to the named
`VueSpringBottomSheet` export, and replace `/dist/style.css` with `/style.css`. The slot component
still accepts `#header`, default content, and `#footer`. The package serves an ES module and no
longer declares a separate `require` export condition.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VueSpringBottomSheet as BottomSheet } from '@douxcode/vue-spring-bottom-sheet'
import '@douxcode/vue-spring-bottom-sheet/style.css'

const isOpen = ref(false)
</script>

<template>
  <button type="button" @click="isOpen = true">Open filters</button>
  <BottomSheet v-model="isOpen" aria-labelledby="filter-title">
    <template #header>
      <h2 id="filter-title">Filters</h2>
    </template>
    <p>Filter options go here.</p>
    <template #footer>
      <button type="button" @click="isOpen = false">Done</button>
    </template>
  </BottomSheet>
</template>
```

This example shows imports and model binding. For a modal sheet, also [manage focus and page
scrolling](#backdrop-focus-and-scrolling).

Replace `sheet.open()` and `sheet.close()` with writes to the model. If you previously awaited
`open()` before accessing the sheet's DOM, use `@open` instead. `forceMount` was removed, so keep
any form state that must survive closing in the parent. `teleportTo` still defaults to `body`,
but accepts a selector string or `false` for inline rendering. Replace element references with
selectors, and ensure the target exists when the sheet mounts because `teleportDefer` was removed.
An initially closed sheet can render on the server. If the sheet must start open, keep a client-only
boundary when teleporting to `body`, or render it inline with `:teleport-to="false"`.

The explicit `:model-value` and `@update:model-value` binding pair still works. If you type a
wrapper's props, declare `modelValue` separately from `BottomSheetProps`. Use `BottomSheetInstance`
for refs that call `snapTo` or read `currentSnap`.

## Snap points and gestures

- Convert percentage strings such as `'50%'` to fractions such as `0.5`. Values above `1` are
  pixels, `1` now means full height, and negative numbers are offsets from the top. Fractions
  are measured against the sheet root, which can differ from the viewport in a custom layout.
  Omit `snapPoints` for a content-sized sheet without snap indices or events. An empty array
  is invalid.
- Rename `initialSnapPoint` to `initialSnap`. Both take an index. V3 opened at the shortest point
  by default and v4 opens at the tallest. Set the index explicitly to preserve the opening height.
  An invalid `initialSnap` now throws a `RangeError` when the sheet opens.
- Rename `snapToPoint(index)` to `snapTo(index)`. Call it on an open sheet with configured snap
  points. Invalid indices now throw `RangeError` even while closed. Read `currentSnap` for the
  active index.
- Include a `0` height among explicit snap points to preserve swipe-to-close. Adding it at the end
  preserves existing snap indices. Without explicit snap points, replace a pixel
  `swipeCloseThreshold` with `threshold`. The default changed from half the sheet height to `80`
  pixels. To preserve a percentage threshold, calculate its pixel value from the sheet height in
  the app. A downward swipe can dismiss before the distance threshold. With snap points, release
  selects a point using height and velocity and can skip an intermediate point.
- Set `expandOnContentDrag` explicitly if dragging the content should move the sheet. Its default
  changed from `true` to `false`. Without snap points, leave it off to keep native touch scrolling.
  With snap points, content scrolls only at the tallest point while the sheet is idle, and
  snapping lower resets content to the top. Give users a handle or control to expand the sheet.
- `data-vsbs-no-drag` was removed. V4 ignores drags that start in inputs, textareas, selects,
  and editable elements throughout the panel. For a custom widget, replace the old attribute
  with `@pointerdown.stop` on its DOM drag surface, or keep the listener if it already has one.
  This keeps the event from reaching the sheet's drag listener. Native touch behavior still follows
  the area's CSS `touch-action`.

## Events

| V3 listener                          | V4 migration                                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `opening-started`, `closing-started` | Observe `v-model` for open and close requests.                                                                            |
| `opened`                             | Use `open` when you need the mounted DOM. It fires before the opening transition finishes.                                |
| `closed`                             | Observe the model for every close. Use your own transition completion handler if you need the animation to have finished. |
| `dragging-up`, `dragging-down`       | Use `drag` with `deltaY` (negative up, positive down), and `drag-end` for release or gesture cancellation.                |
| `snapped`                            | Use `snap` for active-index changes, including the initial snap. It fires when the index is committed.                    |
| `instinctHeight`                     | Use `ResizeObserver` on the content whose natural height you need.                                                        |

`close` fires for dismissals initiated by the sheet, including snapping to a zero-height point.
Watch the model to catch parent-initiated closes as well. `open`, `close`, and `snap` do not wait
for CSS transitions to finish. If you track drag state, also clear it when the model closes.

## Backdrop, focus, and scrolling

- Rename `canBackdropClose` to `closeOnBackdrop`. Use `closeOnEscape` and `canSwipeClose` to
  control those gestures independently, or `:dismissible="false"` to stop all sheet-initiated
  dismissal while keeping the model under app control. Escape targets only the topmost sheet.
  If that sheet disables Escape dismissal, sheets below it stay open too. Setting
  `:close-on-backdrop="false"` leaves the backdrop in place and disables click dismissal.
- `blocking` was removed. For a sheet that used `:blocking="false"` in v3, use the
  [non-modal example](#non-modal-sheet-with-a-clickable-background). Set `:close-on-escape="false"`
  to preserve v3's Escape behavior and `:dismissible="false"` only for a panel that should stay
  open through all dismissal gestures.
- For a modal sheet, manage focus entry, containment, and restoration in the app, block
  interaction with background content, and lock page scrolling while the model is open. V4
  provides dialog semantics and local overscroll containment. Give the dialog a name with
  `aria-labelledby` or `aria-label`, and add `tabindex="-1"` if you focus the dialog itself.
  If your focus trap needs to pause for menus or comboboxes, manage that in your app as well.
- V3's virtual-keyboard inset and blur-on-drag behavior were removed. If a form depended on them,
  use the visual viewport's height and top offset to resize and position the sheet in your app. If
  the form uses snap points, expand it on focus so the content can scroll, then scroll the focused
  field into view after the layout updates. Test this with an on-screen keyboard. The
  [keyboard example](https://vue-spring-bottom-sheet.vercel.app/?example=avoid-keyboard) shows this pattern.

### Non-modal sheet with a clickable background

Use the compound API and omit `Sheet.Backdrop`. Set `:aria-modal="false"` for assistive
technology. The root still covers the viewport, so set pointer events on this sheet to let
clicks and taps reach the page outside the panel. The
[Travel planner demo](https://vue-spring-bottom-sheet.vercel.app/?example=travel-planner) uses this
pattern to keep the page interactive while the itinerary stays open.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Sheet } from '@douxcode/vue-spring-bottom-sheet'
import '@douxcode/vue-spring-bottom-sheet/style.css'

const isOpen = ref(false)
</script>

<template>
  <button type="button" @click="isOpen = !isOpen">Toggle filters</button>
  <Sheet
    v-model="isOpen"
    class="catalog-sheet-layer"
    :close-on-escape="false"
    :aria-modal="false"
    aria-label="Catalog filters"
  >
    <Sheet.Container class="catalog-sheet-panel">
      <Sheet.Content>Filter controls</Sheet.Content>
    </Sheet.Container>
  </Sheet>
</template>

<style>
.vue-spring-bottom-sheet.catalog-sheet-layer {
  pointer-events: none;
}

.catalog-sheet-panel {
  pointer-events: auto;
}
</style>
```

## CSS and layout

Move `headerClass`, `contentClass`, and `footerClass` to classes on the corresponding compound
parts, or style the slot component's rendered regions with CSS. A class on `Sheet.Header` lands
on the wrapper around the grabber and header. A class on the sheet itself lands on the full-screen
root. If you hid the v3 grabber with CSS, use `:handle="false"` in v4. The `duration` prop and
`--vsbs-duration` CSS variable were removed. Customize transition timing in CSS if you supplied a
custom duration, and preserve reduced-motion behavior.

| V3 styling hook                                                        | V4 styling hook                                                                                                    |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `[data-vsbs-sheet]`                                                    | `.vue-spring-bottom-sheet__container` for the panel, `.vue-spring-bottom-sheet` for the overlay and stacking order |
| `[data-vsbs-scroll]`, `[data-vsbs-content]`                            | `.vue-spring-bottom-sheet__content`, which now owns scrolling                                                      |
| `[data-vsbs-header]`, `[data-vsbs-footer]`, `[data-vsbs-backdrop]`     | `.vue-spring-bottom-sheet__header`, `__footer`, `__backdrop` (same prefix)                                         |
| `[data-vsbs-header]::before`                                           | `.vue-spring-bottom-sheet__handle` or the `#handle` slot                                                           |
| `[data-vsbs-sheet-show]`, `[data-vsbs-shadow]`                         | Use the model for visibility and `--vsbs-shadow` for the panel shadow                                              |
| `--vsbs-background`, `--vsbs-handle-background`                        | `--vsbs-bg`, `--vsbs-handle-bg`                                                                                    |
| `--vsbs-shadow-color`                                                  | `--vsbs-shadow`, which takes a complete `box-shadow` value                                                         |
| `--vsbs-padding-x`, `--vsbs-border-color`, `--vsbs-outer-border-color` | Set padding and borders on the parts in CSS                                                                        |

The backdrop color, border radius, and max-width variable names still work. Check the new defaults
and the `vsbs-sheet` transition classes in [Theming](theming.md). Set `--vsbs-text` along with
`--vsbs-bg` for a dark theme, and use `--vsbs-z-index` to coordinate stacking with other overlays.
Header, content, and footer padding and handle spacing changed in v4. Check that controls still
fit at short snap heights. V4's content region uses normal block flow, so add your own grid styles
if your content relied on v3's grid layout.
