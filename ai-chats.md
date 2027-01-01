for lovable ai prompt was - 

Build a polished, production-quality responsive company search web app for the FileSure take-home assessment. Project name: FileSure Company Search.
CRITICAL DATA REQUIREMENT:
The authoritative dataset is the public CSV at https://careers.filesure.in/public/data/companies.csv . Fetch and inspect this exact CSV first. Determine its real headers and data types; do not assume column names. Import all 600 records into the repository as a local static data asset (for example public/data/companies.csv or a generated JSON file) so the deployed app works without runtime dependency on the source URL. Preserve every original field and record. Do not fabricate, substitute, or silently drop records. Add a small data validation script or documented validation that confirms row count and required searchable fields. If the URL cannot be fetched, do not create fake company records: build the full UI and robust data-loading/error state, clearly tell me that dataset import is blocked, and leave an obvious one-step place to add the CSV.
PRODUCT:
A professional company lookup tool for Indian CAs, lawyers, compliance professionals and business owners. Brand: FileSure. Headline: “Find the right company. Every time.” Use a refined, trustworthy legal/fintech aesthetic: warm off-white canvas, deep navy typography, restrained teal/emerald accents, subtle borders, excellent whitespace, crisp typography, tasteful micro-interactions. Avoid generic AI gradients, excessive glassmorphism, oversized hero sections and dashboard clutter. Design desktop and mobile deliberately.
FUNCTIONAL REQUIREMENTS:
1. Search registered/current company name, previous/old names, CIN/company number, and any other relevant identifiers actually present in the CSV.
2. Typo-tolerant fuzzy search (use Fuse.js or a well-justified equivalent). Normalize case, whitespace, punctuation and common legal suffix variations without destroying meaningful distinctions. Support partial matches, misspellings, token reordering where practical, and exact CIN/number prioritization. Never let fuzzy results hide exact matches.
3. Show ranked results with clear match context (e.g. matched current name, previous name, or CIN), match score/confidence in user-friendly terms, and enough distinguishing metadata to distinguish near-twins. Display real fields from CSV only. Highlight matching terms where practical.
4. Filters for state and company status, derived dynamically from dataset values. Include clear/reset filters and result count.
5. Empty initial state with helpful example query guidance, but don't invent real example companies; use neutral examples based on actual dataset after import.
6. Clear no-results state that explains how to broaden the search: check spelling, try a shorter name, search by CIN, remove filters. Provide a one-click clear filters/search action.
7. Handle blank input, whitespace, punctuation-only input, very long input, malformed records, missing fields, loading, CSV parse errors and dataset unavailable state gracefully. Debounce search; avoid lag.
8. Detail view or expandable result panel showing all meaningful company fields, previous names, registered office/state, status, incorporation date, and identifiers when available. Do not invent missing fields. Copy CIN/company number and provide accessible feedback.
9. Keyboard accessible, semantic controls, visible focus, sensible tab order, screen-reader labels. Search shortcut / or Ctrl/Cmd+K if implemented. Mobile filters should be usable in a drawer/sheet or compact layout.
10. Add sorting options (best match, name A–Z, newest/oldest if dates exist). Pagination or progressive rendering if appropriate.
11. Include footer note that this assessment dataset is fictional/sample data if indicated by source, and avoid implying this is a live MCA registry or official legal advice. No false claims about MCA affiliation or real-time official records.
IMPLEMENTATION:
- React + TypeScript + Vite + Tailwind, clean reusable components, maintainable separation of data loading, normalization, search, filtering and UI.
- Client-side search is appropriate for 600 records; no unnecessary backend, authentication, database, API keys or paid services.
- Parse CSV robustly (Papa Parse or equivalent), correctly handle quoted commas, escaped quotes, BOM and multiline cells.
- Use a deterministic, explainable search pipeline. Include tests for exact current-name, old-name, CIN, typo, state/status filters, empty input and no matches. Add a README explaining architecture, search ranking, data provenance, setup, tests and deployment.
- Ensure npm build and lint/typecheck pass. Use no fake data to pad the app.
- Add polished favicon/wordmark treatment using simple iconography.
- Provide loading skeleton, empty, error and populated states.
- Use lucide icons consistently.
VISUAL STRUCTURE:
Top nav with FileSure wordmark and a subtle “Company search” label.
Compact hero with headline and one-line explanation.
Prominent search field with search icon, clear affordance, keyboard hint and concise helper text.
A compact results toolbar with count, active filters and sort.
Results as clean readable rows/cards: company name, CIN/identifier, status badge, state, incorporation date and match explanation. Clicking opens a side panel on desktop and accessible full-screen/modal sheet on mobile.
Filters for state and status.
Thoughtful footer.
QUALITY / ACCEPTANCE:
Before finishing, inspect the actual CSV and confirm all records are available in app. Test all core search scenarios against real dataset records, including near-twins and typos. Fix any issues discovered. Do not claim tests pass unless run. Ensure no horizontal overflow at mobile widths, no dead buttons, and no console errors. Make the first screen immediately understandable without instructions.
Also prepare the repository for GitHub connection and public deployment. Do not publish anything or connect external accounts without my action.
