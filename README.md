# DANA STORE V2

فروشگاه فارسی و راست‌به‌چپ DANA STORE برای مجموعهٔ قهوه‌های Good Day.

## امکانات فعال
- کاتالوگ واکنش‌گرا با شش محصول.
- شش صفحهٔ اختصاصی محصول با URL، canonical، متادیتا، Product Schema و لینک داخلی.
- سفارش مستقیم و بدون Checkout از طریق واتساپ و اینستاگرام.
- قیمت و موجودی فقط با استعلام فروشگاه تأیید می‌شود؛ پرداخت آنلاین و مدیریت موجودی در این نسخه فعال نیست.
- تصاویر WebP محصولات و لوگوی رسمی.
- PWA و Service Worker.
- صفحهٔ ورود مدیریت در `/admin.html` با نشست امن سمت سرور.

## صفحه‌های محصولات

- `/products/pure-black/`
- `/products/original-3-in-1/`
- `/products/cappuccino-strong-italiano/`
- `/products/cappuccino-no-added-sugar/`
- `/products/cappuccino-classic/`
- `/products/latte/`

قیمت، موجودی، ترکیبات و اطلاعات تغذیه‌ای در این صفحات حدس زده نمی‌شوند؛ اطلاعات بسته‌بندی و وضعیت همان روز را فروشگاه تأیید می‌کند.

## اجرای محلی
سایت استاتیک است و می‌توان فایل‌ها را با یک وب‌سرور محلی اجرا کرد. توابع احراز هویت مدیر به محیط Vercel و Node.js نیاز دارند.

## راه‌اندازی احراز هویت مدیر در Vercel
برای فعال‌کردن ورود مدیر، دو متغیر محیطی فقط در Production تعریف کنید:

- `ADMIN_PASSWORD_HASH`: هش scrypt رمز مدیر.
- `SESSION_SECRET`: یک مقدار تصادفی رمزنگاری‌شده با حداقل ۳۲ بایت.

### تولید هش رمز
روی رایانهٔ امن و مورد اعتماد، با Node.js اجرا کنید:

```bash
node scripts/hash-admin-password.mjs
```

رمز باید حداقل ۱۴ کاراکتر باشد. خروجی `ADMIN_PASSWORD_HASH=...` را فقط به‌عنوان مقدار متغیر محیطی در Vercel وارد کنید؛ آن را در GitHub، کد سایت یا چت قرار ندهید.

برای `SESSION_SECRET` یک مقدار تصادفی تولید کنید:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

در Vercel → Project → Settings → Environment Variables، هر دو متغیر را برای Production اضافه کنید و سپس یک Production Deployment جدید بسازید.

ورود مدیر:
`https://dana-store.vercel.app/admin.html`

نشست با کوکی HttpOnly، Secure، SameSite=Strict و عمر ۸ ساعت صادر می‌شود. APIهای مدیر در `/api/admin/` قرار دارند و پاسخ‌هایشان cache نمی‌شوند.

## امنیت
- رمز مدیر به‌صورت متن ساده ذخیره نمی‌شود.
- بررسی رمز با scrypt و مقایسهٔ زمان‌ثابت انجام می‌شود.
- نشست با HMAC-SHA256 امضا می‌شود.
- بدون هر دو متغیر `UPSTASH_REDIS_REST_URL` و `UPSTASH_REDIS_REST_TOKEN`، محدودیت تلاش ورود در حافظهٔ هر instance است و بین instanceها مشترک نیست. برای محافظت سراسری، Upstash Redis باید برای Production و Preview متصل و آزمایش شود.
- هدرهای امنیتی در `vercel.json` تعریف شده‌اند.
- صفحهٔ مدیریت و API از ایندکس موتورهای جست‌وجو مستثنا هستند.

## دامنهٔ اصلی
https://dana-store.vercel.app

## دستیار هوشمند DANA STORE

این نسخه سه بخش دارد: دستیار انتخاب محصول برای مشتریان، ابزار فروش و پاسخ‌گویی، و دستیار بازاریابی و عملیات برای مدیر. رابط عمومی فقط یک ابزار کوچک شناور اضافه می‌کند؛ صفحهٔ اصلی، کاتالوگ و رنگ‌بندی موجود بازطراحی نمی‌شوند.

