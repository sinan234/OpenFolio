# OpenFolio

[![CI](https://github.com/sinan234/OpenFolio/actions/workflows/ci.yml/badge.svg)](https://github.com/sinan234/OpenFolio/actions/workflows/ci.yml)

**Design and export a personal portfolio without writing code.**

OpenFolio is a local-first visual portfolio builder for designers, developers, and other makers. Build a responsive portfolio with editable sections, typography, design presets, and live previews. Export a static website, an editable React project, or your portfolio data whenever you are ready.

> **Project status:** OpenFolio is in active pre-release development. The editor and exports work locally; the limits below are still being addressed.

## What you can do

- **Build visually:** Add hero, metrics, projects, experience, skills, contact, and custom HTML sections. Reorder, duplicate, hide, and lock sections.
- **Shape the design:** Choose from six color systems and five layout presets. Set global fonts and type scale, then override individual text elements or selected words.
- **Preview responsive layouts:** Switch between desktop, tablet, and mobile canvases. Resize the editor panels, fit the portfolio to the available width, or use focus mode.
- **Edit content in place:** Double-click supported text to edit it. Right-click text for formatting, including font, size, weight, color, highlighting, and links.
- **Bring content in:** Import an OpenFolio JSON file, a JSON Resume file, or a public GitHub profile.
- **Take your work out:** Download a static site ZIP, a single HTML file, an editable React and TypeScript project, or a portable JSON backup. Open a print-friendly resume view.
- **Work locally:** Edits and named snapshots are stored in your browser. Undo and redo are available during the editing session.

## Quick start

You need **Node.js 22 or newer** and npm. Use a supported LTS release for development.

```bash
git clone https://github.com/sinan234/OpenFolio.git
cd OpenFolio
npm ci
npm run dev
```

Open the local URL printed by Vite.

```bash
npm run test    # run the regression suite
npm run build   # type-check and create a production build
npm run preview # serve the production build locally
```

## How the editor works

| Area | Purpose |
| --- | --- |
| **Blocks** | Add portfolio sections. |
| **Layers** | Select and reorder sections. |
| **Design** | Preview layouts, set global typography, save brand styles, and check readability. |
| **Canvas** | View and edit the portfolio at desktop, tablet, or mobile width. |
| **Inspector** | Edit the selected section's content, text, layout, style, and motion. |

Select a section on the canvas or in Layers to edit it. Double-click supported text for inline editing. Right-click text to open its formatting popup; selecting words first applies formatting to that range. The Inspector's **Text** tab and the canvas formatting button provide keyboard and touch access. On narrow screens, use the bottom **Blocks**, **Canvas**, and **Inspector** tabs.

The **Fit width** control keeps the complete portfolio width visible; scroll vertically to see the full page. Divider handles resize the desktop side panels, including with the arrow keys when focused. The studio's appearance and the portfolio's light, dark, or system appearance are separate controls in the top bar.

## Export formats and data

| Format | Use it for |
| --- | --- |
| Static site ZIP | Host the generated HTML, CSS, and JavaScript on a static host. |
| Single HTML file | Share or archive one portable page. |
| React and TypeScript ZIP | Continue development in an editable Vite project. |
| OpenFolio JSON | Back up or move the full editable document. |
| Print resume | Print or save a resume as PDF from your browser. |

OpenFolio stores the current document, snapshots, and saved brand styles in browser `localStorage`. Export a JSON backup before clearing browser data or moving to another device. Existing version-one documents load with default typography and layout settings.

The editor does not require an account or a backend. GitHub import calls GitHub's public API when requested. Inter is loaded through Google Fonts where available; system font fallbacks are used when it is unavailable. Custom HTML is displayed in a sandboxed iframe with a restrictive content policy.

## Project structure

| Path | Responsibility |
| --- | --- |
| `apps/studio` | React editor, local persistence, and tests. |
| `packages/schema` | Versioned portfolio document and validation. |
| `packages/themes` | Color systems and complete design presets. |
| `packages/typography` | Text styles and selected-word formatting. |
| `packages/blocks` | Portfolio section rendering and shared CSS. |
| `packages/motion-fx` | Motion behavior for published portfolios. |
| `packages/importers` | OpenFolio JSON, JSON Resume, and GitHub imports. |
| `packages/exporters` | Static, React, JSON, and resume output. |

The static and React exports use the same document model. New block features should be implemented in both renderers and covered by export tests.

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) for setup, coding guidance, and the checks expected in a pull request. Bug reports should include reproduction steps, the affected browser, and the export format if relevant.

## Current limits

- Sections can be reordered, but nested drag-and-drop layouts are not available.
- Export targets currently include static HTML and React/Vite; Next.js and Astro exporters are not implemented.
- The resume output is a print view rather than a generated PDF file.
- GitHub import uses the public API and can be rate-limited.
- Readability checks catch likely contrast and clipping issues on solid backgrounds; gradients and imagery need a visual review.

## License

OpenFolio is licensed under the [MIT License](LICENSE).
