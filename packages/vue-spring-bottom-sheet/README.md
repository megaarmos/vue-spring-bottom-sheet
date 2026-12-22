<div align="center">

<img src="https://raw.githubusercontent.com/megaarmos/vue-spring-bottom-sheet/master/docs/assets/banner.svg" alt="Vue Spring Bottom Sheet" width="100%" />

# @douxcode/vue-spring-bottom-sheet

A bottom sheet for Vue 3 with snap points, native-feeling gestures, and velocity-aware settling.

[![CI](https://github.com/megaarmos/vue-spring-bottom-sheet/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/megaarmos/vue-spring-bottom-sheet/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@douxcode/vue-spring-bottom-sheet)](https://www.npmjs.com/package/@douxcode/vue-spring-bottom-sheet)
[![npm downloads](https://img.shields.io/npm/dm/@douxcode/vue-spring-bottom-sheet)](https://www.npmjs.com/package/@douxcode/vue-spring-bottom-sheet)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Vue](https://img.shields.io/badge/vue-%3E%3D3.4-42b883)](https://vuejs.org/)
[![minzip](https://img.shields.io/bundlephobia/minzip/@douxcode/vue-spring-bottom-sheet)](https://bundlephobia.com/package/@douxcode/vue-spring-bottom-sheet)

[Live demo](https://vue-spring-bottom-sheet.vercel.app/) · [Source](https://github.com/megaarmos/vue-spring-bottom-sheet) · [Issues](https://github.com/megaarmos/vue-spring-bottom-sheet/issues)

</div>

## Introduction

`@douxcode/vue-spring-bottom-sheet` renders a fixed panel that can rest at several heights, be
dragged with a finger or a mouse, and hand the gesture back to the browser when the content should
scroll instead. Snap heights are plain numbers — fractions of the viewport, pixels, or offsets —
and the sheet picks the nearest one on release, nudged by swipe velocity.

It is a thin, typed layer over `pointeract` gestures and a small DOM tree you can restyle, not a
full dialog stack: ten props, five events, two exposed members, and no focus trap to undo.

## Get started

Requires Vue 3.4 or newer.

```bash
npm install @douxcode/vue-spring-bottom-sheet
```

See [Getting started](docs/getting-started.md) for the stylesheet import and your first sheet.
Browse the [documentation](docs/README.md) or follow the [v3 to v4 migration guide](docs/migration-v4.md).

## Acknowledgements

The demo in `apps/demo` adapts the interactive example gallery from
[React Modal Sheet](https://github.com/Temzasse/react-modal-sheet) by Teemu Taskula (Temzasse),
used under the MIT license. The
[stacked sheets example](https://temzasse.github.io/react-modal-sheet/examples/stacked-sheets/) is
the reference for the multi-sheet flow. Attribution and the upstream license live in
[`apps/demo/public/examples`](https://github.com/megaarmos/vue-spring-bottom-sheet/tree/master/apps/demo/public/examples).

## License

MIT. See [LICENSE](./LICENSE).
