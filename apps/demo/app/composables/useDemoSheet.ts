import { nextTick, ref, watch } from 'vue'

export function useDemoSheet(modal = () => true) {
  const isOpen = ref(false)
  const sheetTitle = ref<HTMLHeadingElement | null>(null)
  const launcher = ref<HTMLElement | null>(null)

  function openSheet(event: MouseEvent) {
    if (event.currentTarget instanceof HTMLElement) launcher.value = event.currentTarget
    isOpen.value = true
  }

  watch(isOpen, async (open, _, onCleanup) => {
    if (!open) {
      await nextTick()
      launcher.value?.focus({ preventScroll: true })
      return
    }
    if (!modal()) return
    const previous = document.body.style.overflow
    const root = document.documentElement
    const previousGutter = root.style.scrollbarGutter
    // Reserve space only when locking would remove a visible scrollbar.
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable'
    document.body.style.overflow = 'hidden'
    onCleanup(() => {
      document.body.style.overflow = previous
      root.style.scrollbarGutter = previousGutter
    })
  })
  return { isOpen, sheetTitle, launcher, openSheet }
}
