const fs = require('fs');
const path = require('path');

const publicDir = 'D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo\\public';

const assets = [
  '/images/hero/hero-many-stories-v2.webp',
  '/images/story/artisan-pit-loom.jpg',
  '/images/categories/category-sarees.jpg',
  '/images/categories/category-kurtas.jpg',
  '/images/categories/category-lehengas.jpg',
  '/images/categories/category-handloom.jpg',
  '/images/categories/category-decor.jpg',
  '/images/categories/category-posters.jpg',
  '/images/categories/category-shawls.jpg',
  '/images/categories/category-mens.jpg',
  '/images/products/varanasi-kadwa-silk-saree-1.jpg',
  '/images/products/varanasi-kadwa-silk-saree-2.jpg',
  '/images/regions/region-bengal.jpg',
  '/images/regions/region-kanchipuram.jpg',
  '/images/regions/region-kashmir.jpg',
  '/images/regions/region-gujarat.jpg',
  '/images/regions/region-rajasthan.jpg',
  '/images/regions/region-varanasi.jpg',
  '/images/social/social-kadwa-threads.jpg',
  '/images/social/social-chanderi-kurtas.jpg',
  '/images/social/social-gota-patti-lehenga.jpg',
  '/images/social/social-pashmina-cashmere.jpg',
];

console.log('--- Checking Asset Availability ---');
let missing = 0;
for (const a of assets) {
  const full = path.join(publicDir, a.replace(/\//g, '\\'));
  if (fs.existsSync(full)) {
    console.log(`EXISTS: ${a}`);
  } else {
    console.log(`MISSING: ${a}`);
    missing++;
  }
}

console.log(`Total missing: ${missing}`);

