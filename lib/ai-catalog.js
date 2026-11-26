'use strict';

const PRODUCTS = Object.freeze([
  { id: 1, name: 'Good Day Pure Black', fa: 'پیور بلک', description: 'قهوه فوری خالص؛ ۴۰ ساشه؛ ۱۰۰ گرم' },
  { id: 2, name: 'Good Day Original 3 in 1', fa: 'اورجینال ۳ در ۱', description: 'قهوه فوری ۳ در ۱؛ بستهٔ طلایی' },
  { id: 3, name: 'Cappuccino Strong Italiano', fa: 'کاپوچینو استرانگ ایتالیانو', description: 'کاپوچینو با طعم قوی' },
  { id: 4, name: 'Cappuccino No Added Sugar', fa: 'کاپوچینو بدون شکر افزوده', description: 'بدون شکر افزوده؛ ۲۰ ساشه' },
  { id: 5, name: 'Cappuccino Classic', fa: 'کاپوچینو کلاسیک', description: 'کاپوچینو کلاسیک؛ ۲۰ ساشه' },
  { id: 6, name: 'Good Day Latte', fa: 'لاته', description: 'لاته؛ ۱۰ ساشه؛ ۲۸۰ گرم' }
]);

const STORE_CONTEXT = Object.freeze({
  name: 'DANA STORE',
  location: 'آبادان، خوزستان، ایران',
  brand: 'Good Day',
  whatsapp: '+989106008116',
  whatsappUrl: 'https://wa.me/989106008116',
  instagram: '@danastore.abadan',
  instagramUrl: 'https://www.instagram.com/danastore.abadan/',
  ordering: 'ثبت سفارش از طریق واتساپ یا دایرکت اینستاگرام',
  payment: 'پرداخت آنلاین در وب‌سایت فعال نیست',
  inventory: 'موجودی زنده یا اتصال به سیستم انبار وجود ندارد',
  pricing: 'قیمت‌ها در وب‌سایت ثبت نمی‌شوند و باید از فروشگاه استعلام شوند'
});

function formatProductCatalog() {
  return PRODUCTS.map((product) =>
    '- ' + product.fa + ' (' + product.name + '): ' + product.description
  ).join('\n');
}

module.exports = { PRODUCTS, STORE_CONTEXT, formatProductCatalog };
