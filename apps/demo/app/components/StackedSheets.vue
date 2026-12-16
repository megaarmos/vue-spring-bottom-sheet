<script setup lang="ts">
import { Sheet } from '@douxcode/vue-spring-bottom-sheet'
import { nextTick, ref, watch } from 'vue'
import { containFocus } from '~/utils/containFocus'

const isOpen = defineModel<boolean>({ required: true })
const maxLevel = 4
const depth = ref(1)

watch(isOpen, () => {
  depth.value = 1
})

function focusLayer(level: number) {
  if (isOpen.value && depth.value === level) {
    document.getElementById(`stacked-sheet-title-${level}`)?.focus({ preventScroll: true })
  }
}

async function closeTop(level: number) {
  if (level !== depth.value) return
  if (level === 1) {
    isOpen.value = false
    return
  }
  depth.value--
  await nextTick()
  document.getElementById(`open-sheet-${level}`)?.focus({ preventScroll: true })
}
</script>

<template>
  <Sheet
    v-for="level in maxLevel"
    :key="level"
    :model-value="isOpen && level <= depth"
    :style="{ '--vsbs-z-index': 9999 + level, '--stack-depth': depth - level }"
    :inert="level < depth"
    :aria-hidden="level < depth"
    :aria-modal="level === depth"
    :aria-labelledby="`stacked-sheet-title-${level}`"
    @close="closeTop(level)"
    @open="focusLayer(level)"
  >
    <Sheet.Container class="example-sheet stacked-sheet" @keydown="containFocus">
      <Sheet.Header>
        <div class="sheet-heading">
          <h2 :id="`stacked-sheet-title-${level}`" tabindex="-1">
            Sheet {{ level }} of {{ maxLevel }}
          </h2>
        </div>
      </Sheet.Header>
      <Sheet.Content>
        <div class="stacked-actions">
          <button
            v-if="level < maxLevel"
            :id="`open-sheet-${level + 1}`"
            class="button"
            @click="depth = level + 1"
          >
            Open sheet {{ level + 1 }}
          </button>
          <button class="button button-secondary" @click="closeTop(level)">Close</button>
        </div>
      </Sheet.Content>
    </Sheet.Container>
    <Sheet.Backdrop />
  </Sheet>
</template>

<style>
.stacked-sheet {
  min-height: min(28dvh, 240px);
  transform-origin: center top;
}

[inert] > .stacked-sheet {
  transform: translateY(calc(-24px * var(--stack-depth)))
    scale(calc(1 - 0.045 * var(--stack-depth)));
}

.stacked-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  padding: 16px;
}
</style>
