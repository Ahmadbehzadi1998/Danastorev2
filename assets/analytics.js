'use strict';

// Privacy-preserving interaction instrumentation for DANA STORE.
// Page views are collected by Vercel Web Analytics once the feature is enabled
// in the Vercel project dashboard and its script is served by the project.
// Custom events are queued until the Vercel Analytics script initializes.
(function () {
  // Vercel's plain-HTML integration consumes this queue when its script loads.
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  if (window.__danaAnalyticsBound) return;
  window.__danaAnalyticsBound = true;

  var productSlugs = [
    'pure-black',
    'original-3-in-1',
    'cappuccino-strong-italiano',
    'cappuccino-no-added-sugar',
    'cappuccino-classic',
    'latte'
  ];

  function currentProduct() {
    var match = window.location.pathname.match(/\/(?:en\/)?products\/([a-z0-9-]+)\//);
    return match && productSlugs.indexOf(match[1]) !== -1 ? match[1] : undefined;
  }

  function track(name, properties) {
    var detail = { eventName: name, properties: properties || {} };
    window.dispatchEvent(new CustomEvent('dana:analytics', { detail: detail }));
    if (typeof window.va === 'function') {
      try { window.va('event', name, properties || {}); } catch (_) {}
    }
  }

  // Product views are useful as a custom event on supported Vercel plans.
  var slug = currentProduct();
  if (slug) track('product_view', { product: slug });

  document.addEventListener('click', function (event) {
    var target = event.target && event.target.closest ? event.target.closest('a,button') : null;
    if (!target) return;

    var href = target.getAttribute('href') || '';
    var classes = typeof target.className === 'string' ? target.className : '';
    var product = currentProduct();

    if (/^https:\/\/wa\.me\//i.test(href) || /waMessage/i.test(classes)) {
      track('whatsapp_contact_click', product ? { product: product } : {});
      return;
    }
    if (/^https:\/\/www\.instagram\.com\//i.test(href) || /igMessage/i.test(classes)) {
      track('instagram_contact_click', product ? { product: product } : {});
      return;
    }
    if (target.id === 'installAppButton') {
      track('pwa_install_click');
      return;
    }
    if (/languageSwitch/i.test(classes) || target.classList.contains('languageSwitch')) {
      track('language_switch');
      return;
    }
    if (/\/products\/[a-z0-9-]+\//.test(href)) {
      var nextProduct = href.match(/\/products\/([a-z0-9-]+)\//);
      if (nextProduct && productSlugs.indexOf(nextProduct[1]) !== -1) {
        track('product_detail_click', { product: nextProduct[1] });
      }
    }
  }, { passive: true });
}());
