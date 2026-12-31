'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const products=[
 ['pure-black','پیور بلک','PURE BLACK','pure-black-poster.webp'],
 ['original-3-in-1','اورجینال ۳ در ۱','ORIGINAL 3 IN 1','original-3in1-poster.webp'],
 ['cappuccino-strong-italiano','کاپوچینو استرانگ ایتالیانو','CAPPUCCINO STRONG ITALIANO','strong-italiano-poster.webp'],
 ['cappuccino-no-added-sugar','کاپوچینو بدون شکر افزوده','NO ADDED SUGAR','no-added-sugar-poster.webp'],
 ['cappuccino-classic','کاپوچینو کلاسیک','CAPPUCCINO CLASSIC','cappuccino-classic-poster.webp'],
 ['latte','لاته','LATTE','latte-poster.webp']
];
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const stripHtml=s=>s.replace(/<script[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ');
test('each Persian product has indexable canonical page and Product JSON-LD',()=>{
 for(const [slug,fa,en,image] of products){
  const file=`products/${slug}/index.html`;
  assert.ok(fs.existsSync(path.join(root,file)),`missing ${file}`);
  const html=read(file);
  assert.match(html,/<html lang="fa" dir="rtl">/);
  assert.ok(html.includes(`https://dana-store.vercel.app/products/${slug}/`));
  assert.ok(html.includes(fa)); assert.ok(html.includes(en)); assert.ok(html.includes(`/assets/${image}`));
  assert.match(html,/ارسال به سراسر ایران/);
  const blocks=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.ok(blocks.length>=2);
  const schema=JSON.parse(blocks[0][1]);
  assert.equal(schema['@type'],'Product'); assert.equal(schema.name,fa);
  assert.equal(schema.brand.name,'Good Day'); assert.equal(schema.offers,undefined);
 }
});
test('each English product has concise metadata, nationwide text and analytics instrumentation',()=>{
 for(const [slug] of products){
  const html=read(`en/products/${slug}/index.html`);
  const title=(html.match(/<title>([^<]+)<\/title>/i)||[])[1]||'';
  const description=(html.match(/name="description" content="([^"]*)"/i)||[])[1]||'';
  assert.ok(title.length>=30 && title.length<=60,`title length for ${slug}: ${title.length}`);
  assert.ok(description.length<=160,`description length for ${slug}: ${description.length}`);
  assert.match(html,/Nationwide delivery across Iran/);
  assert.match(html,/\/assets\/analytics\.js/);
 }
});
test('homepage links each product and has useful nationwide delivery content',()=>{
 for(const [file,route,lang] of [['index.html','/products/','fa'],['en/index.html','/en/products/','en']]){
  const html=read(file);
  for(const [slug] of products)assert.ok(html.includes(route+slug+'/'));
  assert.ok(html.includes('FAQPage'));
  assert.match(html,/ارسال به سراسر ایران|Nationwide delivery across Iran/);
  assert.match(html,/\/assets\/analytics\.js/);
  const words=stripHtml(html).trim().split(/\s+/).filter(Boolean).length;
  assert.ok(words>=(file==='index.html'?400:600),`${file} content remains thin (${words} words)`);
 }
});
test('Persian and English homepage structured data describes nationwide service',()=>{
 const cases=[
  {file:'index.html',store:/سراسر ایران/,name:/ارسال سراسری/,description:/سراسر ایران/},
  {file:'en/index.html',store:/nationwide delivery across Iran/i,name:/Good Day Coffee in Abadan, Iran/i,description:/nationwide delivery/i}
 ];
 for(const item of cases){
  const html=read(item.file);
  const tag='<script type="application/ld+json">';
  const tagStart=html.indexOf(tag);
  const contentStart=tagStart<0?-1:tagStart+tag.length;
  const contentEnd=contentStart<0?-1:html.indexOf('</script>',contentStart);
  assert.ok(tagStart>=0 && contentEnd>contentStart,`missing homepage structured data in ${item.file}`);
  const graph=JSON.parse(html.slice(contentStart,contentEnd))['@graph'];
  const store=graph.find(x=>x['@type']==='Store');
  const page=graph.find(x=>x['@type']==='WebPage');
  assert.match(store.description,item.store);
  assert.match(page.name,item.name);
  assert.match(page.description,item.description);
  assert.ok(store.areaServed.some(area=>area.name==='Iran'));
 }
});
test('homepage metadata and English Latte title meet editorial limits',()=>{
 for(const file of ['index.html','en/index.html']){
  const html=read(file);
  const description=(html.match(/name="description" content="([^"]*)"/i)||[])[1]||'';
  assert.ok(description.length<=160,`${file} meta description too long: ${description.length}`);
 }
 const latte=read('en/products/latte/index.html');
 const title=(latte.match(/<title>([^<]+)<\/title>/i)||[])[1]||'';
 assert.ok(title.length>=30 && title.length<=60);
});
test('accessible names on homepage links start with their visible labels',()=>{
 for(const file of ['index.html','en/index.html']){
  const html=read(file);
  const links=[...html.matchAll(/<(a|button)\b([^>]*\baria-label="([^"]*)"[^>]*)>([\s\S]*?)<\/\1>/gi)];
  for(const link of links){
   const visible=stripHtml(link[4]).trim().replace(/\s+/g,' ');
   const accessible=link[3].trim();
   assert.ok(!visible || accessible.startsWith(visible),`accessible name does not start with visible label in ${file}: ${visible} / ${accessible}`);
  }
 }
});
test('sitemap timestamps reflect the latest product and homepage updates',()=>{
 const sitemap=read('sitemap.xml');
 assert.equal((sitemap.match(/<lastmod>2026-12-19<\/lastmod>/g)||[]).length,12);
 assert.equal((sitemap.match(/<lastmod>2026-12-16<\/lastmod>/g)||[]).length,2);
 assert.doesNotMatch(sitemap,/<lastmod>2026-11-27<\/lastmod>/);
 for(const [slug] of products)assert.ok(sitemap.includes(`/products/${slug}/`));
});
test('robots excludes private API and admin routes',()=>{
 const robots=read('robots.txt');
 assert.match(robots,/Disallow: \/api\//);
 assert.match(robots,/Disallow: \/admin\.html/);
 assert.match(robots,/Disallow: \/ai-admin\.html/);
});
test('language switch accessible names include their visible text labels',()=>{
 for(const file of ['index.html','en/index.html',...products.flatMap(([slug])=>[`products/${slug}/index.html`,`en/products/${slug}/index.html`])]){
  const html=read(file);
  const links=[...html.matchAll(/<a([^>]*class="[^"]*languageSwitch[^"]*"[^>]*)>([^<]*)<\/a>/gi)];
  assert.ok(links.length>=1,`missing language switch in ${file}`);
  for(const link of links){
   const label=(link[1].match(/aria-label="([^"]*)"/i)||[])[1]||'';
   const visible=link[2].trim();
   assert.ok(label.includes(visible),`accessible name does not include visible text in ${file}`);
  }
 }
});
test('custom 404 is branded, noindex and links back to the catalogue',()=>{
 const page=read('404.html');
 assert.match(page,/<meta name="robots" content="noindex,follow">/);
 assert.match(page,/href="\/">/);
 assert.match(page,/href="\/en\/">/);
 assert.match(page,/href="\/#orders">/);
});
test('service worker is versioned for this release and never caches private endpoints',()=>{
 const sw=read('sw.js');
 assert.match(sw,/dana-store-v18-premium-hero/);
 assert.match(sw,/url\.pathname\.startsWith\("\/api\/"\)/);
 assert.ok(sw.includes('"\/admin.html"'));
 assert.ok(sw.includes('"\/ai-admin.html"'));
 assert.ok(sw.includes('cache.put(request,copy)'));
});
test('analytics only emits allowlisted events and avoids contact URLs or personal data',()=>{
 const script=read('assets/analytics.js');
 assert.match(script,/whatsapp_contact_click/);
 assert.match(script,/instagram_contact_click/);
 assert.match(script,/product_view/);
 assert.match(script,/pwa_install_click/);
 assert.match(script,/productSlugs\.indexOf/);
 assert.doesNotMatch(script,/localStorage|sessionStorage|document\.cookie/);
 for(const [slug] of products)assert.match(script,new RegExp(slug));
});

test('Persian homepage has one consolidated SEO and delivery section with mobile polish',()=>{
 const html=read('index.html');
 assert.equal((html.match(/class="seoContent"/g)||[]).length,1,'duplicate SEO content sections must not return');
 assert.match(html,/آیا از شهرهای دیگر ایران هم می‌توانم سفارش بدهم؟/);
 assert.match(html,/@media\(max-width:700px\)[\s\S]*\.posterOrderCard b\{font-size:14px/);
 assert.match(html,/\.seoContent\{padding:30px 0 28px\}/);
});

test('bilingual homepages use the original Good Day product in the cinematic hero and preserve the six-product catalogue',()=>{
 const assets=['pure-black-poster.webp','original-3in1-poster.webp','strong-italiano-poster.webp','no-added-sugar-poster.webp','cappuccino-classic-poster.webp','latte-poster.webp'];
 for(const file of ['index.html','en/index.html']){
  const html=read(file);
  assert.match(html,/src="\/assets\/dana-store-logo\.png"/,file+' must keep the original DANA STORE logo');
  assert.match(html,/class="heroProductImage" src="\/assets\/pure-black\.webp"/,file+' must use the authentic Good Day pack in the hero');
  for(const asset of assets)assert.ok(html.includes('/assets/'+asset),file+' is missing '+asset);
  assert.match(html,/https:\/\/wa\.me\/989106008116/,file+' must preserve WhatsApp ordering');
  assert.match(html,/https:\/\/www\.instagram\.com\/danastore\.abadan\//,file+' must preserve Instagram ordering');
  assert.match(html,/reveal-ready/,file+' must preserve scroll reveal animations');
 }
});
