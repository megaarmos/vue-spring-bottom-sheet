# Vue Spring Bottom Sheet

The v4 development workspace for `@douxcode/vue-spring-bottom-sheet`.

This repository currently contains infrastructure and a compiling component skeleton only. Sheet
behavior, gestures, animation, and the production API will be implemented separately.

## Workspace

- `packages/vue-spring-bottom-sheet` - Vue 3 component library built with Vite
- `apps/demo` - Nuxt 4 consumer application

## Commands

```sh
bun install
bun run dev
bun run build
bun run typecheck
bun run lint
bun run format:check
```

## Releases

Releases use Conventional Commits and Semantic Release:

- `alpha` publishes prereleases to the npm `alpha` channel.
- `master` publishes stable releases to the npm `latest` channel.

Before the first automated release, configure npm Trusted Publishing for:

- GitHub owner: `megaarmos`
- Repository: `vue-spring-bottom-sheet`
- Workflow: `ci.yml`
- Permission: npm publish

The workflow uses npm only for the final OIDC-authenticated publish operation. Bun remains the
workspace package manager.
