# Changelog

All notable changes to this project are documented in this file. Dates follow the release commits, in `+0800`.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.8] - 2026-12-14

### Changed

- The READMEs are more concise and use a formal style; they include screenshots of the Sidebar page and the full-screen viewer, and keep developer detail in `CONTRIBUTING.md` and `AGENTS.md`.

## [0.1.7] - 2026-12-14

### Changed

- The default README is now Chinese; the English translation is in `README.en.md`.
- The empty page centers a Mermaid mark above its message, and cards use the interface border. Diagrams narrower than a card are centered instead of hugging the left edge.

### Fixed

- **Enlarge** is hidden while a card shows its source, so it cannot open an empty full-screen view.
- The full-screen view starts below the native title bar on DSH Desktop.

## [0.1.6] - 2026-11-19

### Changed

- A long conversation draws its diagrams as you scroll to them. Opening the page no longer renders every diagram at once.

### Fixed

- Loading the diagram engine leaves no globals behind: `window.mermaid` and the engine's other names are restored after it loads.
- The full-screen view zooms only over the diagram, and the page behind it cannot be focused or scrolled while it is open.

## [0.1.5] - 2026-11-04

### Changed

- Diagram keywords track Mermaid 11.17.2. `zenuml` is no longer treated as a diagram. A bare `graph` or `flowchart` still needs a direction, and `info` is still ignored.

### Fixed

- An edit that keeps the same source length updates the card. A new diagram earlier in the conversation no longer remounts the later cards.
- A diagram larger than the window fits inside the full-screen view. The wheel treats a line-mode notch as 16 pixels. A diagram that changes while the view is open refits, unless you have already zoomed or panned.
- A failed render of an unchanged source shows the failure notice. A longer source that is still being streamed keeps the previous diagram.
- Renders run one at a time, so one diagram cannot clear the engine state of another.

## [0.1.4] - 2026-10-23

### Changed

- The package name is `dsh-mermaid-panel`. `dsh-mermaid` belongs to [MrmoLabs/dsh-mermaid](https://github.com/MrmoLabs/dsh-mermaid), so the two could not be installed in one profile under one name.
- Install names are `dsh-mermaid-panel` and the asset `dsh-mermaid-panel.tgz`. The package name before this version was `dsh-mermaid`.

## [0.1.3] - 2026-10-22

### Changed

- Each diagram is drawn whole, fitted to the card's width. The page scrolls. Cards no longer shrink to share the visible height.
- The card does not zoom or pan. Click the diagram, or **Enlarge**, to open the full-screen view. The wheel, drag, and `+` / `-` / `0` / `Esc` work there.

## [0.1.2] - 2026-10-21

### Changed

- The right-Sidebar page type id dropped its `@local` prefix. A Sidebar tab saved under the old id does not reopen; pick **Mermaid** on the guide page again.

## [0.1.1] - 2026-10-21

### Added

- First installable build, published as `dsh-mermaid`, with `client.js` and `client.mermaid.js` committed so a Git install needs no build.

[Unreleased]: https://github.com/Natsubrei/dsh-mermaid-panel/compare/v0.1.8...HEAD
[0.1.8]: https://github.com/Natsubrei/dsh-mermaid-panel/compare/v0.1.7...v0.1.8
[0.1.7]: https://github.com/Natsubrei/dsh-mermaid-panel/compare/v0.1.6...v0.1.7
[0.1.6]: https://github.com/Natsubrei/dsh-mermaid-panel/compare/v0.1.5...v0.1.6
[0.1.5]: https://github.com/Natsubrei/dsh-mermaid-panel/compare/v0.1.4...v0.1.5
[0.1.4]: https://github.com/Natsubrei/dsh-mermaid-panel/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/Natsubrei/dsh-mermaid-panel/releases/tag/v0.1.3
[0.1.2]: https://github.com/Natsubrei/dsh-mermaid-panel/commit/b2d8621
[0.1.1]: https://github.com/Natsubrei/dsh-mermaid-panel/commit/ecd99cd
