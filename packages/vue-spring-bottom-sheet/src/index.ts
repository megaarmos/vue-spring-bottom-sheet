import './style.css'
import SheetRoot from './SheetRoot.vue'
import { SheetBackdrop, SheetContainer, SheetContent, SheetFooter, SheetHeader } from './SheetParts'

export type * from './types'
export { default as VueSpringBottomSheet } from './VueSpringBottomSheet.vue'

export const Sheet = Object.assign(SheetRoot, {
  Backdrop: SheetBackdrop,
  Container: SheetContainer,
  Content: SheetContent,
  Footer: SheetFooter,
  Header: SheetHeader,
})
