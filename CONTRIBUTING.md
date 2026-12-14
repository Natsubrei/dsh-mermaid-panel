# Contributing

Source lives in `src/`. `client.js` and `client.mermaid.js` are build output; change them by running `pnpm run build`, never by editing them by hand. Both artifacts are committed, so a checkout installs without a build; build again only after changing the source.

## Change the page

1. `pnpm install`. The lockfile is `pnpm-lock.yaml`. `build.mjs` needs the `esbuild` and `mermaid` dev dependencies.
2. Edit the module that owns the behavior. The page is `src/client.jsx`. The rules under test are `src/diagram-source.mjs`, `src/scan-scope.mjs`, `src/viewport.mjs`, and `src/render-policy.mjs`.
3. `pnpm test`, then `pnpm run build`.
4. The module id is done when `grep -m1 '  id: "' client.js` prints the `name` from `package.json`. That name is also the engine chunk id (`dsh-mermaid-panel/client.mermaid.js`) that `require.async` resolves.
5. `node --check client.js`. A bundle that does not parse shows up only in the GUI.
6. Install this directory into your development profile and reload the page:

   ```sh
   dsh plugin --profile web add .
   ```

   Run it from the repository root. Use `--profile desktop` for DSH Desktop. In a running session, `plugin_manager` `install_bundle` takes this directory. Client plugins reach the page at load, so hard-refresh the Web GUI or reopen DSH Desktop; a host restart does not.

`pnpm test` covers the scan, the mutation scope, the fit ratio, and the render queue. Step 6 is still the test of the page: a conversation that contains a Mermaid code block shows a card, a click opens the full-screen view, and a source Mermaid rejects shows the failure notice plus the source. The chat's own code block stays in place.

## Commits and changelog

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `<type>(<scope>): <summary>`, for example `fix(client): ...`. Add user-visible changes to `## [Unreleased]` in [CHANGELOG.md](CHANGELOG.md), under Keep a Changelog headings such as `Added`, `Changed`, and `Fixed`.

Release and plugin-index commits use `chore(release): <version>` and `chore(market): <version>`.

## Release

Publishing is the Release section of [AGENTS.md](AGENTS.md). Do it in that order: version bump and artifacts, tag, unversioned release asset `dsh-mermaid-panel.tgz`, plugin-index commit, then `npm publish`. The asset keeps that filename so `releases/latest/download/dsh-mermaid-panel.tgz` does not change. The plugin index does not point at the tarball; it pins a git commit.

Do not hand-edit `index.json`. `pnpm run market` rewrites it. Run that only when publishing, on the commit that already contains the built artifacts, then commit `index.json` alone.

A publish that fails after the tag is retried as a publish, not as a new tag.
