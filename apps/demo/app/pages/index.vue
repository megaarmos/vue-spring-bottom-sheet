<script setup lang="ts">
import { VueSpringBottomSheet } from '@douxcode/vue-spring-bottom-sheet'
</script>

<template>
  <main class="demo-page">
    <section class="demo-card">
      <p class="demo-eyebrow">Vue component workspace</p>
      <h1>Vue Spring Bottom Sheet</h1>
      <p>The package and Nuxt demo are connected. Bottom sheet behavior comes next.</p>

      <ClientOnly>
        <VueSpringBottomSheet>
          <p>Compiling component skeleton</p>
        </VueSpringBottomSheet>
      </ClientOnly>
    </section>
  </main>
</template>
