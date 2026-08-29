<script setup lang="ts">
import type { BottomSheetEmits, BottomSheetProps } from './types'
import VueSpringBottomSheet from './VueSpringBottomSheet.vue'

defineOptions({
  name: 'SheetRoot',
})

const model = defineModel({ type: Boolean, default: false })

const props = withDefaults(defineProps<BottomSheetProps>(), {
  dismissible: true,
  closeOnBackdrop: true,
  closeOnEscape: true,
  canSwipeClose: true,
  expandOnContentDrag: false,
  handle: true,
  threshold: 80,
  teleportTo: 'body',
})

const emit = defineEmits<BottomSheetEmits>()
</script>

<template>
  <VueSpringBottomSheet
    v-model="model"
    v-bind="props"
    compound
    @open="emit('open')"
    @close="emit('close')"
    @drag="emit('drag', $event)"
    @drag-end="emit('dragEnd', $event)"
  >
    <slot />
  </VueSpringBottomSheet>
</template>
