# dsh-mermaid-panel

English | [中文](README.md)

`dsh-mermaid-panel` is a client plugin for DeepSeek Harness (DSH). It adds a Mermaid page to the right Sidebar and displays the Mermaid diagrams in the current conversation. The plugin does not modify the conversation transcript, and it does not hide or replace its code blocks.

> **Package name**: This project is published as `dsh-mermaid-panel`. `dsh-mermaid` belongs to [MrmoLabs/dsh-mermaid](https://github.com/MrmoLabs/dsh-mermaid), which renders diagrams inline in the conversation. The two plugins can be installed together.

## Screenshots

![Mermaid page in the right Sidebar](https://raw.githubusercontent.com/Natsubrei/dsh-mermaid-panel/main/docs/images/sidebar.png)

The conversation's Mermaid source is on the left; the diagram rendered by the Mermaid page is on the right.

![Full-screen viewer](https://raw.githubusercontent.com/Natsubrei/dsh-mermaid-panel/main/docs/images/fullscreen.png)

The Mermaid full-screen viewer.

## Features

- Registers a `Mermaid` page type in the right Sidebar and provides a guide entry for that page when the Sidebar is empty.
- Scans the rendered conversation for code blocks that begin with a Mermaid declaration and renders them as diagrams in conversation order; shows an empty state when there are no diagrams.
- Fits each diagram to the width of its card, shows the whole diagram, and provides controls to view and copy the source.
- Renders diagrams again when the interface palette changes. The Sidebar's docking, splitting, and per-Session tab state remain unchanged.

## Installation

### Requirements

A DeepSeek Harness build with the right Sidebar is required. The plugin declares no minimum DSH version (`engines.dsh` is `*`); the plugin has been verified in the Web GUI of DSH 0.3.0-rc.2. The commands below use the `web` profile. For DSH Desktop, use the `desktop` profile.

Client plugins load with the page. After installation or an update, reload the Web GUI with a hard refresh, or reopen DSH Desktop. Restarting only the host does not update an open page.

In the Web GUI or DSH Desktop, npm packages or GitHub Release assets can also be installed through **Plugins → Add plugin**.

### From the plugin index

The repository publishes a format 1 plugin index:

`https://raw.githubusercontent.com/Natsubrei/dsh-mermaid-panel/main/index.json`

Open **Plugins**, enable **Custom plugin indexes** under **Experimental plugins**, then open **Discover**, choose **Add index source**, and install **Mermaid diagrams**. The index entry installs from a pinned commit through `git`; it does not download the Release asset.

### From npm

The npm package is `dsh-mermaid-panel`. This method does not clone the Git repository:

```sh
dsh plugin --profile web add dsh-mermaid-panel
```

The command uses the `latest` dist-tag. To pin a version, append `@` and the `version` value from `package.json` to the package name.

### From the GitHub Release

Each release provides an asset named `dsh-mermaid-panel.tgz` at a stable URL:

```sh
dsh plugin --profile web add https://github.com/Natsubrei/dsh-mermaid-panel/releases/latest/download/dsh-mermaid-panel.tgz
```

## Usage

1. Open the right Sidebar and choose **Mermaid**.
2. Each card displays the whole diagram at the width of the page. A wheel over a card scrolls the Sidebar page; the card itself does not zoom or pan.
3. Click a diagram or **Enlarge** to open the full-screen viewer. On DSH Desktop, it starts below the native title bar.
4. The full-screen viewer supports the following operations:
   - wheel zoom around the pointer;
   - drag to pan;
   - the **−**, **+**, zoom percentage, **Fit**, and **Close** controls in the top bar;
   - `+`/`-` or `=`/`_` to zoom from the center, `0` to fit the window, and `Esc` to close.

Closing the full-screen viewer does not retain its zoom and pan state.

## Diagram detection

The chat interface displays an unrecognized language as an ordinary code card with no language attribute. The plugin therefore reads the declaration line of a code block and accepts the following forms:

- `graph` or `flowchart` followed by a direction: `TB`, `TD`, `BT`, `RL`, or `LR`;
- a Mermaid diagram keyword, such as `sequenceDiagram`, `classDiagram`, `stateDiagram`, `erDiagram`, `gantt`, `pie`, `journey`, `gitGraph`, `mindmap`, `timeline`, `xychart-beta`, or `quadrantChart`;
- blank lines, `%%` comments, and YAML front matter before the declaration line.

Mermaid's parser determines whether a diagram is valid. A source that cannot be rendered shows the error notice and its source instead of a diagram.

## Design and limitations

- The plugin does not modify DSH and does not render diagrams inline in the conversation; diagrams appear only on the Mermaid page in the right Sidebar. The code blocks in the conversation remain unchanged, so copying, quoting, and reading the source back remain unaffected.
- Page registration uses public extension points: `ctx.sidebarRightTabs`, `sidebar.right.pane.tab`, and the `ctx.locale` and `ctx.slots` services. The diagram source is read from the rendered DOM of the conversation; this DOM is not a public API and is the main compatibility risk. If the chat's code-block markup changes, the page can show an empty state until the selectors are updated.
- Only content mounted by the chat is included. History that is virtualized or collapsed does not appear on the Mermaid page.
- The Mermaid engine is a separate file of about 3.5 MB, downloaded once per page load when the first diagram appears.
- Unless the user has zoomed or panned, the full-screen viewer fits the diagram again when it changes.

## Development

File roles are in [AGENTS.md](AGENTS.md); local development, build, test, and release steps are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Project

Maintainer: [Natsubrei](https://github.com/Natsubrei). Submit questions and bug reports to [Issues](https://github.com/Natsubrei/dsh-mermaid-panel/issues). For vulnerability reports, follow [SECURITY.md](SECURITY.md); do not post them to the public issue list.

[Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [License](LICENSE) (MIT)
