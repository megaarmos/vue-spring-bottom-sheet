<script lang="ts">
const openSheets = new Map<HTMLElement, () => void>()

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || event.repeat) return

  // Teleports can keep their DOM order even when sheets reopen in a different order.
  let top: HTMLElement | undefined
  let topZ = -Infinity
  for (const element of openSheets.keys()) {
    const z = Number(getComputedStyle(element).zIndex) || 0
    if (
      !top ||
      z > topZ ||
      (z === topZ && top.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING)
    ) {
      top = element
      topZ = z
    }
  }
  if (top) openSheets.get(top)?.()
}
</script>

<script setup lang="ts">
import { BaseModule, Drag, Pointeract, Swipe } from 'pointeract'
import { computed, nextTick, provide, ref, watch } from 'vue'
import type { CSSProperties, VNode } from 'vue'
import { sheetContextKey, sheetDefaults } from './SheetParts'
import type { BottomSheetEmits, BottomSheetProps } from './types'
import { rubberbandIfOutOfBounds } from './utils/rubberbandIfOutOfBounds'
import { nearestSnapPoint, resolveSnapPoints } from './utils/snapPoints'

const model = defineModel({ type: Boolean, default: false })

const props = withDefaults(defineProps<BottomSheetProps & { compound?: boolean }>(), {
  ...sheetDefaults,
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
const dragStartHeight = ref(0)
const reboundHeight = ref(0)
const isDragging = ref(false)
const canDragClose = computed(() => props.dismissible && props.canSwipeClose)
let gesture: { x: number; y: number; content: Element | null } | null = null

const getDragY = (points: readonly number[]) =>
  points.length ? Math.max(...points) - snapHeight.value : Math.max(dragOffset.value, 0)

const resetDrag = () => {
  gesture = null
  dragOffset.value = 0
  dragStartHeight.value = 0
  isDragging.value = false
}

const close = () => {
  if (!model.value || !props.dismissible) return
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
  resetDrag()
  if (height < maxSnapHeight.value) {
    sheetElement.value?.querySelectorAll('.vue-spring-bottom-sheet__content').forEach((content) => {
      content.scrollTop = 0
    })
  }
}

watch(
  [model, resolvedSnapPoints],
  ([open, points], [, previous]) => {
    // Parents may recreate inline snap arrays on every drag event.
    if (
      open &&
      snapIndex.value !== -1 &&
      points.length === previous.length &&
      points.every((height, index) => height === previous[index])
    )
      return
    if (open && isDragging.value) emit('dragEnd', { y: getDragY(previous) })
    resetDrag()
    if (!open || !hasSnapPoints.value) {
      snapIndex.value = -1
      return
    }
    if (availableHeight.value === 0) return
    if (!props.dismissible && maxSnapHeight.value === 0) {
      throw new RangeError('A non-dismissible sheet needs at least one visible snap point.')
    }
    const initial = props.initialSnap ?? points.indexOf(maxSnapHeight.value)
    let index = snapIndex.value === -1 ? initial : Math.min(snapIndex.value, points.length - 1)
    if (!props.dismissible && points[index] === 0) index = points.indexOf(minSnapHeight.value)
    snapTo(index)
  },
  { flush: 'post' },
)

const onBackdropClick = () => {
  if (props.closeOnBackdrop) {
    close()
  }
}

const onEscape = () => {
  if (props.closeOnEscape) close()
}

watch(rootElement, (element, _, onCleanup) => {
  if (!element) return

  const measure = () => {
    availableHeight.value = element.clientHeight
  }
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(element)
  openSheets.set(element, onEscape)
  window.addEventListener('keydown', onKeyDown)
  nextTick(() => {
    if (model.value) emit('open')
  })
  onCleanup(() => {
    observer.disconnect()
    availableHeight.value = 0
    openSheets.delete(element)
    if (!openSheets.size) window.removeEventListener('keydown', onKeyDown)
  })
})

watch(sheetElement, (element, _, onCleanup) => {
  if (!element) return

  let swipeVelocity = 0
  let blockClick = false

  // Transition back to the measured height, then let the consumer's CSS size the sheet again.
  const rebound = async (height: number) => {
    reboundHeight.value = height
    await nextTick()
    const transition = element
      .getAnimations()
      .find(
        (animation) =>
          'transitionProperty' in animation && animation.transitionProperty === 'min-height',
      )
    if (transition) await Promise.allSettled([transition.finished])
    if (sheetElement.value === element) reboundHeight.value = 0
  }

  const endGesture = (cancelled = false) => {
    const restingHeight = dragOffset.value < 0 ? dragStartHeight.value : 0
    if (gesture && isDragging.value && model.value) {
      const y = getDragY(resolvedSnapPoints.value)
      if (hasSnapPoints.value) {
        const index = cancelled
          ? snapIndex.value
          : nearestSnapPoint(
              resolvedSnapPoints.value,
              snapHeight.value,
              swipeVelocity,
              canDragClose.value,
            )
        snapTo(index)
      } else if (
        !cancelled &&
        canDragClose.value &&
        (dragOffset.value > props.threshold || swipeVelocity < 0)
      ) {
        close()
      }
      emit('dragEnd', { y })
    }
    resetDrag()
    if (restingHeight && model.value) void rebound(restingHeight)
    swipeVelocity = 0
  }

  class SheetGesture extends BaseModule {
    onPointerDown = (event: PointerEvent) => {
      if (this.pointers.size !== 1 || event.button !== 0 || !event.isPrimary) {
        endGesture(true)
        return
      }
      blockClick = false
      swipeVelocity = 0
      resetDrag()
      const target = event.target
      if (hasSnapPoints.value && !availableHeight.value) return
      if (!(target instanceof Element) || target.closest('input, textarea, select')) return
      const editable = target.closest('[contenteditable]')
      if (editable instanceof HTMLElement && editable.isContentEditable) return
      const content = target.closest('.vue-spring-bottom-sheet__content')
      if (content && !props.expandOnContentDrag) return
      dragStartHeight.value = reboundHeight.value || this.element.getBoundingClientRect().height
      gesture = { x: 0, y: 0, content }
    }

    onPointerUp = () => {
      if (this.pointers.size === 0) endGesture()
    }
  }

  // Release runs after Swipe, so settling uses Pointeract's velocity without deferring events.
  const pointeract = new Pointeract({ element }, [Drag, Swipe, SheetGesture])
    .on('drag', (event) => {
      if (!gesture || !model.value) return
      gesture.x += event.deltaX
      gesture.y += event.deltaY
      if (!isDragging.value) {
        if (Math.max(Math.abs(gesture.x), Math.abs(gesture.y)) < 5) return
        if (
          Math.abs(gesture.x) > Math.abs(gesture.y) ||
          (hasSnapPoints.value &&
            gesture.content &&
            dragStartHeight.value >= maxSnapHeight.value - 1 &&
            (gesture.content.scrollTop > 0 || gesture.y < 0))
        ) {
          gesture = null
          return
        }
        isDragging.value = true
        reboundHeight.value = 0
        blockClick = true
      }

      if (!hasSnapPoints.value) {
        dragOffset.value = Math.min(gesture.y, dragStartHeight.value)
        emit('drag', { y: Math.max(dragOffset.value, 0), deltaY: event.deltaY })
        return
      }

      const minHeight = canDragClose.value ? 0 : minSnapHeight.value
      snapHeight.value = Math.max(
        0,
        Math.min(
          maxSnapHeight.value,
          rubberbandIfOutOfBounds(
            dragStartHeight.value - gesture.y,
            minHeight,
            maxSnapHeight.value,
            0.15,
          ),
        ),
      )
      emit('drag', {
        y: maxSnapHeight.value - snapHeight.value,
        deltaY: event.deltaY,
        height: snapHeight.value,
        progress: snapProgress.value,
      })
    })
    .on('swipe', (event) => {
      if (!gesture || !isDragging.value) return
      if (event.direction === 'up') swipeVelocity = event.velocity
      if (event.direction === 'down') swipeVelocity = -event.velocity
    })
    .start()

  const preventScrollDuringDrag = (event: TouchEvent) => {
    if (isDragging.value && event.cancelable) event.preventDefault()
  }

  const cancel = () => endGesture(true)
  const click = (event: MouseEvent) => {
    if (!blockClick || event.detail === 0) return
    event.preventDefault()
    event.stopPropagation()
    blockClick = false
  }

  const controller = new AbortController()
  const { signal } = controller
  element.addEventListener('touchmove', preventScrollDuringDrag, { signal, passive: false })
  element.addEventListener('click', click, { signal, capture: true })
  window.addEventListener('pointercancel', cancel, { signal })
  window.addEventListener('blur', cancel, { signal })
  onCleanup(() => {
    pointeract.dispose()
    controller.abort()
    reboundHeight.value = 0
    resetDrag()
  })
})

const backdropStyle = computed(() => {
  if (hasSnapPoints.value && maxSnapHeight.value > 0) {
    return { opacity: Math.max(0, Math.min(snapHeight.value / maxSnapHeight.value, 1)) }
  }
  if (!isDragging.value || dragOffset.value <= 0 || !canDragClose.value) return {}
  const progress = Math.min(dragOffset.value / dragStartHeight.value, 1)
  return {
    opacity: 1 - progress,
  }
})

const containerStyle = computed(() => {
  if (hasSnapPoints.value) {
    return { height: `${snapHeight.value}px`, maxHeight: '100%' }
  }
  if (dragOffset.value < 0) {
    const height = dragStartHeight.value
    const stretch = rubberbandIfOutOfBounds(-dragOffset.value, -height, 0, 0.25)
    const headroom = Math.max(0, availableHeight.value - height)
    // Grow upward from the bottom edge without taking space from fixed-height content.
    return { minHeight: `${height + Math.min(stretch, headroom)}px` }
  }
  if (reboundHeight.value) return { minHeight: `${reboundHeight.value}px` }
  if (dragOffset.value === 0) return {}
  const dragY = canDragClose.value
    ? dragOffset.value
    : rubberbandIfOutOfBounds(dragOffset.value, -dragStartHeight.value, 0, 0.25)
  return {
    transform: `translate3d(0, ${dragY}px, 0)`,
  }
})

const contentStyle = computed<CSSProperties>(() =>
  hasSnapPoints.value
    ? { overflowY: isExpanded.value && !isDragging.value ? 'auto' : 'hidden' }
    : {},
)
const rootStyle = computed(() => ({
  '--vsbs-content-touch-action':
    props.expandOnContentDrag && (!hasSnapPoints.value || !isExpanded.value) ? 'none' : 'pan-y',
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
