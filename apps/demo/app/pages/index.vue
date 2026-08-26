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
          <div class="demo-sheet-body">
            <h2 class="demo-sheet-title">Bottom Sheet Content</h2>
            <p class="demo-sheet-text">
              This is a minimal bottom sheet. You can drag it down to dismiss, click the backdrop,
              or press Escape.
            </p>
            <button class="demo-button" @click="isOpen = false">Close</button>
          </div>
        </VueSpringBottomSheet>
      </ClientOnly>
    </section>
  </main>
</template>
