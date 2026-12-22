# Development

The library lives in a Bun + Turbo monorepo next to the Nuxt demo. From the repository root:

```bash
bun install
bun run dev     # build the library, then run Nuxt and the library watch
bun run check   # format, lint, test, typecheck, build
```

Setup, workspace layout, and commit conventions are covered by
[CONTRIBUTING.md](https://github.com/megaarmos/vue-spring-bottom-sheet/blob/master/CONTRIBUTING.md),
[AGENTS.md](https://github.com/megaarmos/vue-spring-bottom-sheet/blob/master/AGENTS.md), and the
[root README](https://github.com/megaarmos/vue-spring-bottom-sheet#readme). After editing `src`,
rebuild the library — the demo reads `dist`, not the sources.
