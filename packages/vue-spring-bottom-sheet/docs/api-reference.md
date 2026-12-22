# API reference

## Props

All props are available on both `Sheet` and `VueSpringBottomSheet`.

| Prop                  | Type                | Default       | Description                                                    |
| --------------------- | ------------------- | ------------- | -------------------------------------------------------------- |
| `dismissible`         | `boolean`           | `true`        | Allow the sheet to close itself.                               |
| `closeOnBackdrop`     | `boolean`           | `true`        | Close when the backdrop is clicked.                            |
| `closeOnEscape`       | `boolean`           | `true`        | Close on <kbd>Escape</kbd> when this sheet is the topmost one. |
| `canSwipeClose`       | `boolean`           | `true`        | Allow gestures to settle on the closed snap point.             |
| `expandOnContentDrag` | `boolean`           | `false`       | Let drags that start in the content move the sheet.            |
| `snapPoints`          | `readonly number[]` | `undefined`   | Visible heights: fractions, pixels, or negative offsets.       |
| `initialSnap`         | `number`            | tallest point | Index in `snapPoints` used when the sheet opens.               |
| `handle`              | `boolean`           | `true`        | Render the drag handle above the header.                       |
| `threshold`           | `number`            | `80`          | Pixels of downward drag that dismiss without snap points.      |
| `teleportTo`          | `string \| false`   | `'body'`      | Teleport target selector; `false` renders the sheet in place.  |

`threshold` only applies when `snapPoints` is unset — with snap points, settling is decided by the
nearest point. Other attributes and listeners fall through to the sheet root, which is where you can
put `aria-labelledby`, `class`, and `data-*` attributes.

## Events

| Event     | Payload                   | Fires when                                                          |
| --------- | ------------------------- | ------------------------------------------------------------------- |
| `open`    | —                         | The sheet opens and has mounted.                                    |
| `close`   | —                         | The sheet dismisses itself, including when it snaps to zero height. |
| `drag`    | `BottomSheetDragEvent`    | Each move once the sheet starts dragging.                           |
| `dragEnd` | `BottomSheetDragEndEvent` | On drag release or gesture cancellation.                            |
| `snap`    | `number`                  | The active snap index changes, including the initial snap.          |

```ts
interface BottomSheetDragEvent {
  y: number
  deltaY: number
  height?: number
  progress?: number
}

interface BottomSheetDragEndEvent {
  y: number
}
```

With `snapPoints`, `drag` also carries `height` (current pixel height) and `progress` (`0` at the
lowest visible point, `1` at the tallest). `y` is the distance below the tallest snap while
dragging with snap points, and the downward offset in pixels otherwise. `dragEnd.y` is the release
position, not the settled one. Setting `v-model` to `false` from your own code does not emit
`close`; the event is reserved for dismissals the sheet performs.

## Exposed instance

| Member        | Type                      | Description                                 |
| ------------- | ------------------------- | ------------------------------------------- |
| `snapTo`      | `(index: number) => void` | Move to a snap index.                       |
| `currentSnap` | `number` (readonly)       | Active index, or `-1` when closed or unset. |

## TypeScript

Everything is typed and shipped with the package:

```ts
import {
  Sheet,
  VueSpringBottomSheet,
  type BottomSheetProps,
  type BottomSheetInstance,
  type BottomSheetEmits,
  type BottomSheetDragEvent,
  type BottomSheetDragEndEvent,
} from '@douxcode/vue-spring-bottom-sheet'
```

`BottomSheetProps` and `BottomSheetEmits` describe the component contract; `BottomSheetInstance` is
the shape of the exposed ref. The `Sheet` export is the compound root, with `Sheet.Backdrop`,
`Sheet.Container`, `Sheet.Content`, `Sheet.Footer`, and `Sheet.Header` attached.
