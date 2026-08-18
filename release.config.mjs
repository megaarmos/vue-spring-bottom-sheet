/** @type {import('semantic-release').GlobalConfig} */
export default {
  branches: ['master', { name: 'alpha', prerelease: 'alpha' }],
  repositoryUrl: 'https://github.com/megaarmos/vue-spring-bottom-sheet.git',
  tagFormat: 'v${version}',
  plugins: [
    ['@semantic-release/commit-analyzer', { preset: 'conventionalcommits' }],
    ['@semantic-release/release-notes-generator', { preset: 'conventionalcommits' }],
    [
      '@semantic-release/npm',
      {
        pkgRoot: 'packages/vue-spring-bottom-sheet',
      },
    ],
    '@semantic-release/github',
  ],
}
