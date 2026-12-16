'use strict';

// DANA STORE uses direct WhatsApp and Instagram ordering.
// No cart, checkout, payment, or inventory workflow is enabled.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .then(function (registration) { return registration.update(); })
      .catch(function () {});
  });
}

// Keep the install action visible even when the browser does not expose
// beforeinstallprompt (for example, iOS Safari and some Samsung Internet modes).
var deferredInstallPrompt = null;
var installButton = document.getElementById('installAppButton');
var isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
  window.matchMedia('(display-mode: fullscreen)').matches ||
  navigator.standalone === true;

function hideInstallButton() {
  if (installButton) installButton.hidden = true;
}

function showInstallHelp() {
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var message;

  if (isIOS) {
    message = 'برای نصب DANA STORE در آیفون یا آیپد:\n۱. در Safari روی دکمهٔ Share بزنید.\n۲. گزینهٔ Add to Home Screen را انتخاب کنید.\n۳. روی Add بزنید.';
  } else if (isAndroid) {
    message = 'برای نصب DANA STORE:\n۱. منوی مرورگر (سه‌نقطه) را باز کنید.\n۲. گزینهٔ Install app یا Add to Home screen را انتخاب کنید.\nاگر این گزینه را نمی‌بینید، صفحه را در Chrome یا Samsung Internet به‌روز باز کنید.';
  } else {
    message = 'برای نصب DANA STORE، منوی مرورگر را باز کنید و گزینهٔ Install app یا نصب برنامه را انتخاب کنید. در Chrome ممکن است نماد نصب در نوار نشانی نیز نمایش داده شود.';
  }
  window.alert(message);
}

if (installButton) {
  if (isStandalone) {
    hideInstallButton();
  } else {
    installButton.hidden = false;
    installButton.addEventListener('click', async function () {
      if (!deferredInstallPrompt) {
        showInstallHelp();
        return;
      }

      try {
        var promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        await promptEvent.prompt();
        var choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') hideInstallButton();
      } catch (error) {
        showInstallHelp();
      }
    });
  }
}

window.addEventListener('beforeinstallprompt', function (event) {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installButton && !isStandalone) installButton.hidden = false;
});

window.addEventListener('appinstalled', function () {
  deferredInstallPrompt = null;
  isStandalone = true;
  hideInstallButton();
});
