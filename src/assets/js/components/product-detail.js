import { qs } from '../utils/dom.js';
import { formatPriceFrom, PRICE_ON_REQUEST } from '../utils/format.js';
import { keySpecs } from '../utils/key-specs.js';
import { initProductGallery } from './product-gallery.js';

const ARROW_RIGHT_SVG =
  '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M2 8h11.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);

const detailHref = (slug) => `/product-detail.html?slug=${encodeURIComponent(slug)}`;

// Mirrors product-card.njk's markup — the price/CTA button markup this
// builds must stay in sync with that template and ui/button.njk by hand,
// since this is a client-side re-render of server-rendered content.
function productCardHTML(item, { cta } = {}) {
  const specs = keySpecs(item);
  const specsHTML = specs.length
    ? `<dl class="product-card__keyspecs">${specs
        .map((s) => `<div><dt>${escapeHTML(s.label)}:</dt> <dd>${escapeHTML(s.value)}</dd></div>`)
        .join('')}</dl>`
    : '';
  const ctaText = cta === 'quote' ? 'Заказать КП' : 'Подробнее';
  const ctaHref = cta === 'quote' ? '/calculator.html' : detailHref(item.slug);

  return `
    <article class="product-card" data-category="${escapeHTML(item.category)}" data-manufacturer="${escapeHTML(item.manufacturerSlug)}">
      <div class="product-card__media">
        <img class="product-card__img" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" width="800" height="600" loading="lazy" decoding="async" />
        ${item.isNew ? '<span class="badge badge--corner">New</span>' : ''}
      </div>
      <div class="product-card__body">
        ${item.manufacturer ? `<p class="product-card__maker">${escapeHTML(item.manufacturer)}</p>` : ''}
        <div class="product-card__row">
          <span class="product-card__name">${escapeHTML(item.shortName || item.name)}</span>
          <span class="product-card__spec">${escapeHTML(item.specLabel)}</span>
        </div>
        ${specsHTML}
        <p class="product-card__price">${escapeHTML(formatPriceFrom(item.price))}</p>
        <a class="btn btn--primary btn--block" href="${ctaHref}">
          <span>${escapeHTML(ctaText)}</span>
          <span class="btn__icon" aria-hidden="true">${ARROW_RIGHT_SVG}</span>
        </a>
      </div>
    </article>
  `;
}

// "image" is the main photo, "images" the additional ones — de-duplicated so
// a data entry that repeats the main photo in "images" doesn't show it twice.
function galleryImages(item) {
  const extra = Array.isArray(item.images) ? item.images : [];
  return [...new Set([item.image, ...extra].filter(Boolean))];
}

function renderGallery(item) {
  const gallery = qs('[data-product-gallery]');
  if (!gallery) return;

  const mainImg = qs('[data-gallery-main]', gallery);
  if (mainImg) {
    mainImg.src = item.image;
    mainImg.alt = item.name;
  }

  const badge = qs('[data-gallery-badge]', gallery);
  if (badge) badge.hidden = !item.isNew;

  const thumbsWrap = qs('[data-gallery-thumbs]', gallery);
  if (!thumbsWrap) return;

  const all = galleryImages(item);
  thumbsWrap.hidden = all.length < 2;
  thumbsWrap.innerHTML = '';

  all.forEach((src, index) => {
    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'product-gallery__thumb' + (index === 0 ? ' is-active' : '');
    thumb.dataset.galleryThumb = '';
    thumb.dataset.full = src;
    thumb.setAttribute('aria-label', `Изображение ${index + 1}`);

    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.width = 800;
    img.height = 600;
    thumb.appendChild(img);
    thumbsWrap.appendChild(thumb);
  });

  // Thumb click handlers are bound to the DOM nodes we just replaced.
  initProductGallery();
}

function setRow(specs, key, value) {
  const row = qs(`[data-spec-row="${key}"]`, specs);
  if (!row) return;
  row.hidden = !value;
  qs(`[data-spec="${key}"]`, row).textContent = value || '';
}

