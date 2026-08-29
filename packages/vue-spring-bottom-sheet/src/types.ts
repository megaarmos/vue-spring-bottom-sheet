export interface BottomSheetProps {
  dismissible?: boolean
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  canSwipeClose?: boolean
  expandOnContentDrag?: boolean
  handle?: boolean
  threshold?: number
  teleportTo?: string | false
}

export interface BottomSheetDragEvent {
  y: number
  deltaY: number
}

export interface BottomSheetDragEndEvent {
  y: number
}

export interface BottomSheetEmits {
  open: []
  close: []
  drag: [payload: BottomSheetDragEvent]
  dragEnd: [payload: BottomSheetDragEndEvent]
}
