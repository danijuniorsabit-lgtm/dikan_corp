Do all tasks below, then run npm run build + npm run lint + npm run lint:styles, commit and push to main. Use "е" instead of "ё" in all site text. Do not invent specs or prices.

CONTEXT
The files were unpacked into the project root:
- veles-agro-products.json (8 items of manufacturer "Veles Agro", extracted from the DIKAN brochure: 6 machines + 2 equipment modules)
- src/assets/images/products/veles-agro/*.webp (already optimized WebP photos)
Use the SAME mechanism that already serves existing product photos (/images/products/... -> dist). Verify every new photo URL is present in dist/ and returns 200 under `npm run preview`.

TASK 1 — Merge data (products.json is the single source of truth)
a) Read the existing shape of src/templates/data/products.json and map the new fields onto it (keep existing key names; add new ones only where missing). Add all 8 items to BOTH src/templates/data/products.json and its mirror public/data/products.json.
b) Add to EVERY item (old and new): "manufacturer", "manufacturerSlug" and "type" ("machine" or "equipment"):
   - existing JK Machinery items (JCM, JCR, JCC, JGC, JGD, JGT, JHS, JHP...) -> "JK Machinery" / "jk-machinery" / machine
   - existing transport items (Нории НЗ/НЗЕ, Конвейеры скребковые КЦ/КЦЕ, Конвейеры ленточные КЛ-С) -> "Агропромтехника" / "agropromtekhnika" / machine
   - new items keep the values from veles-agro-products.json
c) Items with "price": null must display "Цена по запросу" everywhere (cards, detail page, search overlay, similar products). Make sure the shared price formatter ("от N млн ₸") does not break on null.
d) Existing items in src/templates/data/equipment.json (accessories from the client leaflet): add "manufacturer": "DIKAN", "manufacturerSlug": "dikan" (provisional, to be confirmed by the client; keep it in one obvious place so it is a one-word change).

TASK 2 — "Наши продукты" (products.html): working manufacturer filter
- Show only items with type == "machine" (equipment-type items must NOT appear here).
- Filter bar above the grid: pills "Все" + one pill per manufacturer that really has items on this page, generated from the data (expected: JK Machinery, Veles Agro, Агропромтехника), each with a count, e.g. "Veles Agro (6)".
- Client-side show/hide using data-manufacturer on each card. Buttons with aria-pressed, aria-live status "Показано N из M". Empty state "По выбранному производителю ничего не найдено" with a "Сбросить" button.
- Sync with URL: ?maker=veles-agro selects the pill on load; changing the pill updates the URL (history.replaceState); back/forward works. Invalid value falls back to "Все".
- Works without layout jump; desktop: one row of pills; mobile (<=768px): horizontally scrollable row, pills min 44px high, no wrapping circles.
- The previous category filter was removed earlier because it did not work. This one MUST work: verify with a headless browser (Playwright, as before): click every pill, check visible card counts, test ?maker=, test back button, test mobile 375px. Fix until all pass.

TASK 3 — "Оборудование" (equipment.html)
- Render the existing equipment.json groups AS IS, plus a new group "Модули платформы AGRO SHIFT (Veles Agro)" built from products.json items with type == "equipment" (modul-hermes, modul-perseus). These cards show photo, name, shortDescription, "Цена по запросу", and link to product-detail.html?slug=<slug> ("Подробнее").
- Same manufacturer filter component (reuse the one from TASK 2, do not duplicate code): pills generated from the data on THIS page (expected: DIKAN, Veles Agro; add JK Machinery only if some item has it). Hide the whole filter bar if only one manufacturer exists. Group headings must hide when all their cards are filtered out.
- Keep the rule from before: no cards without a real photo.

TASK 4 — Product detail page for the new items (product-detail.html?slug=...)
- Must work for slugs: kolesnitsa, agro-shift, artemida, hercules, kronos, zeus, modul-hermes, modul-perseus.
- No 3D tab (no .glb for them), gallery from "images", title from "title", "description" paragraph, NEW block "Особенности" rendering the "features" list as a clean check-list, a row "Производитель: Veles Agro", price "Цена по запросу" and the existing CTA "Узнать цену" (WhatsApp form).
- No spec table for these items (the brochure has none): hide empty specs sections instead of showing empty rows.
- agro-shift page: block "Модули платформы" with cards linking to modul-hermes and modul-perseus; module pages: link "Применяется в платформе AGRO SHIFT" back to agro-shift (field "parent").
- "Похожие решения": same manufacturer + same type first, never the current item.
- Update <title>/meta/JSON-LD Product (brand = manufacturer) via the existing client-side mechanism. Breadcrumbs: Главная > Наши продукты (or Оборудование for equipment) > item.

TASK 5 — Search overlay
Include the 8 new items (search by name, model, category, manufacturer). Show the manufacturer next to the category in each result.

TASK 6 — Final QA + report
Report: list of changed files, counts per manufacturer on each page, result of every browser test (desktop 1440 and mobile 375), any console errors, dist size before/after. Delete temporary test scripts/screenshots from the repo before committing.
