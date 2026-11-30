import '../scss/main.scss';

import { onReady } from './core/dom-ready.js';
import { initLazyBackgrounds } from './core/lazy-load.js';
import { initHeader } from './components/header.js';
import { initSearch } from './components/search.js';
import { initFooter } from './components/footer.js';
import { initContactForm } from './components/contact-form.js';
import { initFilterBars } from './components/filter-bar.js';
import { initMakerFilters } from './components/maker-filter.js';
import { initProductGallery } from './components/product-gallery.js';
import { initProductDetail } from './components/product-detail.js';
import { initProductViewer } from './components/product-viewer.js';
import { initProject3dFullscreen } from './components/project-3d-fullscreen.js';
import { initProjectsMap } from './components/projects-map.js';
import { initRangeSliders } from './components/range-slider.js';
import { initEconomyCalculator } from './components/economy-calculator.js';
import { initQuoteWizard } from './components/quote-wizard.js';
import { initFinanceTabs } from './components/finance-tabs.js';
import { initLeasingCalculator } from './components/leasing-calculator.js';
import { initHeroSlider } from './components/hero-slider.js';
import { initFaqAccordion } from './components/faq-accordion.js';
import { initServicesOverview } from './components/services-overview.js';
import { initExpertise } from './components/expertise.js';
import { initScrollReveal } from './components/scroll-reveal.js';

onReady(() => {
  // Shared across every page.
  initHeader();
  initSearch();
  initFooter();
  initContactForm();
  initLazyBackgrounds();

  // Page-specific — each init is a no-op if its root element isn't in the DOM.
  initFilterBars();
  initMakerFilters();
  initProductGallery();
  initProductDetail().then(initProductViewer);
  initProject3dFullscreen();
  initProjectsMap();
  initRangeSliders();
  initEconomyCalculator();
  initQuoteWizard();
  initFinanceTabs();
  initLeasingCalculator();
  initHeroSlider();
  initFaqAccordion();
  initServicesOverview();
  initExpertise();
  initScrollReveal();

  // Page-specific modules are wired in as each page is built (see
  // docs/UI-KIT.md / docs/ARCHITECTURE.md for the page -> module map).
});
