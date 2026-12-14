# dsh-mermaid-panel

English | [中文](README.zh.md)

A DeepSeek Harness client plugin that adds a **Mermaid** page to the right Sidebar. It renders the Mermaid diagrams in the conversation you are reading, without touching the conversation itself.

> Published as `dsh-mermaid-panel`, not `dsh-mermaid`: that package name belongs to
> [MrmoLabs/dsh-mermaid](https://github.com/MrmoLabs/dsh-mermaid), which renders
> diagrams inline in the chat instead. The two can be installed side by side.

## What it does

- Registers one right-Sidebar page type (`mermaid`) and a guide capsule, so an empty Sidebar offers it as a door.
- Scans the rendered conversation for code blocks whose first line declares a Mermaid diagram, and renders them in the page's own React tree.
- Each card shows the diagram fitted and whole, with its source and copy one click away.
- Re-renders when the palette changes; the Sidebar's own docking, splitting, and per-Session tab persistence still apply.

The chat's code block stays as written, so copying or quoting the source still works. A change to the chat's DOM can make this page miss diagrams; it does not change the transcript.

## What it deliberately does not do

- It does not modify DeepSeek Harness or render inline in the transcript. Page registration uses public extension points: `ctx.sidebarRightTabs`, `sidebar.right.pane.tab`, and the `ctx.locale` / `ctx.slots` services. Finding diagrams reads the chat's rendered DOM, which is not a public API and is the main compatibility risk.

## How it finds diagrams

The chat renders an unknown language as a plain code card with no language attribute, so the page reads the first declaration line and accepts:

- `graph` / `flowchart` followed by a direction (`TB`, `TD`, `BT`, `RL`, `LR`);
- a known diagram keyword such as `sequenceDiagram`, `classDiagram`, `stateDiagram`, `erDiagram`, `gantt`, `pie`, `journey`, `gitGraph`, `mindmap`, `timeline`, `xychart-beta`, or `quadrantChart`;
- leading blank lines, `%%` comments, and a YAML front-matter block.

Mermaid's own parser is the final word: a source that fails to render shows the failure notice and its source instead of a diagram.

## Viewing

The card is a fitted preview. A wheel over the card scrolls the page; the preview does not zoom or pan, because doing so would conflict with page scrolling.

Click the diagram or **Enlarge** to open the full-screen view. It is a portal on `document.body`, so the Sidebar's scroll container cannot clip it; on DSH Desktop it starts below the native title bar. The view keeps no state once the card is gone.

- The wheel zooms around the pointer. **−**, **+**, the percentage, **Fit**, and **Close** sit in the top bar.
- Dragging pans.
- `+` and `-` zoom from the center (`=` and `_` do the same). `0` fits the diagram to the window. `Esc` closes the view.

## Install

You need DeepSeek Harness with the right Sidebar. The commands use the `web` profile; use `desktop` for DSH Desktop. In the Web GUI or Desktop, **Plugins → Add plugin** accepts the npm package, the release tarball, or a checkout directory. No minimum DSH version is declared: `engines.dsh` is `*`.

Client plugins load with the page. After installing, hard-refresh the Web GUI or reopen DSH Desktop. Restarting only the host does not update an already open page.

### From the plugin index

The repository publishes a format 1 index at `https://raw.githubusercontent.com/Natsubrei/dsh-mermaid-panel/main/index.json`. Turn on **Custom plugin indexes** under **Plugins → Experimental plugins**, then open **Discover**, choose **Add index source**, and install **Mermaid diagrams**. The index entry installs from a pinned git commit with `git`, not the release asset.

### From npm

The npm package is `dsh-mermaid-panel`. Installing it does not clone the repository:

```sh
dsh plugin --profile web add dsh-mermaid-panel
```

That follows the `latest` dist-tag. To pin a release, append `@` and the `version` field from `package.json`.

### From the GitHub release

Each release uploads one asset named `dsh-mermaid-panel.tgz`, so this URL stays stable:

```sh
dsh plugin --profile web add https://github.com/Natsubrei/dsh-mermaid-panel/releases/latest/download/dsh-mermaid-panel.tgz
```

### From a checkout

`client.js` and `client.mermaid.js` are committed, so installing the checkout needs no build. From the repository root:

```sh
dsh plugin --profile web add .
```

Build only after source changes: `pnpm install && pnpm run build`, then install the directory again. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Layout

| File | Role |
| --- | --- |
| `src/client.jsx` | The page: page type, cards, DOM scan, and full-screen view. Built into `client.js`. |
| `src/diagram-source.mjs` | Which sources are diagrams, their keys, and whether a scan changed. |
| `src/scan-scope.mjs` | Whether a mutation batch can change the sources. |
| `src/viewport.mjs` | Fit ratio, wheel factor, and zoom. |
| `src/render-policy.mjs` | Streaming keep rule and the one-at-a-time render queue. |
| `client.js`, `client.mermaid.js` | Committed build artifacts; a Git install needs no build. `client.mermaid.js` is the 3.5 MB engine. |

## How to reach it

Open the right Sidebar and pick **Mermaid**. The page type contributes one guide capsule; if no other page type contributes one, the Sidebar opens this page directly instead of the guide page. That seeding rule belongs to the Sidebar, not this plugin.

## Limits

- The page reads the DOM of the conversation that is on screen. If the chat's code-card markup changes, the page may show its empty state until the selectors are updated.
- Sources are read from what the chat has mounted, so history the chat has not rendered yet (virtualized or collapsed) is not included.
- The engine is a 3.5 MB chunk, downloaded once per page load when the first diagram appears.
- The full-screen view refits a diagram that changes while it is open unless you have already zoomed or panned.

## Project

Maintainer: [Natsubrei](https://github.com/Natsubrei). Questions and bugs go to [Issues](https://github.com/Natsubrei/dsh-mermaid-panel/issues). Vulnerability reports stay off the public issue list; see [SECURITY.md](SECURITY.md).

[Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [License](LICENSE) (MIT)
