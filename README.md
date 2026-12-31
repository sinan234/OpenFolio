# OpenFolio

[![CI](https://github.com/sinan234/OpenFolio/actions/workflows/ci.yml/badge.svg)](https://github.com/sinan234/OpenFolio/actions/workflows/ci.yml)

**Design and export a personal portfolio without writing code.**

OpenFolio is a local-first visual portfolio builder for designers, developers, and other makers. Start from a dedicated homepage, then enter the studio to build a responsive portfolio with editable sections, images, typography, design presets, and live previews. Export a static website, an editable React project, or a complete backup whenever you are ready.

> **Project status:** OpenFolio is in active pre-release development. The editor and exports work locally; the limits below are still being addressed.

## What you can do

- **Build visually:** Add hero, metrics, projects, experience, skills, image, gallery, standalone text, contact, custom HTML, and composed sections. Reorder, duplicate, hide, and lock sections.
- **Compose within a section:** Add text, images, cards, buttons, badges, quotes, expandable details, and YouTube or Vimeo videos to a responsive twelve-column grid. Drag elements to reorder them, or use the Inspector's move controls. Set each element's width for desktop, tablet, and mobile.
- **Show your work:** Upload and reuse images across layers, set project covers and gallery frames, and control crop, focus, placement, and image descriptions.
- **Shape the design:** Choose from seven color systems and five page compositions. Set global fonts and type scale, then override individual text elements or selected words.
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

Open the local URL printed by Vite for the homepage. Choose **Open studio** or visit `/studio` to edit the starter portfolio. Visit `/showcase` to view a complete fictional portfolio built with the same editor and export renderer. **Edit this example** copies it into the studio as an undoable change. On Vercel, `vercel.json` keeps the studio and showcase routes working after a refresh.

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
| **Inspector** | Edit the selected section's content, media, text, layout, style, and motion. |

Select a section on the canvas or in Layers to edit it. Double-click supported text for inline editing. Right-click text to open its formatting popup; selecting words first applies formatting to that range. The Inspector's **Text** tab and the canvas formatting button provide keyboard and touch access. On narrow screens, use the bottom **Blocks**, **Canvas**, and **Inspector** tabs.

Select a heading, image, button or card to show its handles. Drag the move icon to position it, use side handles for width and corners for width and height. Arrow keys nudge by one pixel, or ten with Shift. Shift-click elements within a section to group them. Escape returns to the section. Use Layers to find hidden elements. Set desktop, tablet and mobile positions separately.

Open **Design → Site colours** to customise the active light or dark palette. Link an element to a swatch or enter a specific HEX, RGB or HSL value. A site can embed one WOFF2 font up to 500 KB. Snapshots let you compare sections and insert a saved section as an independent copy.

Choose **Preview in new tab** (the play icon next to Fit width) to open a snapshot of your current portfolio, including local images. Open another preview to see later changes. The preview URL is local to your browser.

For a composed section, choose **Compose a section** in Blocks. Add elements in the Inspector, then use the grip on a canvas element or the Inspector outline to reorder within that section. The up and down buttons offer a keyboard-accessible alternative. Select an element to edit its text, media, surface, link, and responsive column width. Video embeds accept HTTPS YouTube and Vimeo URLs only; invalid URLs display a placeholder until corrected.

The **Fit width** control keeps the complete portfolio width visible; scroll vertically to see the full page. Divider handles resize the desktop side panels, including with the arrow keys when focused. The studio's appearance and the portfolio's light, dark, or system appearance are separate controls in the top bar.

## Export formats and data

| Format | Use it for |
| --- | --- |
| Static site ZIP | Host the generated HTML, CSS, JavaScript, and uploaded images on a static host. |
| Single HTML file | Share or archive one portable page, with images embedded. |
| React and TypeScript ZIP | Continue development in an editable Vite project with media in `public/assets`. |
| OpenFolio JSON | Back up or move the complete editable document and its images. |
| Print resume | Print or save a resume as PDF from your browser. |

OpenFolio stores document metadata, snapshots, and saved brand styles in browser `localStorage`; uploaded image files are stored in IndexedDB. Image uploads accept JPG, PNG, WebP, AVIF, and GIF up to 12 MB. Large still images are resized or compressed to WebP when useful. Export an OpenFolio JSON backup before clearing browser data or moving to another device: the backup embeds the images so they can be restored together. Version-one documents migrate to version two when loaded. If browser storage fails, the studio shows a save error.

The starter portfolio includes a generated portrait of a fictional person so image-led designs can be previewed immediately. Replace it with your own image in the Hero's **Media** tab. The editor does not require an account or a backend. GitHub import calls GitHub's public API when requested. Inter is loaded through Google Fonts where available; system font fallbacks are used when it is unavailable. Custom HTML is displayed in a sandboxed iframe with a restrictive content policy.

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

The static and React exports use the same document model. New block features should be implemented in both renderers and covered by export tests. Media assets are referenced by stable IDs in the document and bundled with both site ZIP formats.

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) for setup, coding guidance, and the checks expected in a pull request. Bug reports should include reproduction steps, the affected browser, and the export format if relevant.

## Current limits

- Composed sections have a responsive grid and draggable elements. Move items between composed sections using their handles or the Inspector. Fixed template fields remain within their section. Groups support shared selection and styling, without nested layout containers.
- Export targets currently include static HTML and React/Vite; Next.js and Astro exporters are not implemented.
- The resume output is a print view rather than a generated PDF file.
- GitHub import uses the public API and can be rate-limited.
- Readability checks catch likely contrast and clipping issues on solid backgrounds; gradients and imagery need a visual review.
- The editor creates a single optimized image file per upload. Responsive `srcset` variants and image-aware contrast analysis are not yet available.

## License

OpenFolio is licensed under the [MIT License](LICENSE).
