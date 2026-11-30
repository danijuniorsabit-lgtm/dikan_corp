import { qs } from '../utils/dom.js';
import { formatPriceFrom, PRICE_ON_REQUEST } from '../utils/format.js';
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
  const modules = (item.modules || []).map((slug) => bySlug.get(slug)).filter(Boolean);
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
  }

  renderModules(item, bySlug, specs);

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
