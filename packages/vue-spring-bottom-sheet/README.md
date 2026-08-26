# @douxcode/vue-spring-bottom-sheet

Vue 3 bottom sheet component library. The v4 API is currently under development.

```ts
import { VueSpringBottomSheet } from '@douxcode/vue-spring-bottom-sheet'
import '@douxcode/vue-spring-bottom-sheet/style.css'
```

Use the named slots for a header and footer that stay fixed while the default slot scrolls:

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
