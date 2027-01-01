# 🎨 OpenFolio

**Design your portfolio without writing code.**
Drag, drop, recolor, export — your work, presented your way.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-94.9%25-3178c6.svg)](https://www.typescriptlang.org/)
[![Live demo](https://img.shields.io/badge/demo-open--folio.pages.dev-brightgreen.svg)](https://open-folio.pages.dev/)

**[Try the live demo →](https://open-folio.pages.dev/)** · [Open the studio](https://open-folio.pages.dev/studio) · [Report a bug](https://github.com/sinan234/OpenFolio/issues)

## Why I built this

People have good work and no portfolio, because building one means learning a framework, picking a template that looks like everyone else's, or paying for a website builder. OpenFolio is the middle path: a visual editor where you arrange sections, drop in your projects and images, change colors and design until it feels like you — then export a site you own. No account, no lock-in. Your data stays in your browser.

## What you can do

- **Build visually** — hero, projects, experience, skills, metrics, gallery, text, contact, and custom HTML sections; edit any element inline
- **Make it yours** — 7 color systems, 5 compositions, typography and brand styles, with live contrast/readability checks
- **Preview everywhere** — desktop, tablet, and mobile while you edit
- **Bring your data** — import OpenFolio JSON, JSON Resume, or your GitHub profile
- **Export and own it** — static site ZIP, single HTML file, React + TypeScript ZIP, JSON, or a print-ready resume
- **Private by default** — local-first; your portfolio lives in localStorage/IndexedDB, not on a server

## Quick start

Just want to build a portfolio? **[Open the studio](https://open-folio.pages.dev/studio)** — nothing to install.

To run it locally (Node 22+):

```bash
git clone https://github.com/sinan234/OpenFolio.git
cd OpenFolio
npm install
npm run dev
```

## Built with

TypeScript · React · a shared document model across the studio and exporters

## Architecture

```text
apps/studio        visual editor (canvas, layers, design, inspector)
packages/schema    portfolio document model
packages/themes    color systems + compositions
packages/typography
packages/blocks    hero / projects / experience / skills / …
packages/motion
packages/importers OpenFolio JSON · JSON Resume · GitHub
packages/exporters static ZIP · single HTML · React+TS · JSON · print resume
```

One document model drives the editor, preview, and every export — so what you design is exactly what ships.

## Current limits

Honest list, because trust matters: no Next.js/Astro export yet, resume export is a print view, GitHub import is subject to GitHub rate limits, contrast checks are limited on gradients/images, and exported images have no responsive `srcset` yet.

## Contributing

Contributions are welcome — especially design systems, blocks, exporters, and accessibility fixes. Start with [CONTRIBUTING.md](CONTRIBUTING.md), then look for a [good first issue](https://github.com/sinan234/OpenFolio/labels/good%20first%20issue). Found a bug? [Open an issue](https://github.com/sinan234/OpenFolio/issues) with steps to reproduce.

## License

[MIT](LICENSE) — use it, fork it, build your portfolio with it.
