// Up to 2 "key specs" for a catalog card, read straight from the item's
// specsTables (Veles Agro data) — never estimated. Shared by the Nunjucks
// `keyspecs` filter (plugins/nunjucks-pages.js) and product-detail.js's
// client-side card re-render, so both show the same thing.
//
// A cell counts only if it is a plain number ("6", "4,2") or a plain range
// ("100 - 120"); anything else ("от 160", "до 22", "—", text) makes the
// whole spec ambiguous and it is skipped for that card. The shown range is
// the smallest to the largest number found across all models/tables.

// Each spec is labelled with the row name exactly as it appears in the data.
const KEY_SPECS = [
  ['Рабочая ширина', 'Ширина захвата'],
  ['Требуемая мощность', 'Тяговая потребность'],
];

const CELL_RE = /^(\d+(?:,\d+)?)(?:\s*-\s*(\d+(?:,\d+)?))?$/;

const toNumber = (s) => Number(s.replace(',', '.'));
const toText = (n) => String(n).replace('.', ',');

function specRange(tables, rowLabels) {
  const numbers = [];
  let label = null;
  let unit = null;
  let found = false;

  for (const table of tables) {
    for (const row of table.rows || []) {
      if (!rowLabels.includes(row[0])) continue;
      found = true;
      if (unit !== null && unit !== row[1]) return null;
      unit = row[1];
      label = label || row[0];
      for (const cell of row.slice(2)) {
        const match = CELL_RE.exec(String(cell).trim());
        if (!match) return null;
        numbers.push(toNumber(match[1]));
        if (match[2]) numbers.push(toNumber(match[2]));
      }
    }
  }

  if (!found || !unit || numbers.length === 0) return null;
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  const value = min === max ? toText(min) : `${toText(min)}–${toText(max)}`;
  return { label, value: `${value} ${unit}` };
}

// -> [{ label, value }] (0–2 entries)
export function keySpecs(item) {
  const tables = Array.isArray(item?.specsTables) ? item.specsTables : [];
  if (tables.length === 0) return [];
  return KEY_SPECS.map((rows) => specRange(tables, rows)).filter(Boolean);
}
