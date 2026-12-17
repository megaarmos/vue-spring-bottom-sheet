<div align="center">

<img src="https://raw.githubusercontent.com/megaarmos/vue-spring-bottom-sheet/master/docs/assets/banner.svg" alt="Vue Spring Bottom Sheet" width="100%" />

# @douxcode/vue-spring-bottom-sheet

A bottom sheet for Vue 3 with snap points, native-feeling gestures, and velocity-aware settling.

[![CI](https://github.com/megaarmos/vue-spring-bottom-sheet/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/megaarmos/vue-spring-bottom-sheet/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@douxcode/vue-spring-bottom-sheet)](https://www.npmjs.com/package/@douxcode/vue-spring-bottom-sheet)
[![npm downloads](https://img.shields.io/npm/dm/@douxcode/vue-spring-bottom-sheet)](https://www.npmjs.com/package/@douxcode/vue-spring-bottom-sheet)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Vue](https://img.shields.io/badge/vue-%3E%3D3.4-42b883)](https://vuejs.org/)
[![minzip](https://img.shields.io/bundlephobia/minzip/@douxcode/vue-spring-bottom-sheet)](https://bundlephobia.com/package/@douxcode/vue-spring-bottom-sheet)

[Live demo](https://vue-spring-bottom-sheet.douxcode.com/) · [Source](https://github.com/megaarmos/vue-spring-bottom-sheet) · [Issues](https://github.com/megaarmos/vue-spring-bottom-sheet/issues)

</div>

## Introduction

`@douxcode/vue-spring-bottom-sheet` renders a fixed panel that can rest at several heights, be
dragged with a finger or a mouse, and hand the gesture back to the browser when the content should
scroll instead. Snap heights are plain numbers — fractions of the viewport, pixels, or offsets —
and the sheet picks the nearest one on release, nudged by swipe velocity.

It is a thin, typed layer over `pointeract` gestures and a small DOM tree you can restyle, not a
full dialog stack: ten props, five events, two exposed members, and no focus trap to undo.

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
  and `dismissible="false"` pins the sheet open without disabling `snapTo`.
- **Two APIs, one engine.** Compound `Sheet.*` parts for structure, slot-based
  `VueSpringBottomSheet` for simple layouts. Same props, events, and exposed methods.

## Table of contents

- [Installation](#installation)
- [Quick start](#quick-start)
- [Compound API](#compound-api)
- [Slot API](#slot-api)
- [Snap points](#snap-points)
  - [How values resolve](#how-values-resolve)
  - [Initial snap and defaults](#initial-snap-and-defaults)
  - [Gestures and settling](#gestures-and-settling)
  - [Content scroll handoff](#content-scroll-handoff)
  - [Programmatic control](#programmatic-control)
  - [Responsive re-measure](#responsive-re-measure)
- [Props](#props)
- [Events](#events)
- [Exposed instance](#exposed-instance)
- [Theming](#theming)
- [Accessibility & UX](#accessibility--ux)
- [Behavior notes](#behavior-notes)
- [TypeScript](#typescript)
- [Development](#development)
- [Acknowledgements](#acknowledgements)
- [License](#license)

## Installation

```bash
bun add @douxcode/vue-spring-bottom-sheet
```

```bash
npm install @douxcode/vue-spring-bottom-sheet
```

```bash
pnpm add @douxcode/vue-spring-bottom-sheet
```

```bash
yarn add @douxcode/vue-spring-bottom-sheet
```

Import the stylesheet once, next to your app entry:

```ts
import '@douxcode/vue-spring-bottom-sheet/style.css'
```

Vue `>=3.4` is a peer dependency. The only runtime dependency is `pointeract`.

## Quick start

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VueSpringBottomSheet } from '@douxcode/vue-spring-bottom-sheet'

const isOpen = ref(false)
</script>

<template>
  <button type="button" @click="isOpen = true">Open filters</button>

  <VueSpringBottomSheet v-model="isOpen" :snap-points="[0.4, 1]">
    <template #header>
      <h2>Filters</h2>
    </template>

    <p>Scrollable content goes here.</p>

    <template #footer>
      <button type="button" @click="isOpen = false">Done</button>
    </template>
  </VueSpringBottomSheet>
</template>
```

The sheet renders nothing until `v-model` becomes `true`. Remember the `style.css` import from
[Installation](#installation) — without it the sheet has no layout, backdrop, or transitions.

## Compound API

Use `Sheet` with its parts when you want control over the internal structure. `Sheet.Header`
renders the drag handle, and only `Sheet.Content` scrolls:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Sheet } from '@douxcode/vue-spring-bottom-sheet'

const isOpen = ref(false)
</script>

<template>
  <Sheet v-model="isOpen" :snap-points="[0, 0.5, 1]">
    <Sheet.Container>
      <Sheet.Header>
        <h2>Sheet title</h2>
      </Sheet.Header>

      <Sheet.Content>
        <p>Your content here</p>
      </Sheet.Content>

      <Sheet.Footer>
        <button type="button" @click="isOpen = false">Close</button>
      </Sheet.Footer>
    </Sheet.Container>

    <Sheet.Backdrop />
  </Sheet>
</template>
```

Only `Sheet.Content` scrolls because the container is a `flex` column with `overflow: hidden`,
while the content is the only child with `overflow-y: auto` and `min-height: 0`. Header and footer
are `flex: 0 0 auto`, so they keep their size at every snap height. When snap points are set, the
content's overflow is `hidden` until the sheet is fully expanded, so the sheet's own gesture wins
while it is partially open.

`Sheet.Backdrop` is not implicit — add it for the dim layer and for backdrop-click dismissal.
Parts must be rendered inside `<Sheet>`, in the order you want. `Sheet.Header` also accepts a
`#handle` slot to replace the default grabber.

## Slot API

`VueSpringBottomSheet` renders the same structure from slots:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VueSpringBottomSheet } from '@douxcode/vue-spring-bottom-sheet'

const isOpen = ref(true)
</script>

<template>
  <VueSpringBottomSheet v-model="isOpen" :handle="false">
    <template #header>
      <h2>Sheet title</h2>
    </template>

    <p>Scrollable content</p>

    <template #footer>
      <button type="button" @click="isOpen = false">Close</button>
    </template>
  </VueSpringBottomSheet>
</template>
```

Slots: `header`, default (content), `footer`, and `handle` (replaces the grabber). Bind
`:handle="false"` to drop the grabber entirely.

## Snap points

### How values resolve

`snapPoints` is a non-empty array of finite numbers, resolved against the sheet root's height:

| Value      | Meaning                      | Example at 800px height |
| ---------- | ---------------------------- | ----------------------- |
| `0` to `1` | Fraction of available height | `0.5` → 400px           |
| `> 1`      | Pixels                       | `300` → 300px           |
| `< 0`      | Offset below the top         | `-40` → 760px           |

Resolved heights are clamped to `0 … availableHeight`, so `-900` on a 200px viewport becomes `0`.
An empty array, `NaN`, or `Infinity` throws a `RangeError`.

### Initial snap and defaults

`initialSnap` is an index into `snapPoints` and defaults to the tallest point. A `0` entry is the
closed state: reaching it closes a dismissible sheet. With `dismissible="false"` the sheet refuses
to close and never settles on a zero-height point, so a configuration where every point resolves to
`0` throws a `RangeError`.

`canSwipeClose="false"` keeps the closed point out of gesture settling while backdrop click,
Escape, and `snapTo(0)` still dismiss.

### Gestures and settling

Dragging the header resizes the sheet within its resolved heights. A non-dismissible sheet
rubber-bands against its lowest visible point rather than stopping dead; without snap points, an
upward drag stretches the container with rubber-band easing. On release the sheet settles at the
nearest snap point, with the swipe velocity projected up to ±540px, so a fast flick can land one
point further than the raw distance suggests. A multi-pointer gesture or a pointer cancel snaps
back to the current index.

### Content scroll handoff

By default, dragging inside `Sheet.Content` only scrolls it and never moves the sheet. Set
`expandOnContentDrag` to let content drags move the sheet too. With snap points and the sheet fully
expanded, the browser scrolls the list natively; a downward pull from `scrollTop === 0` collapses
the sheet instead, and an upward pull keeps scrolling.

### Programmatic control

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Sheet, type BottomSheetInstance } from '@douxcode/vue-spring-bottom-sheet'

const isOpen = ref(true)
const sheet = ref<BottomSheetInstance | null>(null)
</script>

<template>
  <Sheet
    ref="sheet"
    v-model="isOpen"
    :snap-points="[0, 80, 0.5, 1]"
    :initial-snap="2"
    :dismissible="false"
    expand-on-content-drag
    @snap="(index) => console.log('Current snap:', index)"
  >
    <Sheet.Container>
      <Sheet.Header>
        <button type="button" @click="sheet?.snapTo(3)">Expand</button>
      </Sheet.Header>
      <Sheet.Content>Your scrollable content</Sheet.Content>
    </Sheet.Container>
    <Sheet.Backdrop />
  </Sheet>
</template>
```

`snapTo(index)` throws a `RangeError` for a non-integer or out-of-range index — including when
`snapPoints` is not configured — and does nothing while the sheet is closed. Moving below the
tallest point also scrolls the content back to the top. `currentSnap` is the active index, or `-1`
when the sheet is closed or `snapPoints` is not set.

### Responsive re-measure

Snap heights are recalculated when the sheet root's size changes, so fractions follow viewport and
layout changes. The active index is preserved; if the list got shorter, it is clamped to the last
entry.

## Props

All props are available on both `Sheet` and `VueSpringBottomSheet`.

| Prop                  | Type                | Default       | Description                                                    |
| --------------------- | ------------------- | ------------- | -------------------------------------------------------------- |
| `dismissible`         | `boolean`           | `true`        | Allow the sheet to close itself.                               |
| `closeOnBackdrop`     | `boolean`           | `true`        | Close when the backdrop is clicked.                            |
| `closeOnEscape`       | `boolean`           | `true`        | Close on <kbd>Escape</kbd> when this sheet is the topmost one. |
| `canSwipeClose`       | `boolean`           | `true`        | Allow gestures to settle on the closed snap point.             |
| `expandOnContentDrag` | `boolean`           | `false`       | Let drags that start in the content move the sheet.            |
| `snapPoints`          | `readonly number[]` | `undefined`   | Visible heights: fractions, pixels, or negative offsets.       |
| `initialSnap`         | `number`            | tallest point | Index in `snapPoints` used when the sheet opens.               |
| `handle`              | `boolean`           | `true`        | Render the drag handle above the header.                       |
| `threshold`           | `number`            | `80`          | Pixels of downward drag that dismiss without snap points.      |
| `teleportTo`          | `string \| false`   | `'body'`      | Teleport target selector; `false` renders the sheet in place.  |

`threshold` only applies when `snapPoints` is unset — with snap points, settling is decided by the
nearest point. Other attributes and listeners fall through to the sheet root, which is where you can
put `aria-labelledby`, `class`, and `data-*` attributes.

## Events

| Event     | Payload                   | Fires when                                                        |
| --------- | ------------------------- | ----------------------------------------------------------------- |
| `open`    | —                         | The sheet opens and has mounted.                                  |
| `close`   | —                         | The sheet closes itself: backdrop, Escape, swipe, or `snapTo(0)`. |
| `drag`    | `BottomSheetDragEvent`    | Every pointer move while dragging.                                |
| `dragEnd` | `BottomSheetDragEndEvent` | On release; with snap points, after `snap` commits the target.    |
| `snap`    | `number`                  | The active snap index changes, including the initial snap.        |

```ts
interface BottomSheetDragEvent {
  y: number
  deltaY: number
  height?: number
  progress?: number
}

interface BottomSheetDragEndEvent {
  y: number
}
```

With `snapPoints`, `drag` also carries `height` (current pixel height) and `progress` (`0` at the
lowest visible point, `1` at the tallest). `y` is the distance below the tallest snap while
dragging with snap points, and the downward offset in pixels otherwise. `dragEnd.y` is the release
position, not the settled one. Setting `v-model` to `false` from your own code does not emit
`close`; the event is reserved for dismissals the sheet performs.

## Exposed instance

| Member        | Type                      | Description                                 |
| ------------- | ------------------------- | ------------------------------------------- |
| `snapTo`      | `(index: number) => void` | Move to a snap index.                       |
| `currentSnap` | `number` (readonly)       | Active index, or `-1` when closed or unset. |

## Theming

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

## Accessibility & UX

- The root element is `role="dialog"` with `aria-modal="true"`; in the compound API,
  `Sheet.Backdrop` is `aria-hidden`. The slot API's built-in backdrop is not.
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
  `none` while it is being used to expand the sheet. `overscroll-behavior: contain` keeps the page
  behind the sheet still.
- **Styling hooks.** `.is-dragging` is present during gestures and disables the CSS transition,
  which is how the drag stays glued to the pointer.

## TypeScript

Everything is typed and shipped with the package:

```ts
import {
  Sheet,
  VueSpringBottomSheet,
  type BottomSheetProps,
  type BottomSheetInstance,
  type BottomSheetEmits,
  type BottomSheetDragEvent,
  type BottomSheetDragEndEvent,
} from '@douxcode/vue-spring-bottom-sheet'
```

`BottomSheetProps` and `BottomSheetEmits` describe the component contract; `BottomSheetInstance` is
the shape of the exposed ref. The `Sheet` export is the compound root, with `Sheet.Backdrop`,
`Sheet.Container`, `Sheet.Content`, `Sheet.Footer`, and `Sheet.Header` attached.

## Development

The library lives in a Bun + Turbo monorepo next to the Nuxt demo. From the repository root:

```bash
bun install
bun run dev     # build the library, then run Nuxt and the library watch
bun run check   # format, lint, test, typecheck, build
```

Setup, workspace layout, and commit conventions are covered by
[CONTRIBUTING.md](https://github.com/megaarmos/vue-spring-bottom-sheet/blob/master/CONTRIBUTING.md),
[AGENTS.md](https://github.com/megaarmos/vue-spring-bottom-sheet/blob/master/AGENTS.md), and the
[root README](https://github.com/megaarmos/vue-spring-bottom-sheet#readme). After editing `src`,
rebuild the library — the demo reads `dist`, not the sources.

## Acknowledgements

The demo in `apps/demo` adapts the interactive example gallery from
[React Modal Sheet](https://github.com/Temzasse/react-modal-sheet) by Teemu Taskula (Temzasse),
used under the MIT license. The
[stacked sheets example](https://temzasse.github.io/react-modal-sheet/examples/stacked-sheets/) is
the reference for the multi-sheet flow. Attribution and the upstream license live in
[`apps/demo/public/examples`](https://github.com/megaarmos/vue-spring-bottom-sheet/tree/master/apps/demo/public/examples).

## License

MIT. See [LICENSE](./LICENSE).
