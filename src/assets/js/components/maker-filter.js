import { qs, qsa } from '../utils/dom.js';

const ALL = 'all';
const PARAM = 'maker';

// Manufacturer filter (templates/components/ui/maker-filter.njk) — shared by
// products.html and equipment.html. Pure show/hide of server-rendered cards
// by their data-manufacturer slug; the selection lives in ?maker=<slug> so
// links are shareable and back/forward restore it.
export function initMakerFilters() {
  qsa('[data-maker-scope]').forEach((scope) => {
    const bar = qs('[data-maker-filter]', scope);
    if (!bar) return;

    const pills = qsa('[data-maker-value]', bar);
    const status = qs('[data-maker-status]', bar);
    const cards = qsa('[data-manufacturer]', scope);
    const groups = qsa('[data-maker-group]', scope);
    const empty = qs('[data-maker-empty]', scope);
    const values = new Set(pills.map((p) => p.dataset.makerValue));

    const normalize = (value) => (value && values.has(value) ? value : ALL);
    const fromUrl = () => normalize(new URLSearchParams(window.location.search).get(PARAM));

    const apply = (value) => {
      pills.forEach((pill) => {
        const active = pill.dataset.makerValue === value;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-pressed', String(active));
      });

      let visible = 0;
      cards.forEach((card) => {
        const match = value === ALL || card.dataset.manufacturer === value;
        card.hidden = !match;
        if (match) visible += 1;
      });
      groups.forEach((group) => {
        group.hidden = !qsa('[data-manufacturer]', group).some((card) => !card.hidden);
      });

      if (status) status.textContent = `Показано ${visible} из ${cards.length}`;
      if (empty) empty.hidden = visible > 0;
    };

    const select = (value) => {
      const next = normalize(value);
      apply(next);
      const url = new URL(window.location.href);
      if (next === ALL) url.searchParams.delete(PARAM);
      else url.searchParams.set(PARAM, next);
      window.history.replaceState(window.history.state, '', url);
    };

    pills.forEach((pill) => pill.addEventListener('click', () => select(pill.dataset.makerValue)));
    qs('[data-maker-reset]', scope)?.addEventListener('click', () => select(ALL));

    // Back/forward (incl. bfcache restores) — re-read the URL.
    window.addEventListener('popstate', () => apply(fromUrl()));
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) apply(fromUrl());
    });

    // An invalid ?maker= falls back to "Все" and is dropped from the URL.
    select(fromUrl());
  });
}
