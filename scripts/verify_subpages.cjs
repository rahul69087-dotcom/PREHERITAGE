const { chromium } = require('playwright');

async function testSubpages() {
  console.log('--- Testing Key Storefront Routes ---');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  const routes = [
    { url: 'http://localhost:3001/shop', name: 'Shop All Collections' },
    { url: 'http://localhost:3001/collections/mens-ethnic-wear', name: 'Imperial Menswear Collection' },
    { url: 'http://localhost:3001/products/varanasi-katan-silk-saree-in-antique-gold', name: 'Product Detail Page' },
    { url: 'http://localhost:3001/about', name: 'The Atelier Memoir' },
    { url: 'http://localhost:3001/journal', name: 'The Maison Journal' },
    { url: 'http://localhost:3001/contact', name: 'Concierge Contact' },
    { url: 'http://localhost:3001/cart', name: 'Cart Page' },
    { url: 'http://localhost:3001/checkout', name: 'Checkout Page' },
  ];

  let allPassed = true;
  for (const r of routes) {
    const res = await page.goto(r.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const status = res ? res.status() : 0;
    console.log(`Route [${r.name}] (${r.url}): HTTP ${status}`);
    if (status !== 200) allPassed = false;
  }

  await browser.close();
  if (allPassed) {
    console.log('>>> ALL ROUTE CHECKS PASSED (EXIT 0) <<<');
    process.exit(0);
  } else {
    console.error('>>> SOME ROUTE CHECKS FAILED (EXIT 1) <<<');
    process.exit(1);
  }
}

testSubpages().catch(console.error);