// AGRO SHIFT -> "Модули платформы" cards; a module -> link back to its parent.
function renderModules(item, bySlug, specs) {
  const block = qs('[data-spec-modules-block]', specs);
  const grid = qs('[data-spec-modules]', specs);
  // "Сменные модули платформы" (modulesList) supersedes the photo cards.
  const hasModulesList = Array.isArray(item.modulesList) && item.modulesList.length > 0;
  const modules = hasModulesList
    ? []
    : (item.modules || []).map((slug) => bySlug.get(slug)).filter(Boolean);
  if (block) block.hidden = modules.length === 0;
  if (grid) {
    grid.innerHTML = modules
      .map(
        (m) => `
          <a class="product-specs__module" href="${detailHref(m.slug)}">
            <img src="${escapeHTML(m.image)}" alt="" width="800" height="600" loading="lazy" decoding="async" />
            <span>${escapeHTML(m.name)}</span>
          </a>`
      )
      .join('');
  }

  const parentWrap = qs('[data-spec-parent]', specs);
  const parent = item.parent ? bySlug.get(item.parent) : null;
  if (parentWrap) {
    parentWrap.hidden = !parent;
    const link = qs('[data-spec-parent-link]', parentWrap);
    if (parent && link) {
      link.href = detailHref(parent.slug);
      link.textContent = `Применяется в платформе ${parent.name}`;
    }
  }
}

// AGRO SHIFT -> "Сменные модули платформы": name + text cards; a module that
// has its own page (slug) links to it, the others are plain cards.
function renderModulesList(item, specs) {
  const block = qs('[data-spec-modules-list-block]', specs);
  const grid = qs('[data-spec-modules-list]', specs);
  if (!block || !grid) return;
  const list = Array.isArray(item.modulesList) ? item.modulesList : [];
  block.hidden = list.length === 0;
  grid.innerHTML = list
    .map((m) => {
      const inner = `<span class="product-specs__module-name">${escapeHTML(m.name)}</span>
        <span class="product-specs__module-text">${escapeHTML(m.text)}</span>`;
      return m.slug
        ? `<a class="product-specs__module-card is-link" href="${detailHref(m.slug)}">${inner}</a>`
        : `<div class="product-specs__module-card">${inner}</div>`;
    })
    .join('');
}

const FEATURES_VISIBLE = 8;

// "Особенности": more than 8 items -> first 8 + "Показать все (N)" toggle.
function setupFeaturesToggle(root = document) {
  const list = qs('[data-spec-features]', root);
  const toggle = qs('[data-spec-features-toggle]', root);
  if (!list || !toggle) return;

  const items = [...list.children];
  const collapsible = items.length > FEATURES_VISIBLE;
  toggle.hidden = !collapsible;

  const apply = (expanded) => {
    items.forEach((li, index) => {
      li.hidden = !expanded && index >= FEATURES_VISIBLE;
    });
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Свернуть' : `Показать все (${items.length})`;
  };

  if (!collapsible) {
    items.forEach((li) => (li.hidden = false));
    toggle.onclick = null;
    return;
  }
  apply(false);
  toggle.onclick = () => apply(toggle.getAttribute('aria-expanded') !== 'true');
}

const EMPTY_VALUE = '—';

function techCellHTML(value) {
  const text = String(value ?? '');
  return text === EMPTY_VALUE
    ? `<td class="is-empty">${escapeHTML(text)}</td>`
    : `<td>${escapeHTML(text)}</td>`;
}

function techScrollHTML(label, tableHTML) {
  return `
    <div class="product-tech__wrap" data-tech-wrap>
      <div class="product-tech__scroll" data-tech-scroll tabindex="0" role="region" aria-label="${escapeHTML(label)}">
        ${tableHTML}
      </div>
    </div>`;
}

function techTableHTML(table, sectionTitle) {
  const columns = table.columns || [];
  const head = `<thead><tr>
      <th scope="col">Характеристика</th>
      <th scope="col">Ед. изм.</th>
      ${columns.map((c) => `<th scope="col">${escapeHTML(c)}</th>`).join('')}
    </tr></thead>`;
  const body = `<tbody>${(table.rows || [])
    .map(
      ([label, unit, ...values]) => `<tr>
        <th scope="row">${escapeHTML(label)}</th>
        <td class="product-tech__unit">${escapeHTML(unit)}</td>
        ${values.map(techCellHTML).join('')}
      </tr>`
    )
    .join('')}</tbody>`;

  // A title that just repeats the section heading isn't shown twice.
  const title = table.title && table.title !== sectionTitle ? table.title : '';
  return `
    <div class="product-tech__block">
      ${title ? `<h3 class="product-tech__subtitle">${escapeHTML(title)}</h3>` : ''}
      ${techScrollHTML(
        table.title || sectionTitle,
        `<table class="product-tech__table" data-models="${columns.length}">${head}${body}</table>`
      )}
      ${table.note ? `<p class="product-tech__note">${escapeHTML(table.note)}</p>` : ''}
    </div>`;
}

