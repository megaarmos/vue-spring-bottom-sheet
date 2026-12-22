# Snap points

## How values resolve

`snapPoints` is a non-empty array of finite numbers, resolved against the sheet root's height:

| Value      | Meaning                      | Example at 800px height |
| ---------- | ---------------------------- | ----------------------- |
| `0` to `1` | Fraction of available height | `0.5` → 400px           |
| `> 1`      | Pixels                       | `300` → 300px           |
| `< 0`      | Offset below the top         | `-40` → 760px           |

Resolved heights are clamped to `0 … availableHeight`, so `-900` on a 200px viewport becomes `0`.
An empty array, `NaN`, or `Infinity` throws a `RangeError`.

## Initial snap and defaults

`initialSnap` is an index into `snapPoints` and defaults to the tallest point. A `0` entry is the
closed state: reaching it closes a dismissible sheet. With `:dismissible="false"` the sheet refuses
to close and never settles on a zero-height point, so a configuration where every point resolves to
`0` throws a `RangeError`.

`:can-swipe-close="false"` keeps the closed point out of gesture settling. Backdrop click, Escape,
and `snapTo(index)` with a zero-height point can still dismiss the sheet.

## Gestures and settling

Dragging the header resizes the sheet within its resolved heights. A non-dismissible sheet
rubber-bands against its lowest visible point rather than stopping dead; without snap points, an
upward drag stretches the container with rubber-band easing. On release the sheet settles at the
nearest snap point, with the swipe velocity projected up to ±540px, so a fast flick can land one
point further than the raw distance suggests. A multi-pointer gesture or a pointer cancel snaps
back to the current index.

## Content scroll handoff

By default, dragging inside `Sheet.Content` only scrolls it and never moves the sheet. Set
`expandOnContentDrag` to let content drags move the sheet too. With snap points and the sheet fully
expanded, the browser scrolls the list natively; a downward pull from `scrollTop === 0` collapses
the sheet instead, and an upward pull keeps scrolling.

## Programmatic control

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

`snapTo(index)` throws a `RangeError` for a non-integer or out-of-range index, including when
`snapPoints` is unset. A valid call does nothing while the sheet is closed. Moving below the
tallest point also scrolls the content back to the top. `currentSnap` is the active index, or `-1`
when the sheet is closed or `snapPoints` is unset.

## Responsive re-measure

Snap heights are recalculated when the sheet root's size changes, so fractions follow viewport and
layout changes. The active index is preserved; if the list got shorter, it is clamped to the last
entry.
