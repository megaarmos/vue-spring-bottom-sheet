<script setup lang="ts">
import { Drag, Pointeract, Swipe } from 'pointeract'
import { clamp } from 'remeda'
import { computed, nextTick, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import type { VNode } from 'vue'
import { sheetContextKey } from './SheetParts'
import type { BottomSheetEmits, BottomSheetProps } from './types'
import { rubberbandIfOutOfBounds } from './utils/rubberbandIfOutOfBounds'
import { nearestSnapPoint, resolveSnapPoints } from './utils/snapPoints'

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
defineSlots<{
  default?: () => VNode[]
  header?: () => VNode[]
  handle?: () => VNode[]
  footer?: () => VNode[]
}>()

const sheetElement = ref<HTMLElement | null>(null)
const rootElement = ref<HTMLElement | null>(null)
const availableHeight = ref(0)
const snapHeight = ref(0)
const snapIndex = ref(-1)
const hasSnapPoints = computed(() => props.snapPoints !== undefined)
const resolvedSnapPoints = computed(() =>
  props.snapPoints === undefined ? [] : resolveSnapPoints(props.snapPoints, availableHeight.value),
)
const maxSnapHeight = computed(() => Math.max(0, ...resolvedSnapPoints.value))
const minSnapHeight = computed(() =>
  Math.min(...resolvedSnapPoints.value.filter((height) => height > 0)),
)
const isExpanded = computed(() => snapHeight.value >= maxSnapHeight.value - 1)
const snapProgress = computed(() => {
  const range = maxSnapHeight.value - minSnapHeight.value
  return range > 0 ? Math.max(0, Math.min((snapHeight.value - minSnapHeight.value) / range, 1)) : 1
})
const currentSnap = computed(() => snapIndex.value)
const dragOffset = ref(0)
const sheetHeight = ref(0)
const isDragging = ref(false)
const swipedDown = ref(false)

const resetDrag = () => {
  dragOffset.value = 0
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

const snapTo = (index: number) => {
  if (!Number.isInteger(index) || index < 0 || index >= resolvedSnapPoints.value.length) {
    throw new RangeError('snapTo index must refer to an entry in snapPoints.')
  }
  if (!model.value) return
  const height = resolvedSnapPoints.value[index]!
  if (height === 0 && !props.dismissible) return
  if (index !== snapIndex.value) {
    snapIndex.value = index
    emit('snap', index)
  }
  if (height === 0) {
    close()
    return
  }
  snapHeight.value = height
  isDragging.value = false
  if (height < maxSnapHeight.value) {
    sheetElement.value?.querySelectorAll('.vue-spring-bottom-sheet__content').forEach((content) => {
      content.scrollTop = 0
    })
  }
}

watch(rootElement, (element, _, onCleanup) => {
  if (!element) return
  const measure = () => {
    availableHeight.value = element.clientHeight
  }
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(element)
  onCleanup(() => observer.disconnect())
})

watch(
  [model, resolvedSnapPoints],
  ([open, points]) => {
    if (!open) {
      snapIndex.value = -1
      return
    }
    if (!hasSnapPoints.value) {
      snapIndex.value = -1
      return
    }
    if (availableHeight.value === 0) return
    if (!props.dismissible && maxSnapHeight.value === 0) {
      throw new RangeError('A non-dismissible sheet needs at least one visible snap point.')
    }
    const initial = props.initialSnap ?? points.indexOf(maxSnapHeight.value)
    snapTo(snapIndex.value === -1 ? initial : Math.min(snapIndex.value, points.length - 1))
  },
  { flush: 'post' },
)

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
  if (hasSnapPoints.value) return
  // Pointeract emits its swipe event later in the same pointerup dispatch.
  queueMicrotask(() => {
    if (!isDragging.value) return

    const dragY = Math.max(dragOffset.value, 0)
    const shouldClose =
      props.dismissible &&
      props.canSwipeClose &&
      (swipedDown.value || dragOffset.value > props.threshold)

    if (shouldClose) {
      close()
    } else {
      resetDrag()
    }

    emit('dragEnd', { y: dragY })
  })
}

watch([sheetElement, hasSnapPoints], ([element, snapping], _, onCleanup) => {
  if (!element) return

  if (snapping) {
    type Gesture = {
      x: number
      y: number
      height: number
      lastY: number
      time: number
      velocity: number
      content: Element | null
      mode: 'pending' | 'drag' | 'scroll'
    }
    let gesture: Gesture | null = null
    let pointerId: number | null = null
    let touchId: number | null = null
    let blockClick = false

    const start = (x: number, y: number, target: EventTarget | null) => {
      blockClick = false
      gesture = null
      if (
        !(target instanceof Element) ||
        target.closest('input, textarea, select, [contenteditable="true"]')
      )
        return
      const content = target.closest('.vue-spring-bottom-sheet__content')
      if (content && !props.expandOnContentDrag) return
      gesture = {
        x,
        y,
        height: element.getBoundingClientRect().height,
        lastY: y,
        time: performance.now(),
        velocity: 0,
        content,
        mode: 'pending',
      }
    }
    const move = (x: number, y: number, event: Event) => {
      if (!gesture || !model.value) return
      const deltaY = y - gesture.y
      if (gesture.mode === 'pending') {
        if (Math.max(Math.abs(x - gesture.x), Math.abs(deltaY)) < 5) return
        // Let the browser own horizontal gestures and native scrolling in an expanded sheet.
        if (
          Math.abs(x - gesture.x) > Math.abs(deltaY) ||
          (gesture.content &&
            gesture.height >= maxSnapHeight.value - 1 &&
            (gesture.content.scrollTop > 0 || deltaY < 0))
        ) {
          gesture.mode = 'scroll'
        } else {
          gesture.mode = 'drag'
          isDragging.value = true
        }
      }
      if (gesture.mode !== 'drag') return
      if (event.cancelable) event.preventDefault()
      const now = performance.now()
      const pointerDeltaY = y - gesture.lastY
      const elapsed = now - gesture.time
      if (elapsed > 0) gesture.velocity = (gesture.lastY - y) / elapsed
      gesture.lastY = y
      gesture.time = now
      const minHeight = props.dismissible && props.canSwipeClose ? 0 : minSnapHeight.value
      snapHeight.value = Math.max(
        0,
        Math.min(
          maxSnapHeight.value,
          rubberbandIfOutOfBounds(gesture.height - deltaY, minHeight, maxSnapHeight.value, 0.15),
        ),
      )
      emit('drag', {
        y: maxSnapHeight.value - snapHeight.value,
        deltaY: pointerDeltaY,
        height: snapHeight.value,
        progress: snapProgress.value,
      })
    }
    const end = (cancelled = false) => {
      if (gesture?.mode === 'drag' && model.value) {
        const dragY = maxSnapHeight.value - snapHeight.value
        const velocity = cancelled || performance.now() - gesture.time > 100 ? 0 : gesture.velocity
        const index = nearestSnapPoint(
          resolvedSnapPoints.value,
          snapHeight.value,
          velocity,
          props.dismissible && props.canSwipeClose,
        )
        blockClick = true
        snapTo(index)
        emit('dragEnd', { y: dragY })
      }
      isDragging.value = false
      gesture = null
      pointerId = null
      touchId = null
    }
    const pointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.button !== 0 || !event.isPrimary) return
      pointerId = event.pointerId
      start(event.clientX, event.clientY, event.target)
    }
    const pointerMove = (event: PointerEvent) => {
      if (event.pointerId === pointerId) move(event.clientX, event.clientY, event)
    }
    const pointerUp = (event: PointerEvent) => {
      if (event.pointerId === pointerId) end(event.type === 'pointercancel')
    }
    const touchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        end(true)
        return
      }
      const touch = event.touches[0]!
      touchId = touch.identifier
      start(touch.clientX, touch.clientY, event.target)
    }
    const touchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        end(true)
        return
      }
      const touch = Array.from(event.touches).find((item) => item.identifier === touchId)
      if (touch) move(touch.clientX, touch.clientY, event)
    }
    const touchEnd = (event: TouchEvent) => {
      if (Array.from(event.changedTouches).some((touch) => touch.identifier === touchId))
        end(event.type === 'touchcancel')
    }
    const cancel = () => end(true)
    const click = (event: MouseEvent) => {
      if (!blockClick || event.detail === 0) return
      event.preventDefault()
      event.stopPropagation()
      blockClick = false
    }
    element.addEventListener('pointerdown', pointerDown)
    element.addEventListener('touchstart', touchStart, { passive: true })
    element.addEventListener('click', click, true)
    window.addEventListener('pointermove', pointerMove, { passive: false })
    window.addEventListener('pointerup', pointerUp)
    window.addEventListener('pointercancel', pointerUp)
    window.addEventListener('touchmove', touchMove, { passive: false })
    window.addEventListener('touchend', touchEnd)
    window.addEventListener('touchcancel', touchEnd)
    window.addEventListener('blur', cancel)
    onCleanup(() => {
      gesture = null
      isDragging.value = false
      element.removeEventListener('pointerdown', pointerDown)
      element.removeEventListener('touchstart', touchStart)
      element.removeEventListener('click', click, true)
      window.removeEventListener('pointermove', pointerMove)
      window.removeEventListener('pointerup', pointerUp)
      window.removeEventListener('pointercancel', pointerUp)
      window.removeEventListener('touchmove', touchMove)
      window.removeEventListener('touchend', touchEnd)
      window.removeEventListener('touchcancel', touchEnd)
      window.removeEventListener('blur', cancel)
    })
    return
  }

  let dragStartedInContent = false
  const onPointerDown = (event: PointerEvent) => {
    const content =
      event.target instanceof Element
        ? event.target.closest('.vue-spring-bottom-sheet__content')
        : null
    dragStartedInContent = content !== null && element.contains(content)
  }

  element.addEventListener('pointerdown', onPointerDown)

  const pointeract = new Pointeract({ element }, [Drag, Swipe])
    .start()
    .on('drag', (e) => {
      if (dragStartedInContent && !props.expandOnContentDrag) return

      if (!isDragging.value) sheetHeight.value = element.offsetHeight
      isDragging.value = true

      dragOffset.value = clamp(dragOffset.value + e.deltaY, { max: sheetHeight.value })

      emit('drag', { y: Math.max(dragOffset.value, 0), deltaY: e.deltaY })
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

watch(
  model,
  (isOpen) => {
    resetDrag()

    if (isOpen) {
      nextTick(() => {
        if (model.value) emit('open')
      })
    }
  },
  { immediate: true },
)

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
  if (hasSnapPoints.value && maxSnapHeight.value > 0) {
    return { opacity: Math.max(0, Math.min(snapHeight.value / maxSnapHeight.value, 1)) }
  }
  if (!isDragging.value || dragOffset.value <= 0 || !props.canSwipeClose) return {}
  const height = sheetElement.value?.offsetHeight || 300
  const progress = Math.min(dragOffset.value / height, 1)
  return {
    opacity: 1 - progress,
  }
})

