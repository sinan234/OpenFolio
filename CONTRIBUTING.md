# Contributing to OpenFolio

Thanks for helping improve OpenFolio. The project is in active pre-release development, so please check existing issues before starting a large change.

## Development setup

Use a supported Node.js LTS release (Node.js 22 or newer) and npm.

```bash
npm ci
npm run dev
```

Before opening a pull request, run:

```bash
npm run test
npm run build
```

## Making a change

1. Open an issue for a substantial feature or behavior change so the scope can be discussed first.
2. Keep pull requests focused and explain the user-facing result.
3. Add or update tests for document migrations, import/export behavior, and other changes that could cause data loss or break published portfolios.
4. Keep the live canvas, static export, and React export aligned. A block or typography change is incomplete if it appears in only one output.
5. Preserve compatibility with existing version-one `PortfolioDocument` files when extending the schema. Validate new values at the document boundary.
6. Include a screenshot or short recording for visible editor changes when practical.

## Reporting a bug

Include the steps to reproduce, what you expected, what happened, browser and operating system, and whether the problem occurs in the editor or an exported site. A small OpenFolio JSON example helps, but remove personal details before attaching it.

## Code map

- `apps/studio`: editor UI, local persistence, and tests.
- `packages/schema`: document validation and defaults.
- `packages/blocks`, `packages/themes`, `packages/typography`: rendering and design behavior.
- `packages/importers`, `packages/exporters`: portable inputs and outputs.

The [README](README.md) describes the product, supported exports, and current limits.