function techKVHTML(rows, sectionTitle) {
  const body = rows
    .map(([label, value]) => `<tr><th scope="row">${escapeHTML(label)}</th>${techCellHTML(value)}</tr>`)
    .join('');
  return `
    <div class="product-tech__block">
      ${techScrollHTML(
        sectionTitle,
        `<table class="product-tech__table product-tech__table--kv"><tbody>${body}</tbody></table>`
      )}
    </div>`;
}

// Gradient "more →" edge while a table is wider than its container and not
// scrolled to the end.
function bindTechScrollHints(root) {
  root.querySelectorAll('[data-tech-wrap]').forEach((wrap) => {
    const scroller = qs('[data-tech-scroll]', wrap);
    const update = () => {
      const overflow = scroller.scrollWidth - scroller.clientWidth > 1;
      wrap.classList.toggle('is-overflowing', overflow);
      wrap.classList.toggle(
        'is-at-end',
        scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 1
      );
    };
    scroller.addEventListener('scroll', update, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(scroller);
    update();
  });
}

function renderTechSpecs(item) {
  const section = qs('[data-product-tech]');
  if (!section) return;
  const container = qs('[data-tech-tables]', section);
  const sectionTitle = qs('.product-tech__title', section)?.textContent.trim() || '';

  const tables = Array.isArray(item.specsTables) ? item.specsTables : [];
  const kv = Array.isArray(item.specsKV) ? item.specsKV : [];
  section.hidden = tables.length === 0 && kv.length === 0;
  container.innerHTML = section.hidden
    ? ''
    : tables.map((t) => techTableHTML(t, sectionTitle)).join('') +
      (kv.length ? techKVHTML(kv, sectionTitle) : '');
  bindTechScrollHints(container);
}

function renderSpecs(item, bySlug) {
  const specs = qs('[data-product-specs]');
  if (!specs) return;

  qs('[data-spec="title"]', specs).textContent = item.name;
  qs('[data-spec="description"]', specs).textContent = item.description || '';

  setRow(specs, 'manufacturer', item.manufacturer);
  setRow(specs, 'productivity', item.productivity);
  setRow(specs, 'power', item.power);
  setRow(specs, 'cultures', (item.cultures || []).join(', '));
  setRow(specs, 'condition', item.condition);

  const list = qs('[data-spec-list]', specs);
  if (list) {
    list.querySelectorAll('[data-spec-extra-row]').forEach((row) => row.remove());
    (item.specs || []).forEach((s) => {
      const row = document.createElement('div');
      row.dataset.specExtraRow = '';
      row.innerHTML = `<dt>${escapeHTML(s.label)}</dt><dd>${escapeHTML(s.value)}</dd>`;
      list.appendChild(row);
    });
    // Hide the whole table rather than show an empty bordered block.
    list.hidden = ![...list.children].some((row) => !row.hidden);
  }

  const featuresBlock = qs('[data-spec-features-block]', specs);
  const features = item.features || [];
  if (featuresBlock) {
    featuresBlock.hidden = features.length === 0;
    qs('[data-spec-features]', featuresBlock).innerHTML = features
      .map((f) => `<li>${escapeHTML(f)}</li>`)
      .join('');
    setupFeaturesToggle(featuresBlock);
  }

  renderModules(item, bySlug, specs);
  renderModulesList(item, specs);

  const priceText = formatPriceFrom(item.price);
  qs('[data-spec="price"]', specs).textContent = priceText;

  // Priced items keep "Заказать КП"; "Цена по запросу" items get
  // "Узнать цену", which jumps to the WhatsApp contact form below.
  const onRequest = priceText === PRICE_ON_REQUEST;
  const quoteCta = qs('[data-spec-cta]', specs);
  const priceCta = qs('[data-price-request]', specs);
  if (quoteCta) quoteCta.hidden = onRequest;
  if (priceCta) priceCta.hidden = !onRequest;
}

// "Узнать цену" -> pre-fill the contact form's message with the product name.
function bindPriceRequest() {
  const cta = qs('[data-price-request]');
  if (!cta) return;
  cta.addEventListener('click', () => {
    const message = qs('#contact-message');
    const name = qs('[data-spec="title"]')?.textContent.trim();
    if (message && name && !message.value) message.value = `Прошу сообщить цену: ${name}`;
  });
}

function renderJsonLd(item) {
  const script = qs('[data-product-jsonld]');
  if (!script) return;

  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.name,
    description: item.description,
    ...(item.image?.startsWith('/') ? { image: `https://dikan.kz${item.image}` } : {}),
    brand: { '@type': 'Brand', name: item.manufacturer || 'DIKAN' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'KZT',
      ...(item.price ? { price: String(item.price) } : {}),
      availability: 'https://schema.org/InStock',
      url: `https://dikan.kz${detailHref(item.slug)}`,
    },
  });
}

