## What changed

## Check

- [ ] Source changes are under `src/`; `client.js` and `client.mermaid.js` came from `pnpm run build`.
- [ ] `pnpm test` passes.
- [ ] `grep -m1 '  id: "' client.js` matches the `name` in `package.json`.
- [ ] `node --check client.js` exits 0.
- [ ] User-visible changes are under `[Unreleased]` in `CHANGELOG.md`.
- [ ] Commit messages follow Conventional Commits.
- [ ] `index.json` was not edited by hand.
