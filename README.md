# Local PDF Financial Highlighter

Desktop Electron app that runs fully local, lets you choose one or more PDF files, parses core financial totals from a fixed-format statement packet, highlights important values, and shows metric deltas.

## Features

- Local desktop app (Electron + React + TypeScript)
- Multi-PDF file picker (`.pdf`)
- Deterministic parser for these fields:
  - Total Assets
  - Total Current Liabilities
  - Total Member Equity
  - Total Liabilities and Equity
  - Net Revenues
  - Gross Margin
  - Total Operating Expenses
  - Net Income
- Highlight cards with:
  - Parsed value
  - Source line
  - Page hint
  - Confidence level
  - Missing-field warnings
- Delta cards comparing the first selected file (base) vs last selected file (compare)

## Quick Start

```bash
npm install
npm run dev
```

This launches:
- Vite renderer on `http://localhost:5173`
- Electron desktop window

## Scripts

- `npm run dev` - run Electron + renderer in development mode
- `npm run test` - run unit and smoke tests
- `npm run build` - build renderer and compile Electron/parser TS
- `npm run package` - run build and launch packaged runtime entry
- `npm run start` - start Electron using compiled output

## How Parsing Works

1. Read PDF locally and extract text page-by-page.
2. Search for known labels/aliases in normalized lines.
3. Parse currency values including negatives in parentheses.
4. Return structured highlight result with confidence and source details.

## Assumptions

- PDF format is consistent with your sample statement packet.
- v1 uses text extraction only (no OCR for scanned image PDFs).
- Highlights are shown in the app UI (not annotations written back into the PDF).

## Extending Field Rules

Update parser mappings in `src/parser/parseFinancialHighlights.ts`:
- Add/edit `aliases` for each target metric
- Adjust amount selection logic if you prefer YTD values over first-column values
- Add validation heuristics or section guards for stricter matching
