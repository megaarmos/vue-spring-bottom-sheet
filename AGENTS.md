# AGENTS.md

Operating manual for coding agents working in this repository. Read it before your first edit; it
records which file owns which behaviour so you do not have to rediscover it from the bundle.

## What this repository produces

Two consumers depend on this code:

1. **The npm library**, `@douxcode/vue-spring-bottom-sheet`, published from
   `packages/vue-spring-bottom-sheet`.
2. **The demo**, `@vue-spring-bottom-sheet/demo` in `apps/demo`, a Nuxt 4 gallery deployed at
   <https://vue-spring-bottom-sheet.douxcode.com/>.

The library's public API — props, events, slots, exposed methods, and snap points — is
documented in `packages/vue-spring-bottom-sheet/README.md`. That file ships to npm and is the
source of truth for consumers. The root `README.md` is the repository front door and only links to
it.

## Repo map

```text
.
├── apps/demo/                         Nuxt 4 showcase; imports the built library from dist
│   ├── app/pages/index.vue            One page; shows the example in ?example=<id>
│   ├── app/components/                Showcase demos, stacked sheets, shadow DOM sheet
│   ├── app/composables/useDemoSheet.ts  Open state and launcher helpers for the page
│   ├── app/utils/examples.ts          Example ids, titles, descriptions, and order
│   ├── app/utils/containFocus.ts      Tab-trap helper used by the demo
│   └── nuxt.config.ts                 Imports the built library stylesheet
├── packages/vue-spring-bottom-sheet/
│   ├── src/index.ts                   Public entry: exports, style side effect, Sheet object
│   ├── src/VueSpringBottomSheet.vue   Gestures, snap state, rendering, teleport, expose
│   ├── src/SheetRoot.vue              Compound wrapper: model, props, emits, expose
│   ├── src/SheetParts.ts              Sheet parts, sheetDefaults, context key
│   ├── src/types.ts                   Public prop/event/instance contract
│   ├── src/utils/snapPoints.ts        Snap resolution and nearest-point selection
│   ├── src/utils/rubberbandIfOutOfBounds.ts  Overscroll resistance
│   ├── src/style.css                  Shipped stylesheet, theme variables, transitions
│   ├── tests/snapPoints.test.ts       bun tests for snap math
│   ├── tests/gestures.html            Manual in-browser gesture harness
│   └── README.md                      Consumer docs; published to npm
├── docs/assets/banner.svg             Hero banner used by the root and package READMEs
├── .github/workflows/ci.yml           Checks on every PR; release on pushes to master/alpha
├── turbo.json                         build/dev/typecheck task graph
└── release.config.mjs                 semantic-release branches and plugins
```

The demo declares `"@douxcode/vue-spring-bottom-sheet": "workspace:*"`, so its imports resolve
through the package's `exports` map: `.` → `./dist/index.mjs` and `./style.css` →
`./dist/style.css`. Editing `src` does not change what the demo renders until `dist` is rebuilt.

## Commands

Run from the repository root unless the **Cwd** column says otherwise.

| Command                   | Cwd                                | Use it for                                                                    |
| ------------------------- | ---------------------------------- | ----------------------------------------------------------------------------- |
| `bun install`             | root                               | Install all workspaces; run after pulling                                     |
| `bun run dev`             | root                               | Build the library, then run each workspace `dev` task (watch + Nuxt)          |
| `bun run build`           | root                               | `turbo run build`; builds the library bundle and the Nuxt demo                |
| `bun run test`            | root                               | `bun test`, which discovers `*.test.ts`                                       |
| `bun run typecheck`       | root                               | `turbo run typecheck`; builds dependencies, then `vue-tsc` / `nuxt typecheck` |
| `bun run lint`            | root                               | `oxlint . --deny-warnings`; warnings fail                                     |
| `bun run lint:fix`        | root                               | oxlint autofixes where safe                                                   |
| `bun run format`          | root                               | oxfmt writes formatting for the whole repo                                    |
| `bun run format:check`    | root                               | oxfmt check only; this is what CI runs                                        |
| `bun run check`           | root                               | The full gate: format check, lint, test, typecheck, build                     |
| `bun run release`         | root                               | semantic-release publish; CI only                                             |
| `bun run release:dry-run` | root                               | semantic-release `--dry-run --no-ci` for a local preview                      |
| `bun run build`           | `packages/vue-spring-bottom-sheet` | Rebuild `dist` (`vite build`)                                                 |
| `bun run dev`             | `packages/vue-spring-bottom-sheet` | `vite build --watch`; rebuilds `dist` on change                               |
| `bun run typecheck`       | `packages/vue-spring-bottom-sheet` | `vue-tsc --noEmit -p tsconfig.json`                                           |
| `bun run dev`             | `apps/demo`                        | `nuxt dev`                                                                    |
| `bun run build`           | `apps/demo`                        | `nuxt build`                                                                  |
| `bun run preview`         | `apps/demo`                        | `nuxt preview` of the built demo                                              |
| `bun run typecheck`       | `apps/demo`                        | `nuxt typecheck`                                                              |

