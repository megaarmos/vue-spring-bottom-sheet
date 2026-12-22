<div align="center">

<img src="https://raw.githubusercontent.com/megaarmos/vue-spring-bottom-sheet/master/docs/assets/banner.svg" alt="Vue Spring Bottom Sheet" width="100%">

# Vue Spring Bottom Sheet

Modern and performant bottom sheets for Vue 3: drag to dismiss or resize, snap between heights,
and theme everything with CSS variables.

[![CI](https://github.com/megaarmos/vue-spring-bottom-sheet/actions/workflows/ci.yml/badge.svg)](https://github.com/megaarmos/vue-spring-bottom-sheet/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@douxcode/vue-spring-bottom-sheet?label=npm&color=cb3837)](https://www.npmjs.com/package/@douxcode/vue-spring-bottom-sheet)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Vue >= 3.4](https://img.shields.io/badge/vue-%3E%3D3.4-42b883.svg)](https://vuejs.org)

[Live demo](https://vue-spring-bottom-sheet.vercel.app/) ·
[Package docs](packages/vue-spring-bottom-sheet/docs/README.md) ·
[v3 to v4 migration](packages/vue-spring-bottom-sheet/docs/migration-v4.md)

</div>

`@douxcode/vue-spring-bottom-sheet` is a Vue 3 component library for bottom sheets. It ships a
drag handle, a scrollable content region, an optional backdrop, and snap points that adapt to
viewport height, with plain CSS and one runtime dependency.

This repository is a Bun + Turbo monorepo that holds the library and a Nuxt demo which exercises
it. Props, events, slots, exposed methods, and snap behaviour are covered in the
[package documentation](packages/vue-spring-bottom-sheet/docs/README.md).

## Packages

| Package                             | Path                                                                   | Description                                              |
| ----------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------- |
| `@douxcode/vue-spring-bottom-sheet` | [`packages/vue-spring-bottom-sheet`](packages/vue-spring-bottom-sheet) | The published library: compound `Sheet` API and slot API |
| `@vue-spring-bottom-sheet/demo`     | [`apps/demo`](apps/demo)                                               | Nuxt 4 gallery, one example per `?example=` query        |

## Quick start

```bash
npm install @douxcode/vue-spring-bottom-sheet
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Sheet } from '@douxcode/vue-spring-bottom-sheet'
import '@douxcode/vue-spring-bottom-sheet/style.css'

const isOpen = ref(false)
</script>

<template>
  <button type="button" @click="isOpen = true">Open sheet</button>

  <Sheet v-model="isOpen" :snap-points="[0, 0.5, 1]">
    <Sheet.Container>
      <Sheet.Header>
        <h2>Sheet title</h2>
      </Sheet.Header>
      <Sheet.Content>Sheet content</Sheet.Content>
    </Sheet.Container>
    <Sheet.Backdrop />
  </Sheet>
</template>
```

See the [API reference](packages/vue-spring-bottom-sheet/docs/api-reference.md) for props, events,
and exposed methods, or the [sheet APIs guide](packages/vue-spring-bottom-sheet/docs/usage.md) for
compound parts and slots.

## Development

Requires Bun 1.3.14 or newer and Node 24.11 or newer (the `engines` field in `package.json`).

```bash
bun install
bun run dev
```

`bun run dev` builds the library once, then runs every workspace's `dev` task: a Vite watch build
of the library and `nuxt dev` for the demo. The demo imports `@douxcode/vue-spring-bottom-sheet`,
which resolves through the workspace link to the library's built `dist`, so library changes only
reach the demo after a rebuild.

| Command                | What it does                                                       |
| ---------------------- | ------------------------------------------------------------------ |
| `bun run dev`          | Build the library, then run each workspace dev task (watch + Nuxt) |
| `bun run build`        | Turbo build of the library bundle and the demo                     |
| `bun run test`         | Run `*.test.ts` files with `bun test`                              |
| `bun run typecheck`    | `vue-tsc` and `nuxt typecheck` through Turbo                       |
| `bun run lint`         | `oxlint . --deny-warnings`                                         |
| `bun run lint:fix`     | Apply oxlint autofixes                                             |
| `bun run format`       | Write formatting with oxfmt                                        |
| `bun run format:check` | Verify formatting without writing                                  |
| `bun run check`        | `format:check`, `lint`, `test`, `typecheck`, `build` in sequence   |
| `bun run release`      | Publish with semantic-release (CI only)                            |

## Repository layout

```text
apps/demo/                          Nuxt 4 gallery of sheet examples
packages/vue-spring-bottom-sheet/   Library source, tests, and documentation
  docs/                             Consumer guides and API reference
  src/                              Components, gesture and snap utilities, styles
  tests/                            bun tests and a manual gesture harness
docs/assets/                        Banner and logo used by these docs
AGENTS.md                           Operating manual for coding agents
CONTRIBUTING.md                     Setup, commit conventions, and PR checks
```

## Tech stack

Vue 3.5 components (peer dependency `vue >=3.4`), Vite 8 library build, Nuxt 4 demo, Pointeract
gestures, oxlint and oxfmt, Turbo, and semantic-release.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup and pull request checks. If you are an AI coding
agent, start with [AGENTS.md](AGENTS.md) — it maps the repository, the gesture pipeline, and the
release rules.

## Acknowledgements

The demo gallery adapts examples from
[React Modal Sheet](https://github.com/Temzasse/react-modal-sheet) by Teemu Taskula, including the
[stacked sheets](https://temzasse.github.io/react-modal-sheet/examples/stacked-sheets/) example.
Upstream attribution and license live in [`apps/demo/public/examples`](apps/demo/public/examples).

## License

[MIT](LICENSE)
