'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const pages = [
  'index.html',
  'en/index.html',
  'products/pure-black/index.html',
  'products/original-3-in-1/index.html',
  'products/cappuccino-strong-italiano/index.html',
  'products/cappuccino-no-added-sugar/index.html',
  'products/cappuccino-classic/index.html',
  'products/latte/index.html',
  'en/products/pure-black/index.html',
  'en/products/original-3-in-1/index.html',
  'en/products/cappuccino-strong-italiano/index.html',
  'en/products/cappuccino-no-added-sugar/index.html',
  'en/products/cappuccino-classic/index.html',
  'en/products/latte/index.html'
];

test('Vercel Analytics queue is initialized before custom events are tracked', () => {
  const analytics = fs.readFileSync(path.join(__dirname, '..', 'assets', 'analytics.js'), 'utf8');
  assert.match(analytics, /window\.va\s*=\s*window\.va\s*\|\|\s*function/);
  assert.match(analytics, /window\.vaq\s*=\s*window\.vaq\s*\|\|\s*\[\]/);
  assert.match(analytics, /window\.va\('event'/);
});

test('all Persian and English storefront pages load Vercel Web Analytics after the event queue', () => {
  for (const page of pages) {
    const html = fs.readFileSync(path.join(__dirname, '..', page), 'utf8');
    const customAnalytics = html.indexOf('<script defer src="/assets/analytics.js"></script>');
    const vercelAnalytics = html.indexOf('<script defer src="/_vercel/insights/script.js"></script>');
    assert.notEqual(customAnalytics, -1, page + ' must load custom analytics');
    assert.ok(vercelAnalytics > customAnalytics, page + ' must load Vercel Analytics after queue initialization');
    assert.equal((html.match(/_vercel\/insights\/script\.js/g) || []).length, 1, page + ' must load Vercel Analytics once');
  }
});
