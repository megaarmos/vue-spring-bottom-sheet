# Sheet APIs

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
