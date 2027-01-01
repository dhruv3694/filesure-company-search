# FileSure Company Search

A polished, responsive company lookup for the FileSure take-home assessment. All search happens locally: no API keys, accounts, database, paid services or runtime calls to the source website.

## Setup and verification

Requires Node 22+ and npm (or Bun).

```sh
npm install
npm run dev             # Vite development server
npm run validate:data   # Exact source hash, 600 rows and original fields
npm test -- --maxWorkers=2
npm run typecheck
npm run lint
npm run build
```

Bun users can run `bun install` and the equivalent `bun run` commands. `bun.lock` is the committed reproducible dependency lock; npm installation resolves the versions in package.json. To pin an npm lock for your GitHub workflow, run `npm install` and commit its generated package-lock.json.

## Architecture

React 19 + TypeScript + Vite + Tailwind CSS 4. This environment's supported shell is **TanStack Start / TanStack Router**, rather than a standalone Vite SPA. It supplies routing, SSR and deployment support; company search itself is entirely client-side, with no application backend or server endpoints. TanStack Query caches the bundled local data.

- `public/data/companies.csv`: byte-for-byte authoritative source, also available as a public static file.
- `src/lib/company-data.ts`: Papa Parse, strict structural validation, plain string records and display formatters. A dynamic local raw import bundles the CSV, eliminating source-site runtime dependencies.
- `src/lib/company-search.ts`: normalization, Fuse.js index, exact-first deterministic ranking, filters and sorting.
- `src/components/`: reusable controls, result cards, responsive Radix detail sheets, loading / initial / no-results / data-error states.
- `src/routes/index.tsx`: URL-backed query, filters, sort and pagination; 180ms search debounce and keyboard shortcuts (`/` or Ctrl/Cmd+K).
- `src/test/company-search.test.ts`: search and integrity tests against the actual imported CSV, including all 600 exact CIN lookups.

## Data provenance

Source: https://careers.filesure.in/public/data/companies.csv

Fetched and inspected on 1 January 2027. **600 records; seven original fields; 90 nonempty previous names; ten states.** All rows and original values are preserved without deduplication. Multiple companies can share a name, but their company numbers distinguish them.

| Original field      | Observed type / meaning                                        |
| ------------------- | -------------------------------------------------------------- |
| company_number      | String; company identifier / CIN (never converted to a number) |
| name                | String; current registered name                                |
| old_name            | String; previous name, blank for 510 records                   |
| state               | String; ten distinct registered states                         |
| incorporated        | ISO `YYYY-MM-DD` date string                                   |
| status              | String; Active, Amalgamated, Strike Off, Under Liquidation     |
| paid_up_capital_inr | Numeric string; formatted as INR only for display              |

The CSV itself has no fictional-data statement or descriptive metadata. The UI calls it **sample assessment data** because this is the take-home dataset; it does not claim the source labels the records fictional. There is no registered-office address column, so no address is invented. This is not a live MCA registry, is not affiliated with MCA, and is not legal advice.

`npm run validate:data` checks parse errors, exact headers, all 600 rows, required populated fields, date and capital shapes, and SHA-256 against the original download. Runtime validation fails explicitly on corrupt CSV, wrong row count or missing searchable identifiers; it never silently drops records. Empty optional values show “Not provided” / “No previous name listed”.

To restore missing data: place the original CSV at **`public/data/companies.csv`** and run `npm run validate:data`. No extra configuration is needed. If intentionally replacing the assessment dataset, update the documented count and integrity hash rather than bypassing validation.

## Search ranking (explainable, not probabilistic)

Normalize Unicode, case, whitespace and punctuation; expand `pvt` → `private`, `ltd` → `limited`, `co` → `company`. Legal suffixes remain meaningful: private vs public is not removed. Original fields never change.

Best-match order:

1. Exact CIN, ignoring punctuation / spaces.
2. Exact normalized current name.
3. Exact normalized previous name.
4. Equal tokens in a different order.
5. Partial substring or all query tokens matching word prefixes.
6. Fuse.js approximate matches (threshold 0.34, ignore location, normalized and sorted-token keys).

Deduplicate matching fields **by record**, not company name, keeping the best field and preserving near-twins. Ties sort by score, name and CIN. An exact match cannot be hidden by fuzzy results in **Best match** order; explicitly choosing alphabetical/date sorting intentionally changes the order. UI labels are Exact / Strong / Close / Possible match, not misleading percentage probabilities. Each result names the matched field and shows the previous name if relevant.

State and status filters are exact and derived from actual values. Blank initial search is empty; selecting a filter without text browses all matching records. Whitespace is blank, punctuation-only input prompts a useful query, and searches over 200 characters return guidance. No-results offers a one-click clear action. Results paginate in groups of 15; dates support newest / oldest sorting. Missing fields never render invented values. Detail sheets have focus trapping, Escape dismissal and focus restoration; copying CIN announces success or clipboard unavailability.

## GitHub and deployment

The repository contains source, the exact dataset, tests, validation, favicon and documentation. No external account has been connected and nothing has been published. Connect GitHub and publish only when you choose to do so in Lovable.

The supported production target is Lovable's TanStack/Cloudflare deployment. `npm run build` produces the client and server output via the existing Vite configuration. This is **not** a bare-SPA `dist` upload: if self-hosting, use a TanStack Start-compatible deployment and the configured Cloudflare output. The data is bundled and does not depend on careers.filesure.in being reachable.
