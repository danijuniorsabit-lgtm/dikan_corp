Do all tasks below, then run npm run build + npm run lint + npm run lint:styles, commit and push to main. Use "е" instead of "ё" in all site text. Do not invent values: render exactly what is in the data file.

CONTEXT
veles-agro-specs.json (project root) contains technical data extracted from the Veles Agro catalog for items that are ALREADY in products.json (slugs: kolesnitsa, agro-shift, artemida, hercules, kronos, zeus, modul-hermes, modul-perseus). Structure per slug (all keys optional):
- specsTables: [{ title, columns: [model names], rows: [[label, unit, value-per-model...]], note? }]   (row length = 2 + columns.length; "—" means not specified)
- specsKV: [[label, value], ...]                (simple 2-column table for a single product)
- featuresAppend: [strings]                      (append to existing "features", skip duplicates)
- modulesList: [{ name, text, slug? }]           (modules of the AGRO SHIFT platform; slug = link to its own page if it exists)

TASK 1 — Merge the specs into products.json
- For every slug in veles-agro-specs.json, merge into BOTH src/templates/data/products.json and its mirror public/data/products.json (match by "slug"). Idempotent: running it twice must not duplicate anything. Do not touch price, images, manufacturer, type or other existing fields.
- Afterwards move veles-agro-specs.json to docs/data-sources/ (keep as a record, it must not end up in dist/).

TASK 2 — Render specs on the product detail page (product-detail.html?slug=...)
- New section "Технические характеристики" under the description. Hide the section if the product has no specs (do not show empty blocks); existing JK Machinery products keep their current specs block untouched.
- specsTables: one table per entry with its title as sub-heading. Columns: "Характеристика" | "Ед. изм." | one column per model. Zebra rows, header row styled in the site's dark/lime style, "—" shown muted. Long tables (ZEUS 6 models, KRONOS 5 models) must stay readable: wrap in a horizontally scrollable container on screens < 1024px with the first column (label) sticky, visible scroll hint (gradient edge), min-width per model column ~110px, no page-level horizontal overflow at 375px.
- If a table has more than one entry (KRONOS), show them one under another with their titles; "note" is rendered as small muted text under the table.
- specsKV: simple 2-column list (label / value), same visual style.
- features / featuresAppend: keep the "Особенности" check-list, now longer: if more than 8 items, show first 8 and a "Показать все (N)" toggle (accessible button with aria-expanded).
- modulesList (agro-shift): block "Сменные модули платформы" as cards (name + text). Cards with a slug link to product-detail.html?slug=<slug>; cards without slug are not links.
- Print-friendly: tables must not break mid-row when printing.
- Prices stay "Цена по запросу". No 3D tab for these items (as before).

TASK 3 — Catalog cards (products.html / equipment.html)
Optionally show up to 2 key specs on each Veles Agro card ONLY when they can be taken directly from specsTables without calculation: use the rows "Рабочая ширина" or "Ширина захвата" and "Требуемая мощность" (or "Тяговая потребность") and show the range across models (min–max of the first numeric value, e.g. "Ширина захвата: 3–6 м"). If any value is ambiguous, skip that spec for that card. Keep card height consistent (reserve space or hide the row for all cards in the row).

TASK 4 — About page: add a position to a team member
- Find the team card for "Динара Тен" (also appears as "Тен Динара Канатовна", photo ten-dinara.*) in the team data/template and set her position to "Коммерческий директор".
- Show the position under the name in the same style used for other members who already have a position; if no card shows a position yet, add a muted one-line subtitle style to the team card component (name bold, position below, wraps nicely at 375px) and make it render only when a position exists (other members stay unchanged).
- Careful: there may also be a member named "Динара Искакова" (founder). Do NOT merge, rename or delete anything. If both exist, only report it in the final message.

TASK 5 — QA + report
Headless browser checks (desktop 1440 and mobile 375): open the detail page of every slug listed above and verify: tables render with the right number of columns/rows (ZEUS 6 models x 18 rows, KRONOS two tables 3 and 5 models x 22 rows, ARTEMIDA 2 x 14, KOLESNITSA 2 x 11, HERCULES 3 x 11, modul-perseus 2 x 14), no horizontal page scroll, no console errors, "Показать все" toggle works, agro-shift module cards link correctly. Also open the About page and confirm the position under Динара Тен. In the report list any slug that failed. Remove temporary test scripts/screenshots before committing.
