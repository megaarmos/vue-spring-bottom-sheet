<script setup lang="ts">
import { Drag, Pointeract, PreventDefault, Swipe } from 'pointeract'
import { clamp } from 'remeda'
import { computed, nextTick, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { sheetContextKey } from './SheetParts'
import type { BottomSheetEmits, BottomSheetProps } from './types'
import { rubberbandIfOutOfBounds } from './utils/rubberbandIfOutOfBounds'

const model = defineModel({ type: Boolean, default: false })

const props = withDefaults(defineProps<BottomSheetProps & { compound?: boolean }>(), {
  dismissible: true,
  closeOnBackdrop: true,
  closeOnEscape: true,
  canSwipeClose: true,
  expandOnContentDrag: false,
  handle: true,
  threshold: 80,
  teleportTo: 'body',
  compound: false,
})

const emit = defineEmits<BottomSheetEmits>()

const sheetElement = ref<HTMLElement | null>(null)
const y = ref(0)
const sheetHeight = ref(0)
const isDragging = ref(false)
const swipedDown = ref(false)

const resetDrag = () => {
  y.value = 0
  sheetHeight.value = 0
  isDragging.value = false
  swipedDown.value = false
}

const close = () => {
  if (!props.dismissible && model.value) return
  model.value = false
  emit('close')
  resetDrag()
}

const onBackdropClick = () => {
  if (props.dismissible && props.closeOnBackdrop) {
    close()
  }
}

const onKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.dismissible && props.closeOnEscape && model.value) {
    close()
  }
}

const onPointerUp = () => {
  // Pointeract emits its swipe event later in the same pointerup dispatch.
  queueMicrotask(() => {
    if (!isDragging.value) return

    const dragY = Math.max(y.value, 0)
    const shouldClose =
      props.dismissible && props.canSwipeClose && (swipedDown.value || y.value > props.threshold)

    if (shouldClose) {
      close()
    } else {
      resetDrag()
    }

    emit('dragEnd', { y: dragY })
  })
}

watch(sheetElement, (element, _, onCleanup) => {
  if (!element) return

  let dragStartedInContent = false
  const onPointerDown = (event: PointerEvent) => {
    const content =
      event.target instanceof Element
        ? event.target.closest('.vue-spring-bottom-sheet__content')
        : null
    dragStartedInContent = content !== null && element.contains(content)
  }

  element.addEventListener('pointerdown', onPointerDown)

  const pointeract = new Pointeract({ element }, [Drag, Swipe, PreventDefault])
    .start()
    .on('drag', (e) => {
      if (dragStartedInContent && !props.expandOnContentDrag) return

      if (!isDragging.value) sheetHeight.value = element.offsetHeight
      isDragging.value = true

      y.value = clamp(y.value + e.deltaY, { max: sheetHeight.value })

      emit('drag', { y: Math.max(y.value, 0), deltaY: e.deltaY })
    })
    .on('swipe', (e) => {
      if (dragStartedInContent && !props.expandOnContentDrag) return

      if (e.direction.includes('down')) {
        swipedDown.value = true
      }
    })

  onCleanup(() => {
    element.removeEventListener('pointerdown', onPointerDown)
    pointeract.dispose()
  })
})

watch(model, (isOpen) => {
  resetDrag()

  if (isOpen) {
    nextTick(() => {
      emit('open')
    })
  }
})

onMounted(() => {
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
  window.removeEventListener('keydown', onKeyDown)
})

const backdropStyle = computed(() => {
  if (!isDragging.value || y.value <= 0 || !props.canSwipeClose) return {}
  const height = sheetElement.value?.offsetHeight || 300
  const progress = Math.min(y.value / height, 1)
  return {
    opacity: 1 - progress,
  }
})

const containerStyle = computed(() => {
  if (y.value < 0) {
    return {
      paddingBottom: `${rubberbandIfOutOfBounds(-y.value, -sheetHeight.value, 0, 0.25)}px`,
    }
  }
  if (y.value === 0) return {}
  const dragY = props.canSwipeClose
    ? y.value
    : rubberbandIfOutOfBounds(y.value, -sheetHeight.value, 0, 0.25)
  return {
    transform: `translate3d(0, ${dragY}px, 0)`,
  }
})

provide(sheetContextKey, {
  sheetElement,
  isDragging,
  handle: computed(() => props.handle),
  backdropStyle,
  containerStyle,
  onBackdropClick,
})

defineOptions({
  name: 'VueSpringBottomSheet',
})
</script>

<template>
  <Teleport :to="teleportTo || 'body'" :disabled="!teleportTo">
    <Transition name="vsbs-sheet">
      <div
        v-if="model"
        class="vue-spring-bottom-sheet"
        role="dialog"
        aria-modal="true"
        :style="{ '--vsbs-content-touch-action': expandOnContentDrag ? 'none' : 'pan-y' }"
      >
        <slot v-if="compound" />

        <template v-else>
          <div
            class="vue-spring-bottom-sheet__backdrop"
            :class="{ 'is-dragging': isDragging }"
            :style="backdropStyle"
            @click="onBackdropClick"
          />
          <div
            ref="sheetElement"
            class="vue-spring-bottom-sheet__container"
            :class="{ 'is-dragging': isDragging }"
            :style="containerStyle"
          >
            <div v-if="handle" class="vue-spring-bottom-sheet__handle-wrapper">
              <slot name="handle">
                <div class="vue-spring-bottom-sheet__handle" />
              </slot>
            </div>

            <div v-if="$slots.header" class="vue-spring-bottom-sheet__header">
              <slot name="header" />
            </div>

            <div class="vue-spring-bottom-sheet__content">
              <slot />
            </div>

            <div v-if="$slots.footer" class="vue-spring-bottom-sheet__footer">
              <slot name="footer" />
            </div>
          </div>
        </template>
      </div>
    </Transition>
  </Teleport>
</template>
