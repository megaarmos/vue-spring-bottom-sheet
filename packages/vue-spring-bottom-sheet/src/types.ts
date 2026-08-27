export interface BottomSheetProps {
  modelValue?: boolean
  dismissible?: boolean
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  canSwipeClose?: boolean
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
  'update:modelValue': [value: boolean]
  open: []
  close: []
  drag: [payload: BottomSheetDragEvent]
  dragEnd: [payload: BottomSheetDragEndEvent]
}
