# Contributing

Thanks for taking the time to improve Vue Spring Bottom Sheet. Bug reports, docs fixes, demo
examples, and library changes are all welcome. This repo is a Bun + Turbo monorepo: the library
lives in `packages/vue-spring-bottom-sheet`, the Nuxt demo in `apps/demo`.

If you are an AI coding agent, read [AGENTS.md](AGENTS.md) first. It documents the architecture,
the commands, and the change recipes in more detail.

## Setup

1. Fork the repository and clone your fork.
2. Install dependencies from the repository root:

   ```bash
   bun install
   ```

3. Use Bun 1.3.14+ and Node 24.11+; both are declared in the root `engines` field.
4. Build the library and start the demo:

   ```bash
   bun run dev
   ```

   `bun run dev` builds the library once, then runs each workspace's `dev` task: the library's Vite
   watch build and `nuxt dev`. The demo imports the built `dist`, so a library change only appears
   once the rebuild finishes; refresh the demo page if it still serves the old bundle.

## Branches and commits

Create a branch off `master` with a short descriptive name, such as `feat/snap-points` or
`fix/backdrop-click`.

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) and are scoped to the
package, the demo, or the repo:

```text
feat(package): add closeOnSwipe prop
fix(package): keep the active snap after resize
docs(demo): explain the custom scroller example
chore(repo): bump oxlint
```

Use `feat` for new behaviour, `fix` for bugs, `docs`, `chore`, `refactor`, and `test` for the rest.
Mark breaking changes with `!` after the scope or a `BREAKING CHANGE:` footer — semantic-release
uses these types to choose the next version.

## Working on the demo

The demo is a Nuxt 4 app with one page that switches examples by query string. The gallery at
`/` links every example; individual examples are reachable directly, for example
`/?example=snap-points` or `/?example=apple-music`. The ids and descriptions live in
`apps/demo/app/utils/examples.ts`.

Keep demo changes focused on showing library behaviour. The demo is also how reviewers verify
gestures and snap points, so an example for a new prop or part is usually the fastest way to get a
change reviewed.

## Before opening a pull request

Run the full gate from the repository root:

```bash
bun run check
```

It runs, in order:

```bash
bun run format:check
bun run lint
bun run test
bun run typecheck
bun run build
```

CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs the same checks on every pull
request, plus `npm pack --dry-run` in the package directory to inspect what would be published.
Formatting and lint problems fail CI, so run `bun run format` and `bun run lint:fix` before
pushing.

### Pull request checklist

- [ ] The change is focused and the description explains why it is needed
- [ ] `bun run check` passes locally
- [ ] Tests cover changed logic, especially snap math in
      `packages/vue-spring-bottom-sheet/tests/snapPoints.test.ts`
- [ ] Public API changes are documented in `packages/vue-spring-bottom-sheet/README.md`
- [ ] New behaviour is demonstrated in `apps/demo`
- [ ] Commits are conventional and no versions or changelogs were edited by hand

## Reporting bugs and requesting features

Open an issue at <https://github.com/megaarmos/vue-spring-bottom-sheet/issues>. A useful bug report
includes the library version, browser and version, the props you passed, and a minimal repro —
ideally a link to a demo URL or a small snippet. For gesture bugs, say whether `snapPoints` was set
and which snap the sheet was at.

Feature requests are easier to evaluate when they describe the user problem and the API you would
expect, rather than only the implementation.

## Releases

Releases are automated. Pushes to `master` publish a stable release and pushes to `alpha` publish a
prerelease, both through semantic-release and the npm registry. Do not bump versions in
`package.json` or edit release notes; your commit messages determine the next version.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
