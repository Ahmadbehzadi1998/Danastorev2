'use strict';

// DANA STORE uses direct WhatsApp and Instagram ordering.
// No cart, checkout, payment, or inventory workflow is enabled.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}
