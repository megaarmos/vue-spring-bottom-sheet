<script setup lang="ts">
import type { BottomSheetEmits, BottomSheetProps } from './types'
import VueSpringBottomSheet from './VueSpringBottomSheet.vue'

defineOptions({
  name: 'SheetRoot',
})

const props = withDefaults(defineProps<BottomSheetProps>(), {
  modelValue: false,
  dismissible: true,
  closeOnBackdrop: true,
  closeOnEscape: true,
  canSwipeClose: true,
  handle: true,
  threshold: 80,
  teleportTo: 'body',
})

const emit = defineEmits<BottomSheetEmits>()
</script>

<template>
  <VueSpringBottomSheet
    v-bind="props"
    compound
    @update:model-value="emit('update:modelValue', $event)"
    @open="emit('open')"
    @close="emit('close')"
    @drag="emit('drag', $event)"
    @drag-end="emit('dragEnd', $event)"
  >
    <slot />
  </VueSpringBottomSheet>
</template>
