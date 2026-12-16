'use strict';

// DANA STORE uses direct WhatsApp and Instagram ordering.
// No cart, checkout, payment, or inventory workflow is enabled.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(function (registration) { return registration.update(); }).catch(function () {});
  });
}

// Native PWA install action for supported Chromium browsers.
var deferredInstallPrompt = null;
var installButton = document.getElementById('installAppButton');
window.addEventListener('beforeinstallprompt', function (event) {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installButton) installButton.hidden = false;
});
if (installButton) {
  installButton.addEventListener('click', async function () {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
  });
}
window.addEventListener('appinstalled', function () {
  deferredInstallPrompt = null;
  if (installButton) installButton.hidden = true;
});