### اتصال NVIDIA NIM

در تنظیمات پروژهٔ Vercel، این متغیرها را اضافه کنید:

- NVIDIA_NIM_API_KEY: کلید محرمانهٔ صادرشده از NVIDIA API Catalog؛ نوع Sensitive/Encrypted.
- NVIDIA_NIM_MODEL: شناسهٔ دقیق مدل فعال در NVIDIA API Catalog.

درخواست‌ها از سمت سرور به https://integrate.api.nvidia.com/v1/chat/completions فرستاده می‌شوند. کلید API در مرورگر استفاده نمی‌شود. پس از افزودن متغیرها، یک Preview Deployment تازه بسازید و هر دو مسیر مشتری و مدیر را آزمایش کنید.

برای محدودیت درخواست مشترک بین تمام نمونه‌های Serverless، این دو متغیر اختیاری را نیز تنظیم کنید:

- UPSTASH_REDIS_REST_URL
- UPSTASH_REDIS_REST_TOKEN

در صورت نبود Redis، محدودیت محلی هر نمونه فعال است؛ برای استقرار عمومی پرترافیک، Redis مشترک توصیه می‌شود.

### مسیرهای سیستم

- مشتری: ابزار شناور در صفحهٔ اصلی و API در /api/ai/chat.
- مدیر: ورود از /admin.html و سپس صفحهٔ خصوصی /ai-admin.html.
- حالت‌های مدیر: بازاریابی و محتوا، فروش و مشتری، مدیریت عملیات.
- آزمون‌ها: node --test tests/ai-service.test.js

گفت‌وگوها در این نسخه ذخیره نمی‌شوند. اتصال زنده به سفارش‌ها، موجودی، قیمت، Metricool یا پرداخت وجود ندارد. تحلیل داده فقط بر اساس داده‌ای است که مدیر در درخواست وارد می‌کند. هیچ پیام یا پستی خودکار ارسال یا منتشر نمی‌شود.

## اتصال‌های نیازمند اقدام مالک

- اتصال Instagram در Metricool و Windsor.ai نیازمند ورود مجدد OAuth پس از تغییر رمز حساب است.
- دستیار هوشمند به متغیرهای محرمانهٔ `NVIDIA_NIM_API_KEY` و `NVIDIA_NIM_MODEL` نیاز دارد.
- احراز هویت مدیر به `ADMIN_PASSWORD_HASH` و `SESSION_SECRET` نیاز دارد. فقط هش scrypt را در Vercel نگه دارید و رمز را در GitHub یا کد قرار ندهید.
- برای تحلیل ترافیک، Web Analytics باید از داشبورد Vercel برای همین پروژه فعال شود؛ اتصال فقط با تغییر سورس کامل نمی‌شود.
- صفحات عمومی در Service Worker نسخه‌بندی‌شده cache می‌شوند؛ صفحه‌های مدیر و API هرگز cache نمی‌شوند.


## PWA, local SEO and analytics maintenance (2026-12-16)

- Service Worker cache version is bumped when the cache contract changes. Navigation uses network-first with cached fallback; static same-origin assets use stale-while-revalidate so returning visitors get a fast cached response while the browser refreshes it in the background.
- The app requests a Service Worker update on page load with `updateViaCache: 'none'`. The worker excludes admin pages and API routes from caching.
- Local business structured data identifies Abadan as the store's city and Iran as the nationwide service area. The customer-service contact point lists the existing store telephone and Persian/English support. No street address, opening hours, delivery fees or delivery times are fabricated.
- Vercel Web Analytics page-view integration and the custom interaction queue are included in the static HTML. Enable Web Analytics in the Vercel project dashboard under Analytics, then deploy this branch to begin collecting page views. The interaction script tracks product views (including English product URLs), product-detail clicks, WhatsApp clicks, Instagram clicks, language switches and PWA install clicks. Availability of custom-event reporting depends on the Vercel plan.
- Verify Analytics after deployment by checking for a successful request to `/_vercel/insights/view` in browser DevTools Network and confirming data appears in the Vercel Analytics dashboard.