From the root you can target a workspace without changing directories:
`bun --filter '@douxcode/vue-spring-bottom-sheet' build` or
`bun --filter '@vue-spring-bottom-sheet/demo' dev`.

`bun run dev` is composite. It runs
`bun --filter '@douxcode/vue-spring-bottom-sheet' build`, then `turbo run dev`. The one-off build
guarantees `dist` exists, so the demo's package entry and stylesheet imports resolve at startup.
Turbo then runs the `dev` task in both workspaces — the library's `vite build --watch` and the
demo's `nuxt dev` — both persistent and uncached. A watch rebuild replaces `dist`; if the demo
still serves an old bundle, refresh it or restart the dev command.

## Architecture

### Component flow

- `src/index.ts` imports `./style.css` for its side effect, then exports `VueSpringBottomSheet` and
  a `Sheet` object: `SheetRoot` with `Header`, `Content`, `Footer`, `Container`, and `Backdrop`
  attached. Types are re-exported with `export type * from './types'`.
- Compound usage (`<Sheet v-model="open">`) renders `SheetRoot.vue`. It owns
  `defineModel({ type: Boolean, default: false })`, applies
  `withDefaults(defineProps<BottomSheetProps>(), sheetDefaults)`, forwards `open`, `close`, `drag`,
  `dragEnd`, and `snap`, and re-exposes `snapTo` and `currentSnap`. It renders
  `VueSpringBottomSheet` with the internal `compound` flag and passes its default slot through.
- Slot usage (`<VueSpringBottomSheet v-model="open">`) renders the same component without
  `compound`, so it supplies the backdrop, handle, header, content, and footer markup itself. Both
  entry points share every gesture and snap code path.
- `VueSpringBottomSheet.vue` owns all state: `model` (open), `availableHeight` (the root's
  `clientHeight`, tracked with `ResizeObserver`), `snapIndex`, `snapHeight`, drag offsets, and the
  object provided under `sheetContextKey` for the parts.
- `SheetParts.ts` holds `sheetDefaults`, the injection key, and the five part components.
  `Sheet.Header` renders the drag handle plus a `#handle` slot override; `Sheet.Container` binds the
  sheet element ref; `Sheet.Content` receives the overflow style. `useSheetContext` throws
  `Sheet parts must be used inside <Sheet>.` outside a sheet.
- The root renders inside `<Teleport :to="teleportTo || 'body'" :disabled="!teleportTo">` and a
  `vsbs-sheet` transition, with `role="dialog"`, `aria-modal="true"`, and `inheritAttrs: false` so
  consumer classes and ARIA attributes land on the root.

### Gesture pipeline

- Pointeract is constructed per sheet element with `[Drag, Swipe, SheetGesture]` and disposed on
  cleanup. `SheetGesture` is a `BaseModule` that records the pointer-down target.
- Pointer-down is ignored for non-primary buttons, targets inside `input, textarea, select`,
  editable `[contenteditable]` elements, and content unless `expandOnContentDrag` is set. A second
  pointer aborts an in-flight drag and restores the current snap.
- A drag begins only after 5px of travel, and only when vertical movement dominates. Horizontal
  intent abandons the gesture, as does a content gesture at the highest snap when the content is
  already scrolled or the pull is upward — the list scrolls instead.
- Snap mode: `dragStartHeight - gesture.y` is clamped through
  `rubberbandIfOutOfBounds(…, 0.15)` and written to `snapHeight`; the container height follows
  inline, so header, content, and footer stay inside the current snap.