// Same manufacturer + same type first, then same type, then the rest —
// original catalog order within each tier, never the current item.
function similarItems(item, allItems) {
  const score = (p) =>
    (p.manufacturerSlug === item.manufacturerSlug && p.type === item.type ? 2 : 0) +
    (p.type === item.type ? 1 : 0);
  return allItems
    .filter((p) => p.slug !== item.slug)
    .map((p, index) => ({ p, index, s: score(p) }))
    .sort((a, b) => b.s - a.s || a.index - b.index)
    .map(({ p }) => p);
}

function renderSimilarProducts(item, allItems) {
  const others = similarItems(item, allItems);
  const primary = qs('[data-similar-products-primary]');
  const secondary = qs('[data-similar-products-secondary]');

  if (primary) {
    primary.innerHTML = others
      .slice(0, 3)
      .map((p) => productCardHTML(p, { cta: 'quote' }))
      .join('');
  }
  if (secondary) {
    secondary.innerHTML = others
      .slice(3, 6)
      .map((p) => productCardHTML(p))
      .join('');
  }
}

// Главная > Наши продукты (or Оборудование for equipment-type items) > item.
function renderBreadcrumb(item) {
  const current = qs('.breadcrumbs__item[aria-current="page"]');
  if (current) current.textContent = item.name;

  const sectionLink = qs('.page-hero .breadcrumbs__link[href="products.html"]');
  if (sectionLink && item.type === 'equipment') {
    sectionLink.textContent = 'Оборудование';
    sectionLink.setAttribute('href', 'equipment.html');
  }
}

function renderProduct(item, allItems) {
  const bySlug = new Map(allItems.map((p) => [p.slug, p]));
  const title = item.title || item.name;

  document.title = `${title} — DIKAN`;
  const metaDescription = qs('meta[name="description"]');
  if (metaDescription) {
    metaDescription.setAttribute('content', item.shortDescription || item.description);
  }

  const heroTitle = qs('.page-hero__title');
  if (heroTitle) heroTitle.textContent = title;

  const grid = qs('[data-current-slug]');
  if (grid) grid.dataset.currentSlug = item.slug;

  renderBreadcrumb(item);
  renderGallery(item);
  renderSpecs(item, bySlug);
  renderTechSpecs(item);
  renderJsonLd(item);
  renderSimilarProducts(item, allItems);
}

// product-detail.html is otherwise a static, server-rendered page (always
// showing products.items[0] — see plugins/nunjucks-pages.js pageContext()).
// This makes it respond to ?slug=... by fetching the same product data at
// runtime and re-rendering the page in place, without a page reload.
export async function initProductDetail() {
  if (!qs('[data-product-gallery]')) return;
  bindPriceRequest();
  setupFeaturesToggle(qs('[data-spec-features-block]') || document);

  const slug = new URLSearchParams(window.location.search).get('slug');
  if (!slug) return;

  try {
    const response = await fetch(`${import.meta.env.BASE_URL}data/products.json`);
    if (!response.ok) throw new Error(`products.json responded with ${response.status}`);
    const data = await response.json();
    const items = data.items || [];
    const item = items.find((p) => p.slug === slug);

    if (!item) {
      console.warn(`[product-detail] no product found for slug "${slug}"`);
      return;
    }

    renderProduct(item, items);
  } catch (err) {
    console.error('[product-detail] failed to load product data', err);
  }
}
