# DANA STORE SEO Operations

Last reviewed: 2026-12-07
Production URL: https://dana-store.vercel.app/
Production source: https://github.com/Ahmadbehzadi1998/Danastorev2

## Current technical SEO baseline
- Persian homepage is server-rendered, with one H1, descriptive H2s, canonical URL, index/follow robots directive, Open Graph and Twitter metadata.
- English homepage has its own URL and reciprocal hreflang relationships.
- Six Persian product routes and six English product routes have unique titles, descriptions, canonicals, and reciprocal hreflang tags.
- Sitemap contains 14 valid URLs: Persian home + six products; English home + six translated product routes.
- robots.txt permits public pages and excludes private/admin/API routes.
- Product detail pages have Product and BreadcrumbList JSON-LD.
- Homepage graph contains Store, WebSite, WebPage, ItemList and FAQPage.

## Guardrails: do not make unsupported product claims
The store currently confirms price, availability, weight, ingredients, allergens, caffeine, nutrition and package quantities directly with customers. Do not invent these values or publish Product Offer / AggregateOffer price, stock or shipping data until the store's live catalogue provides reliable values.
The site currently has no online checkout and no live inventory connection; preserve the direct WhatsApp and Instagram order flow.

## Search intent to target
Persian:
- خرید قهوه Good Day در آبادان
- قهوه فوری Good Day آبادان
- خرید کاپوچینو Good Day
- خرید قهوه فوری سه در یک
- قهوه Good Day Pure Black
- کاپوچینو Strong Italiano
- کاپوچینو بدون شکر افزوده Good Day
- قهوه Good Day Latte
English:
- Good Day coffee in Abadan
- Good Day instant coffee Iran
- Good Day cappuccino Abadan
- Good Day Pure Black
- Good Day Strong Italiano
- Good Day Latte

Use these as topical clusters, not as keyword stuffing. Assign each product phrase to its corresponding existing product URL and link back to the product category section.

## On-page content requirements
- Keep one clear H1 per page.
- Keep a unique title and useful meta description for every URL.
- Product details must explain what the page can actually verify: official product name, visible package, and how to ask the store. Only add ingredients, package quantities, allergens, caffeine or nutrition values after checking the actual packaging.
- Do not repeat the same paragraphs across all six pages. Add product-specific, verified details; keep universal ordering instructions short.
- Link sibling products using natural descriptive anchors.
- Do not create near-duplicate location pages for Abadan or cities without genuinely distinct service information.
- Ensure English pages are written naturally in English and hreflang alternates are reciprocal.

## Structured data
- Store / WebSite / WebPage / ItemList / FAQPage may describe the homepage.
- Product and BreadcrumbList describe each product detail page.
- Do not add Product Offer, AggregateOffer, rating or review schema unless the data is genuine, current and visible on the page.
- FAQPage answers must exactly match visible page FAQ content. Google can choose not to show FAQ rich results; never promise rich-result placement.

## AI answer and retrieval discovery

- `/llms.txt` is the concise, machine-readable catalogue index for AI assistants and retrieval systems. Keep its product URLs, languages, location, contact links and order-policy statements aligned with the live site.
- Every product detail page has a visible FAQ section. Its FAQPage JSON-LD must be generated from the same visible question-and-answer text; do not add hidden or unsupported answers.
- Keep the Store entity's Abadan, Khuzestan, Iran location consistent across Persian and English pages. Do not add a street address, coordinates, opening hours, ratings or delivery guarantees unless verified.
- Keep AI-facing descriptions explicit about the direct-order workflow: prices and stock are not live on the website, and online checkout is not available.
- Do not infer ingredients, allergens, caffeine, sugar, nutrition, net weight or pack quantities from product names or posters.

## Sitemap and robots
- Keep every indexable canonical URL in sitemap exactly once.
- Keep reciprocal xhtml:link hreflang links for Persian and English URL pairs.
- Update lastmod only when the page content changes materially; do not bulk-refresh dates.
- Continue excluding /api/, /admin.html and /ai-admin.html.
- Submit https://dana-store.vercel.app/sitemap.xml in Google Search Console and inspect Indexing > Pages after changes.

## Performance and measurement
- Test homepage and representative product pages in Lighthouse/PageSpeed Insights (mobile) after each material release.
- Prioritize LCP hero/product image, CLS reserved image dimensions, INP from scripts, and font loading.
- Use properly sized WebP/AVIF, explicit width/height, lazy load below-the-fold images, and avoid eager loading several off-screen posters.
- Connect GA4 and Google Search Console; review organic queries, landing pages, CTR and index coverage monthly.
- Measure both Persian and English query clusters separately.

## Release checklist
1. Validate HTML and JSON-LD JSON syntax.
2. Check title, description, canonical, robots and hreflang pairs.
3. Check every sitemap URL returns HTTP 200 and points to a canonical page.
4. Check internal links, product images, and WhatsApp/Instagram CTAs.
5. Check no private/admin/API routes enter sitemap or index.
6. Deploy to Preview, run mobile Lighthouse and visual regression, then promote only after all checks pass.
7. Re-submit sitemap only when its URLs/metadata change, then monitor Search Console.