- No-snap mode: downward drags translate the container; upward drags grow `minHeight`, with a 0.25
  rubberband capped by the available headroom above the sheet.
- Release: snap mode selects `nearestSnapPoint(points, snapHeight, velocity, canDragClose)`; no-snap
  mode closes when the drag passes `threshold` (default 80px) or ends with downward swipe velocity.
- Velocity comes from Pointeract's `Swipe` module (up positive, down negative) and is projected as
  `clamp(velocity, -3, 3) * 180` pixels inside `nearestSnapPoint`.
- Escape is dispatched from a module-level `openSheets` map: the topmost sheet by computed
  `z-index` receives the key, and a later DOM position wins a tie. A capture-phase `click` listener
  swallows the click that follows a drag.

### Public contract details

- `v-model` is the open state. `close()` sets the model to `false` and emits `close`; it no-ops
  unless the sheet is open and `dismissible`. Backdrop clicks respect `closeOnBackdrop` and Escape
  respects `closeOnEscape`, but both route through `close()`, so `dismissible: false` blocks them.
- `open` is emitted after the sheet root mounts, one tick later, so it fires on each open.
- `canSwipeClose` is gesture-only. `canDragClose = dismissible && canSwipeClose` removes the `0`
  snap from release selection while leaving `snapTo(0)` and backdrop dismissal available.
- `snapTo(index)` throws `RangeError('snapTo index must refer to an entry in snapPoints.')` for
  non-integers or indices outside `snapPoints`, including when no snap points are configured. It
  no-ops while the sheet is closed, and no-ops for a `0` height when `dismissible: false`. `snap`
  is emitted only when the index actually changes.
- `currentSnap` is `-1` when the sheet is closed or `snapPoints` is undefined; otherwise the active
  index.
- `resolveSnapPoints(points, availableHeight)` maps negative points to `availableHeight + point`,
  `0…1` to a fraction of the available height, and values above `1` to pixels, then clamps
  everything to `[0, availableHeight]`. Empty arrays, non-finite values, and sparse entries throw
  `RangeError`.
- `initialSnap` defaults to `points.indexOf(maxSnapHeight)`, the highest point. A non-dismissible
  sheet whose resolved points are all `0` throws `RangeError`.

### Styling

- `src/style.css` is the only stylesheet. It is bundled to `dist/style.css` and exported at
  `@douxcode/vue-spring-bottom-sheet/style.css`; `sideEffects` keeps it from being tree-shaken.
- Theme variables live on `:root`: `--vsbs-bg`, `--vsbs-text`, `--vsbs-backdrop-bg`,
  `--vsbs-handle-bg`, `--vsbs-shadow`, `--vsbs-border-radius`, `--vsbs-max-width`,
  `--vsbs-z-index`.
- Runtime variables are set inline on the sheet root: `--vsbs-snap-height`,
  `--vsbs-snap-max-height`, `--vsbs-snap-progress` (0 at the lowest visible point, 1 at the
  highest), and `--vsbs-content-touch-action`, which drives the content's `touch-action`.
- Class names: `.vue-spring-bottom-sheet` plus `__backdrop`, `__container`, `__handle-wrapper`,
  `__handle`, `__header-region`, `__header`, `__content`, `__footer`. State classes are
  `is-dragging` and `has-snap-points` on the root, and `is-dragging` on the container and backdrop.
  The transition name is `vsbs-sheet`.
- `prefers-reduced-motion: reduce` disables all sheet transitions.

## Conventions

- Formatting is oxfmt: 100 columns, no semicolons, single quotes, trailing commas. Use
  `bun run format` before committing; `format:check` is enforced.
- Linting is oxlint with `--deny-warnings` (correctness as errors, perf and suspicious as warnings,
  TypeScript and Vue plugins). Warnings fail CI.
- Vue SFCs use `<script setup lang="ts">` and typed `defineProps` / `defineEmits`. Shared public
  types belong in `src/types.ts`, not duplicated inline.
- Do not add runtime dependencies without discussing it first. `pointeract` is the only one today;
  `vue` is a peer dependency.
- Conventional commits with a package or demo scope: `feat(package): add closeOnSwipe`,
  `fix(package): keep snap index after resize`, `docs(demo): explain the custom scroller`.
