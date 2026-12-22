'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('Persian and English homepages expose clear ordering and delivery information', () => {
  for (const [file, language, catalogLabel] of [
    ['index.html', 'fa', 'مشاهدهٔ محصولات'],
    ['en/index.html', 'en', 'Explore products']
  ]) {
    const html = read(file);
    assert.match(html, /class="servicePillars"/);
    assert.match(html, /class="catalogNote"/);
    assert.match(html, /heroContact/);
    assert.match(html, /DANA STORE/);
    assert.match(html, new RegExp(language === 'fa' ? 'قیمت روز و موجودی' : 'price and availability', 'i'));
    assert.match(html, /posterOrderGrid/);
    assert.equal((html.match(/class="posterOrderCard"/g) || []).length, 6);
    assert.ok(html.includes(catalogLabel));
  }
});

test('the mobile quick-order bar uses the product-specific WhatsApp URL when available', () => {
  const script = read('assets/store.js');
  assert.match(script, /mountMobileOrderBar/);
  assert.match(script, /productInfo/);
  assert.match(script, /mobileOrderPrimary/);
  assert.match(script, /noopener noreferrer/);
  assert.match(script, /dana-mobile-order-bar/);
  for (const file of ['index.html', 'en/index.html']) {
    assert.match(read(file), /\/assets\/store\.js/);
  }
  for (const file of ['products/pure-black/index.html', 'en/products/pure-black/index.html']) {
    assert.match(read(file), /\/assets\/store\.js/);
  }
});

test('mobile ordering remains clear of the AI assistant and device safe area', () => {
  const home = read('index.html');
  const product = read('assets/product-page.css');
  const assistant = read('assets/ai-assistant.js');
  for (const css of [home, product]) {
    assert.match(css, /\.mobileOrderBar/);
    assert.match(css, /safe-area-inset-bottom/);
    assert.match(css, /mobileOrderPrimary/);
  }
  assert.match(assistant, /bottom:calc\(78px \+ env\(safe-area-inset-bottom\)\)/);
  assert.match(assistant, /bottom:calc\(132px \+ env\(safe-area-inset-bottom\)\)/);
});

test('English layout keeps the new trust strip and quick actions left-to-right', () => {
  const css = read('assets/english.css');
  assert.match(css, /servicePillars/);
  assert.match(css, /mobileOrderBar/);
  assert.match(css, /direction:ltr/);
});

test('new mobile UX release rotates the service worker cache', () => {
  assert.match(read('sw.js'), /dana-store-v17-conversion-ux/);
});

test('browser JavaScript assets parse without syntax errors', () => {
  for (const file of ['assets/store.js', 'assets/ai-assistant.js', 'assets/analytics.js']) {
    assert.doesNotThrow(() => new vm.Script(read(file), { filename: file }), file);
  }
});

test('product route detection safely covers Persian and English product URLs', () => {
  const script = read('assets/store.js');
  assert.match(script, /path\.indexOf\('\/products\/'\) !== -1/);
  assert.match(script, /\.productInfo \.actions a\[href\^="https:\/\/wa\.me\/"\]/);
  assert.match(script, /dana-mobile-order-bar/);
});

test('homepage quick-order destination stays generic and product pages stay product-specific', () => {
  const script = read('assets/store.js');
  assert.match(script, /var productWhatsApp = isProductPage/);
  assert.match(script, /isProductPage && productWhatsApp/);
  assert.match(script, /please%20confirm%20today/);
  assert.doesNotMatch(script, /var productWhatsApp = document\.querySelector\('\.productInfo[\s\S]*\.productMessageActions/);
});
