# Getting started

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

See the [sheet APIs](usage.md) for layout options and [snap points](snap-points.md) for resizing.
