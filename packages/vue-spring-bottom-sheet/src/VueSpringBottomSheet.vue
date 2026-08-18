<script setup lang="ts">
import { Drag, MultitouchPanZoom, Pointeract, PreventDefault } from 'pointeract'
import { onUnmounted, ref, useTemplateRef, watch } from 'vue'

const yourElement = useTemplateRef<HTMLElement>('yourElement')
const x = ref(0)
const y = ref(0)

let pointeract: InstanceType<typeof Pointeract> | null = null

watch(yourElement, (element, _, onCleanup) => {
  if (!element) return

  pointeract = new Pointeract({ element }, [Drag, MultitouchPanZoom, PreventDefault])
    .start()
    .on('drag', (e) => {
      x.value += e.deltaX
      y.value += e.deltaY
    })
    .on('pan', (e) => {
      x.value += e.deltaX
      y.value += e.deltaY
    })

  onCleanup(() => {
    pointeract?.dispose()
    pointeract = null
  })
})

onUnmounted(() => {
  pointeract?.dispose()
})

defineOptions({
  name: 'VueSpringBottomSheet',
})
</script>

<template>
  <div
    ref="yourElement"
    class="vue-spring-bottom-sheet"
    :style="{
      transform: `translate3d(${x}px, ${y}px, 0)`,
    }"
  ></div>
</template>

<style scoped>
.vue-spring-bottom-sheet {
  width: 100px;
  height: 100px;
  background-color: aquamarine;
  touch-action: none;
  user-select: none;
  cursor: grab;
}

.vue-spring-bottom-sheet:active {
  cursor: grabbing;
}
</style>