const containerStyle = computed(() => {
  if (hasSnapPoints.value) {
    return { height: `${snapHeight.value}px`, maxHeight: '100%' }
  }
  if (dragOffset.value < 0) {
    return {
      paddingBottom: `${rubberbandIfOutOfBounds(-dragOffset.value, -sheetHeight.value, 0, 0.25)}px`,
    }
  }
  if (dragOffset.value === 0) return {}
  const dragY = props.canSwipeClose
    ? dragOffset.value
    : rubberbandIfOutOfBounds(dragOffset.value, -sheetHeight.value, 0, 0.25)
  return {
    transform: `translate3d(0, ${dragY}px, 0)`,
  }
})

const contentStyle = computed(() =>
  hasSnapPoints.value
    ? { overflowY: isExpanded.value && !isDragging.value ? ('auto' as const) : ('hidden' as const) }
    : {},
)
const rootStyle = computed(() => ({
  '--vsbs-content-touch-action': hasSnapPoints.value
    ? props.expandOnContentDrag && !isExpanded.value
      ? 'none'
      : 'pan-y'
    : props.expandOnContentDrag
      ? 'none'
      : 'pan-y',
  ...(hasSnapPoints.value
    ? {
        '--vsbs-snap-height': `${snapHeight.value}px`,
        '--vsbs-snap-max-height': `${maxSnapHeight.value}px`,
        '--vsbs-snap-progress': snapProgress.value,
      }
    : {}),
}))

provide(sheetContextKey, {
  sheetElement,
  isDragging,
  handle: computed(() => props.handle),
  backdropStyle,
  containerStyle,
  contentStyle,
  onBackdropClick,
})

defineExpose({ snapTo, currentSnap })

defineOptions({
  name: 'VueSpringBottomSheet',
  inheritAttrs: false,
})
</script>

<template>
  <Teleport :to="teleportTo || 'body'" :disabled="!teleportTo">
    <Transition name="vsbs-sheet">
      <div
        v-if="model"
        ref="rootElement"
        class="vue-spring-bottom-sheet"
        :class="{ 'has-snap-points': hasSnapPoints, 'is-dragging': isDragging }"
        role="dialog"
        aria-modal="true"
        v-bind="$attrs"
        :style="rootStyle"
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

            <div class="vue-spring-bottom-sheet__content" :style="contentStyle">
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
