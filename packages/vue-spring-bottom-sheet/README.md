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
