<script setup lang="ts">
import { Sheet } from '@douxcode/vue-spring-bottom-sheet'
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
        <Sheet v-model="isOpen" :expand-on-content-drag="true">
          <Sheet.Container>
            <Sheet.Header>
              <h2 class="demo-sheet-title">Compound bottom sheet</h2>
            </Sheet.Header>

            <Sheet.Content>
              <div class="demo-sheet-body">
                <p class="demo-sheet-text">
                  Only this content area scrolls. The header and footer remain visible while you
                  browse the sheet.
                </p>
                <ol class="demo-sheet-list">
                  <li v-for="item in 12" :key="item">Scrollable content item {{ item }}</li>
                </ol>
              </div>
            </Sheet.Content>

            <Sheet.Footer>
              <button class="demo-button demo-sheet-action" @click="isOpen = false">Close</button>
            </Sheet.Footer>
          </Sheet.Container>

          <Sheet.Backdrop />
        </Sheet>
      </ClientOnly>
    </section>
  </main>
</template>
