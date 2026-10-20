# @douxcode/vue-spring-bottom-sheet

Vue 3 bottom sheet component library. The v4 API is currently under development.

```ts
import { Sheet, VueSpringBottomSheet } from '@douxcode/vue-spring-bottom-sheet'
import '@douxcode/vue-spring-bottom-sheet/style.css'
```

Use the compound API when you want full control over the sheet structure. `Sheet.Header` includes
the drag handle, and only `Sheet.Content` scrolls:

```vue
<Sheet v-model="isOpen">
  <Sheet.Container>
    <Sheet.Header>
      <h2>Sheet title</h2>
    </Sheet.Header>

    <Sheet.Content>
      <p>Your content here</p>
    </Sheet.Content>

    <Sheet.Footer>
      <button @click="isOpen = false">Close</button>
    </Sheet.Footer>
  </Sheet.Container>

  <Sheet.Backdrop />
</Sheet>
```

The original slot API remains available:

```vue
<VueSpringBottomSheet v-model="isOpen">
  <template #header>
    <h2>Sheet title</h2>
  </template>

  <p>Scrollable content</p>

  <template #footer>
    <button @click="isOpen = false">Close</button>
  </template>
</VueSpringBottomSheet>
```

By default, dragging inside the content only scrolls it. Set `expandOnContentDrag` to let content
drag gestures move and expand the sheet instead.

## Snap points

Use `snapPoints` to give the sheet collapsed, partial, and full-height positions. Values from
`0` to `1` are fractions of the available height, larger values are pixels, and negative values
are pixel offsets below the available height. A `0` snap closes a dismissible sheet. Set
`dismissible="false"` to keep the sheet open at its lowest visible snap point.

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
    :initial-snap="1"
    :dismissible="false"
    expand-on-content-drag
    @snap="(index) => console.log('Current snap:', index)"
  >
    <Sheet.Container>
      <Sheet.Header>
        <button @click="sheet?.snapTo(3)">Expand</button>
      </Sheet.Header>
      <Sheet.Content>Your scrollable content</Sheet.Content>
    </Sheet.Container>
  </Sheet>
</template>
```

Dragging the header resizes the sheet. With `expandOnContentDrag`, pulling the content also
resizes it until the highest snap point. At full height, the browser scrolls the content natively;
pull down from the top of the list to collapse it. Release settles at the nearest snap point,
taking swipe velocity into account. `canSwipeClose="false"` excludes the closed snap during
gestures while keeping programmatic and backdrop dismissal available.

`initialSnap` defaults to the highest point. `sheet.snapTo(index)` changes the snap, and
`sheet.currentSnap` exposes the current index (`-1` when closed or snapping is not configured).
Snap heights adapt to the sheet root's height when the viewport or an enclosing layout changes.
The same props, events, and exposed methods work with `VueSpringBottomSheet` and its slots.

For styles that follow the drag, the root exposes `--vsbs-snap-height`,
`--vsbs-snap-max-height`, and `--vsbs-snap-progress`. Progress goes from `0` at the lowest
visible point to `1` at the highest. Without `snapPoints`, the existing content-height behavior
remains unchanged.
