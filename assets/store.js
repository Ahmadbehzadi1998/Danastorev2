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


// Keep a clear, product-aware order action within thumb reach on small screens.
(function mountMobileOrderBar() {
  if (document.getElementById('dana-mobile-order-bar')) return;
  var isEnglish = document.documentElement.lang === 'en';
  var path = window.location.pathname;
  var isProductPage = /\\/(?:en\\/)?products\\/[a-z0-9-]+\\//i.test(path);
  var productWhatsApp = document.querySelector('.productInfo .actions a[href^="https://wa.me/"], .productMessageActions a.waMessage[href^="https://wa.me/"]');
  var orderUrl = productWhatsApp ? productWhatsApp.href : (isEnglish ? "https://wa.me/989106008116?text=Hello%20DANA%20STORE%2C%20please%20confirm%20today's%20prices%20and%20availability%20for%20Good%20Day%20products.%20Thank%20you." : "https://wa.me/989106008116?text=%D8%B3%D9%84%D8%A7%D9%85%D8%8C%20%D9%84%D8%B7%D9%81%D8%A7%D9%8B%20%D9%82%DB%8C%D9%85%D8%AA%20%D8%B1%D9%88%D8%B2%20%D9%88%20%D9%85%D9%88%D8%AC%D9%88%D8%AF%DB%8C%20%D9%85%D8%AD%D8%B5%D9%88%D9%84%D8%A7%D8%AA%20Good%20Day%20%D8%B1%D8%A7%20%D8%A7%D8%B9%D9%84%D8%A7%D9%85%20%DA%A9%D9%86%DB%8C%D8%AF.%20%D9%85%D9%85%D9%86%D9%88%D9%86.");
  var catalogUrl = isEnglish ? (isProductPage ? '/en/#orders' : '#orders') : (isProductPage ? '/#orders' : '#orders');
  var bar = document.createElement('nav');
  bar.id = 'dana-mobile-order-bar';
  bar.className = 'mobileOrderBar';
  bar.setAttribute('aria-label', isEnglish ? 'Quick order links' : 'دسترسی سریع به سفارش');
  var order = document.createElement('a');
  order.className = 'mobileOrderPrimary';
  order.href = orderUrl;
  order.target = '_blank';
  order.rel = 'noopener noreferrer';
  order.textContent = isEnglish ? (isProductPage ? 'Enquire on WhatsApp' : 'Order on WhatsApp') : (isProductPage ? 'استعلام و سفارش' : 'سفارش در واتساپ');
  order.setAttribute('aria-label', isEnglish ? 'Open WhatsApp to enquire about this store or product' : 'بازکردن واتساپ برای استعلام و سفارش');
  var catalog = document.createElement('a');
  catalog.className = 'mobileOrderSecondary';
  catalog.href = catalogUrl;
  catalog.textContent = isEnglish ? 'View products' : 'مشاهدهٔ محصولات';
  bar.append(order, catalog);
  document.body.appendChild(bar);
}());
