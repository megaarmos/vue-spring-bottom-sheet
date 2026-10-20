export interface BottomSheetProps {
  dismissible?: boolean
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
  canSwipeClose?: boolean
  expandOnContentDrag?: boolean
  /** Visible heights: fractions of the available height, pixels, or negative offsets from the top. */
  snapPoints?: readonly number[]
  /** Index in snapPoints. Defaults to the highest snap point. */
  initialSnap?: number
  handle?: boolean
  threshold?: number
  teleportTo?: string | false
}

export interface BottomSheetDragEvent {
  y: number
  deltaY: number
  height?: number
  progress?: number
}

export interface BottomSheetDragEndEvent {
  y: number
}

export interface BottomSheetEmits {
  open: []
  close: []
  drag: [payload: BottomSheetDragEvent]
  dragEnd: [payload: BottomSheetDragEndEvent]
  snap: [index: number]
}

export interface BottomSheetInstance {
  snapTo: (index: number) => void
  readonly currentSnap: number
}
