<script setup lang="ts">
import type { BottomSheetEmits, BottomSheetInstance, BottomSheetProps } from './types'
import { computed, ref } from 'vue'
import { sheetDefaults } from './SheetParts'
import VueSpringBottomSheet from './VueSpringBottomSheet.vue'

defineOptions({
  name: 'SheetRoot',
})

const model = defineModel({ type: Boolean, default: false })

const props = withDefaults(defineProps<BottomSheetProps>(), sheetDefaults)

const emit = defineEmits<BottomSheetEmits>()
const sheet = ref<BottomSheetInstance | null>(null)
const snapTo = (index: number): void => {
  sheet.value?.snapTo(index)
}
const currentSnap = computed(() => sheet.value?.currentSnap ?? -1)
defineExpose({ snapTo, currentSnap })
</script>

<template>
  <VueSpringBottomSheet
    ref="sheet"
    v-model="model"
    v-bind="props"
    compound
    @open="emit('open')"
    @close="emit('close')"
    @drag="emit('drag', $event)"
    @drag-end="emit('dragEnd', $event)"
    @snap="emit('snap', $event)"
  >
    <slot />
  </VueSpringBottomSheet>
</template>
