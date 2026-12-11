'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const slugs = ['pure-black','original-3-in-1','cappuccino-strong-italiano','cappuccino-no-added-sugar','cappuccino-classic','latte'];

test('all product pages retain unique canonical metadata, one H1 and descriptive hero images', () => {
  for (const slug of slugs) {
    for (const file of [`products/${slug}/index.html`, `en/products/${slug}/index.html`]) {
      const html = read(file);
      assert.equal((html.match(/<h1\\b/gi) || []).length, 1, `${file} must have one H1`);
      assert.match(html, /<link rel="canonical" href="https:\/\/dana-store\\.vercel\\.app\//);
      assert.match(html, /<meta name="description" content="[^"]{40,}"/);
      assert.match(html, /<img[^>]+alt="[^"]{8,}"[^>]+width="900"[^>]+height="1200"/);
    }
  }
});

test('Persian product pages no longer reuse generic repeated FAQ answers', () => {
  const repeated = [
    'از طریق دکمهٔ واتساپ نام محصول را بفرستید. قیمت روز و موجودی همان زمان باید توسط فروشگاه تأیید شود.',
    'برچسب بسته‌بندی اصلی ملاک است. اگر اطلاعات در تصویر معرفی دیده نمی‌شود، از فروشگاه تصویر واضح یا مشخصات تأییدشده بخواهید.',
    'خیر. در نسخهٔ فعلی پرداخت آنلاین و Checkout فعال نیست. سفارش از طریق گفت‌وگوی مستقیم واتساپ یا اینستاگرام هماهنگ می‌شود.',
    'خیر. این صفحه بخشی از کاتالوگ معرفی است و به انبار زنده متصل نیست. موجودی باید قبل از نهایی‌کردن سفارش تأیید شود.'
  ];
  for (const slug of slugs) {
    const html = read(`products/${slug}/index.html`);
    for (const phrase of repeated) assert.equal(html.includes(phrase), false, `${slug} still contains generic duplicate copy`);
  }
});

test('English product pages use product-specific FAQ and order guidance', () => {
  const repeated = [
    'Ask the store to confirm today\'s price, current availability, product variant, net weight and number of units in the pack.',
    'DANA STORE is based in Abadan and serves customers across Iran. Send your destination and preferred quantity through WhatsApp or Instagram.',
    'There is no online checkout on this website. Place an enquiry directly with the store and wait for confirmation'
  ];
  for (const slug of slugs) {
    const html = read(`en/products/${slug}/index.html`);
    for (const phrase of repeated) assert.equal(html.includes(phrase), false, `${slug} still contains generic duplicate copy`);
  }
});

test('homepage order cards have a final responsive equal-height layout', () => {
  const html = read('index.html');
  const css = html.slice(html.lastIndexOf('/* Canonical order-card sizing'));
  assert.match(css, /grid-auto-rows:1fr/);
  assert.match(css, /align-items:stretch/);
  assert.match(css, /flex-direction:column/);
  assert.match(css, /margin-top:auto/);
  assert.match(css, /@media\(max-width:700px\)[\s\S]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
});