- Releases are automated. semantic-release publishes from pushes to `master` (stable) and `alpha`
  (prerelease). Never bump versions or edit a changelog by hand; commit types decide the version.

## Change recipes

### Adding a prop

1. Add it to `BottomSheetProps` in `src/types.ts`, with a doc comment when the semantics are subtle.
2. Add its default to `sheetDefaults` in `src/SheetParts.ts`. The `satisfies BottomSheetProps`
   annotation type-checks the defaults and rejects unknown keys, but because every prop is
   optional it will not force you to add one — an omitted default reaches the component as
   `undefined`.
3. Read it via `props` in `src/VueSpringBottomSheet.vue` and wire the behaviour there.
4. Document it in `packages/vue-spring-bottom-sheet/README.md`.
5. Cover it in `apps/demo` so it can be checked by hand.
6. Rebuild the library before checking the demo.

### Adding a part

1. Export a `defineComponent` from `src/SheetParts.ts` that reads `sheetContextKey` through
   `useSheetContext`, uses `inheritAttrs: false` and `mergeProps`, and returns a single `h()` tree.
2. Attach it to the `Sheet` object in `src/index.ts`.
3. Document the markup in `packages/vue-spring-bottom-sheet/README.md`.
4. Use it in a demo example.

### Changing snap math

1. Keep both functions in `src/utils/snapPoints.ts` pure: no DOM access, no Vue imports.
2. Extend `tests/snapPoints.test.ts` for resolution, nearest selection, velocity projection, and
   invalid input.
3. Run `bun run test` and `bun run typecheck`.

## Testing

- `bun run test` runs `bun test`, which discovers `*.test.ts` anywhere in the repo. Today the only
  suite is `packages/vue-spring-bottom-sheet/tests/snapPoints.test.ts`, covering snap math. There is
  no DOM test runner and no component test suite.
- Manual gesture checks: `bun run --cwd packages/vue-spring-bottom-sheet vite`, then open
  `/tests/gestures.html`. The page asserts gesture and snap behaviour against the source files.
- Component behaviour is verified in the demo: `bun run dev`, open the gallery, and visit
  `/?example=snap-points` style URLs. Valid ids are listed in `apps/demo/app/utils/examples.ts`.
- Run `bun run check` before handing work back; it is the same gate as CI minus the package-contents
  check.

## Gotchas

- Never edit `dist`, `.nuxt`, or `.output`; they are generated and git-ignored.
- The demo reads the library from `dist`. `bun run dev` keeps a watch build running, but `src`
  changes only appear in the demo after a rebuild, and you may need to refresh the page. A missing
  `dist/style.css` breaks the demo's stylesheet import.
- The working tree may contain uncommitted demo work. Do not revert, reformat, or overwrite it.
- Tests need no DOM or browser. Adding DOM-dependent tests means choosing a new runner, which is a
  dependency decision.
- `files` in the package manifest limits npm contents to `dist`, `README.md`, and `LICENSE`. The
  package README is user-facing documentation, not a scratchpad, and it is not the same document as
  the root README.
- The demo disables Nuxt DevTools by default; set `NUXT_DEVTOOLS=true` to enable it.
- `bun run typecheck` depends on `^build`, so it will rebuild workspace dependencies before
  type-checking.

## Definition of done

- [ ] `bun run format:check` passes
- [ ] `bun run lint` passes with no warnings
- [ ] `bun run test` passes
- [ ] `bun run typecheck` passes
- [ ] `bun run build` succeeds
- [ ] Public API changes are documented in the package README and covered by a demo example
- [ ] No version bump and no changelog edit; semantic-release owns both

## Where to look first

| Question                           | File                                                            |
| ---------------------------------- | --------------------------------------------------------------- |
| What props and events exist?       | `packages/vue-spring-bottom-sheet/src/types.ts`                 |
| What are the defaults?             | `packages/vue-spring-bottom-sheet/src/SheetParts.ts`            |
| Where is gesture logic?            | `packages/vue-spring-bottom-sheet/src/VueSpringBottomSheet.vue` |
| How is a snap height computed?     | `packages/vue-spring-bottom-sheet/src/utils/snapPoints.ts`      |
| Which CSS variable should I theme? | `packages/vue-spring-bottom-sheet/src/style.css`                |
| How does an example look?          | `apps/demo/app/pages/index.vue`                                 |
