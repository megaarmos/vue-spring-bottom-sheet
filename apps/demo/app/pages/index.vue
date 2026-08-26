<script setup lang="ts">
import { VueSpringBottomSheet } from '@douxcode/vue-spring-bottom-sheet'
import { ref } from 'vue'

const isOpen = ref(false)
</script>

<template>
  <main class="demo-page">
    <section class="demo-card">
      <p class="demo-eyebrow">Vue component workspace</p>
      <h1>Vue Spring Bottom Sheet</h1>
      <p>Modern and performant bottom sheet component for Vue 3.</p>

      <button class="demo-button" @click="isOpen = true">Open Bottom Sheet</button>

      <ClientOnly>
        <VueSpringBottomSheet v-model="isOpen">
          <template #header>
            <h2 class="demo-sheet-title">Fixed header</h2>
          </template>

          <div class="demo-sheet-body">
            <p class="demo-sheet-text">
              Only this content area scrolls. The header and footer remain visible while you browse
              the sheet.
            </p>
            <ol class="demo-sheet-list">
              <li v-for="item in 12" :key="item">Scrollable content item {{ item }}</li>
            </ol>
          </div>

          <template #footer>
            <button class="demo-button demo-sheet-action" @click="isOpen = false">Close</button>
          </template>
        </VueSpringBottomSheet>
      </ClientOnly>
    </section>
  </main>
</template>
