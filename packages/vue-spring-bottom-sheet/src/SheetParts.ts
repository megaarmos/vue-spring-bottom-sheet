import {
  defineComponent,
  h,
  inject,
  mergeProps,
  type ComputedRef,
  type CSSProperties,
  type InjectionKey,
  type Ref,
} from 'vue'
import type { BottomSheetProps } from './types'

export const sheetDefaults = {
  dismissible: true,
  closeOnBackdrop: true,
  closeOnEscape: true,
  canSwipeClose: true,
  expandOnContentDrag: false,
  handle: true,
  threshold: 80,
  teleportTo: 'body',
} satisfies BottomSheetProps

interface SheetContext {
  sheetElement: Ref<HTMLElement | null>
  isDragging: Ref<boolean>
  handle: ComputedRef<boolean>
  backdropStyle: ComputedRef<CSSProperties>
  containerStyle: ComputedRef<CSSProperties>
  contentStyle: ComputedRef<CSSProperties>
  onBackdropClick: () => void
}

export const sheetContextKey: InjectionKey<SheetContext> = Symbol('VueSpringBottomSheet')

const useSheetContext = () => {
  const context = inject(sheetContextKey)
  if (!context) throw new Error('Sheet parts must be used inside <Sheet>.')
  return context
}

export const SheetBackdrop = defineComponent({
  name: 'VueSpringBottomSheetBackdrop',
  inheritAttrs: false,
  setup(_, { attrs }) {
    const context = useSheetContext()

    return () =>
      h(
        'div',
        mergeProps(
          {
            'aria-hidden': 'true',
            class: [
              'vue-spring-bottom-sheet__backdrop',
              { 'is-dragging': context.isDragging.value },
            ],
            style: context.backdropStyle.value,
            onClick: context.onBackdropClick,
          },
          attrs,
        ),
      )
  },
})

export const SheetContainer = defineComponent({
  name: 'VueSpringBottomSheetContainer',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const context = useSheetContext()

    return () =>
      h(
        'div',
        mergeProps(
          {
            ref: context.sheetElement,
            class: [
              'vue-spring-bottom-sheet__container',
              { 'is-dragging': context.isDragging.value },
            ],
            style: context.containerStyle.value,
          },
          attrs,
        ),
        slots.default?.(),
      )
  },
})

export const SheetHeader = defineComponent({
  name: 'VueSpringBottomSheetHeader',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const context = useSheetContext()

    return () =>
      h('div', mergeProps({ class: 'vue-spring-bottom-sheet__header-region' }, attrs), [
        context.handle.value
          ? h(
              'div',
              { class: 'vue-spring-bottom-sheet__handle-wrapper' },
              slots.handle?.() ?? [h('div', { class: 'vue-spring-bottom-sheet__handle' })],
            )
          : null,
        slots.default
          ? h('div', { class: 'vue-spring-bottom-sheet__header' }, slots.default())
          : null,
      ])
  },
})

export const SheetContent = defineComponent({
  name: 'VueSpringBottomSheetContent',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const context = useSheetContext()
    return () =>
      h(
        'div',
        mergeProps(
          { class: 'vue-spring-bottom-sheet__content', style: context.contentStyle.value },
          attrs,
        ),
        slots.default?.(),
      )
  },
})

export const SheetFooter = defineComponent({
  name: 'VueSpringBottomSheetFooter',
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h('div', mergeProps({ class: 'vue-spring-bottom-sheet__footer' }, attrs), slots.default?.())
  },
})
