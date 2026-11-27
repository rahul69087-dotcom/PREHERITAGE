const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88';

async function main() {
  console.log('=== VERIFYING RESTORED OLD WEBSITE DESIGN (PDF 2) ===');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('response', resp => {
    if (resp.status() >= 400 && !resp.url().includes('session') && !resp.url().includes('cart')) {
      console.log(`HTTP ${resp.status()} on ${resp.url()}`);
    }
  });
  page.on('pageerror', err => {
    consoleErrors.push(err.message);
  });

  const viewports = [
    { width: 1440, height: 900, name: 'desktop_1440' },
    { width: 768, height: 1024, name: 'tablet_768' },
    { width: 390, height: 844, name: 'mobile_390' },
    { width: 375, height: 667, name: 'mobile_375' },
  ];

  let allPassed = true;

  // 1. Multi-viewport and Screenshot checks
  for (const vp of viewports) {
    console.log(`\n--- Testing Viewport ${vp.width}x${vp.height} (${vp.name}) ---`);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const res = await page.goto('http://localhost:3001/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1500);
    const status = res ? res.status() : 0;
    console.log(`Homepage HTTP Status: ${status}`);
    if (status !== 200) allPassed = false;

    // Check 3D Canvas presence
    const canvases = await page.$$('canvas');
    console.log(`Canvas count: ${canvases.length}`);
    if (canvases.length !== 0) {
      console.error(`FAILED: Expected 0 canvases on customer homepage, found ${canvases.length}`);
      allPassed = false;
    } else {
      console.log('PASS: 0 canvases (no 3D WebGL scenes present).');
    }

    // Check Horizontal Overflow
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`Horizontal overflow: ${overflow}`);
    if (overflow) {
      console.error(`FAILED: Horizontal overflow detected at ${vp.width}px!`);
      allPassed = false;
    } else {
      console.log(`PASS: No horizontal overflow at ${vp.width}px.`);
    }

    // Save Screenshots
    const aboveFoldPath = path.join(ARTIFACT_DIR, `pdf2_restored_${vp.name}.png`);
    await page.screenshot({ path: aboveFoldPath, fullPage: false });
    console.log(`Saved above-fold screenshot to: ${aboveFoldPath}`);

    if (vp.name === 'desktop_1440') {
      const fullPagePath = path.join(ARTIFACT_DIR, `pdf2_restored_desktop_fullpage.png`);
      await page.screenshot({ path: fullPagePath, fullPage: true });
      console.log(`Saved full page screenshot to: ${fullPagePath}`);
    }
  }

  // 2. Section-by-Section Content Verification against PDF 2
  console.log('\n--- Section-by-Section Verification against PDF 2 ---');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:3001/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  const pageBody = await page.innerText('body');

  const pdf2Assertions = [
    // Header & Announcement
    { label: 'Announcement Bar text', test: /Now Shipping Globally/i.test(pageBody) },
    { label: 'Announcement Track Order', test: /Track Order/i.test(pageBody) },
    { label: 'Announcement Concierge', test: /Concierge/i.test(pageBody) },
    { label: 'Subnav Shop All', test: /Shop All/i.test(pageBody) },
    { label: 'Subnav Sarees', test: /Sarees/i.test(pageBody) },
    { label: 'Subnav Kurtas', test: /Kurtas/i.test(pageBody) },
    { label: "Subnav Men's Wear", test: /Men['’]s Wear/i.test(pageBody) },
    { label: 'Subnav Bestsellers', test: /Bestsellers/i.test(pageBody) },
    { label: 'Subnav Journal', test: /Journal/i.test(pageBody) },
    { label: 'Subnav Our Memoir', test: /Our Memoir/i.test(pageBody) },

    // Hero Section
    { label: 'Hero Indian Soul Global Luxury', test: /Indian soul\s*·\s*Global luxury/i.test(pageBody) },
    { label: 'Hero Heading (Many Stories. One Thread.)', test: /Many Stories\.?\s*One Thread/i.test(pageBody) },
    { label: 'Hero Subtitle', test: /living textile heritage/i.test(pageBody) },
    { label: 'Hero CTA Explore the Collection', test: /Explore the Collection/i.test(pageBody) },
    { label: 'Hero CTA The Artisan Memoir', test: /The Artisan Memoir/i.test(pageBody) },

    // Brand Philosophy (CulturalStory)
    { label: 'Philosophy Header', test: /The Philosophy of Preheritage/i.test(pageBody) },
    { label: 'Philosophy Sacred Craft Caption', test: /180 days of patient hand-knotting/i.test(pageBody) },
    { label: 'Philosophy 28 Indian States', test: /28 Indian states/i.test(pageBody) },
    { label: 'Philosophy Memoir Link', test: /Read The Full Heritage Memoir/i.test(pageBody) },

    // Shop by Category (8 Categories)
    { label: 'Category Section Header', test: /Shop by Category/i.test(pageBody) },
    { label: 'Category Sarees', test: /Six yards of unstitched poetry/i.test(pageBody) },
    { label: 'Category Kurtas & Tunics', test: /Kurtas & Tunics/i.test(pageBody) },
    { label: 'Category Lehengas', test: /Lehengas/i.test(pageBody) },
    { label: 'Category Handloom', test: /Handloom/i.test(pageBody) },
    { label: 'Category Handicrafts & Decor', test: /Handicrafts & Decor/i.test(pageBody) },
    { label: 'Category Art Posters', test: /Art Posters/i.test(pageBody) },
    { label: 'Category Accessories & Shawls', test: /Accessories & Shawls/i.test(pageBody) },
    { label: "Category Men's Ethnic Wear", test: /Men['’]s Ethnic Wear/i.test(pageBody) },

    // Timeless Elegance (Featured Product Showcase)
    { label: 'Timeless Elegance Header', test: /Timeless Elegance/i.test(pageBody) },
    { label: 'Patron Favorites & Curated Drops', test: /Patron Favorites & Curated Drops/i.test(pageBody) },
    { label: 'Curated All Tab', test: /Curated All/i.test(pageBody) },
    { label: 'Patron Bestseller Badge', test: /Patron Bestseller/i.test(pageBody) },
    { label: 'Varanasi Atelier Badge', test: /Varanasi Atelier/i.test(pageBody) },
    { label: 'Varanasi Katan Silk Saree in Antique Gold', test: /Varanasi Katan Silk Saree in Antique Gold/i.test(pageBody) },
    { label: 'Real Price ₹1,000', test: /₹1,000/i.test(pageBody) },
    { label: 'Stock Indicator', test: /Vault Availability: 2 Ready for Dispatch/i.test(pageBody) },
    { label: 'Reserve to Shopping Bag CTA', test: /Reserve to Shopping Bag/i.test(pageBody) },
    { label: 'Inspect Full Memoir CTA', test: /Inspect Full Memoir/i.test(pageBody) },
    { label: 'View Complete Handloom Catalogue', test: /View Complete Handloom Catalogue/i.test(pageBody) },

    // Regional Looms (ShopByRegion)
    { label: 'Shop by Cultural Region Header', test: /Shop by Cultural Region/i.test(pageBody) },
    { label: 'Region Bengal', test: /Bengal/i.test(pageBody) },
    { label: 'Region Kanchipuram', test: /Kanchipuram/i.test(pageBody) },
    { label: 'Region Kashmir', test: /Kashmir/i.test(pageBody) },
    { label: 'Region Kutch & Patan', test: /Kutch & Patan/i.test(pageBody) },
    { label: 'Region Rajasthan', test: /Rajasthan/i.test(pageBody) },
    { label: 'Region Varanasi', test: /Varanasi/i.test(pageBody) },

    // Customer Testimonials (Patron Voices)
    { label: 'Testimonials Header', test: /Patron Voices|Connoisseurs Worldwide/i.test(pageBody) },
    { label: 'Customer Gayatri Devi Varma', test: /Gayatri Devi Varma/i.test(pageBody) },
    { label: 'Customer Rohit & Meera Singhania', test: /Rohit & Meera Singhania/i.test(pageBody) },
    { label: 'Customer Anya Sharma-Levy', test: /Anya Sharma-Levy/i.test(pageBody) },

    // Social Gallery
    { label: 'Social Gallery Tag', test: /@preheritage/i.test(pageBody) },
    { label: 'Follow the Heritage Journey', test: /Follow the Heritage Journey/i.test(pageBody) },

    // Footer
    { label: 'Footer Newsletter', test: /Notes from PREHERITAGE/i.test(pageBody) },
    { label: 'Footer WhatsApp Contact', test: /Contact PREHERITAGE/i.test(pageBody) },
    { label: 'Footer Brand Philosophy', test: /Indian soul\. Global luxury\. Timeless identity\./i.test(pageBody) },
    { label: 'Footer Tagline', test: /Wear the Stories of India/i.test(pageBody) },
    { label: 'Footer Copyright', test: /PREHERITAGE\. All rights reserved\./i.test(pageBody) },
  ];

  let passedAssertions = 0;
  for (const a of pdf2Assertions) {
    if (a.test) {
      console.log(`PASS: ${a.label}`);
      passedAssertions++;
    } else {
      console.error(`FAILED: ${a.label} not found!`);
      allPassed = false;
    }
  }
  console.log(`\nAssertions Passed: ${passedAssertions}/${pdf2Assertions.length}`);

  // 3. Test Interactive E-Commerce Flows
  console.log('\n--- Testing Interactive E-Commerce Flows ---');

  // Test Reserve to Shopping Bag
  const reserveBtn = await page.getByRole('button', { name: /Reserve to Shopping Bag/i });
  if (await reserveBtn.count() > 0) {
    await reserveBtn.click();
    console.log('Clicked "Reserve to Shopping Bag" on Featured Product');
    await page.waitForTimeout(1000);
    const cartText = await page.innerText('body');
    if (cartText.includes('reserved to your shopping bag')) {
      console.log('PASS: Add to cart success message displayed!');
    }
  }

  // Test Subpages & Navigation
  const subpages = [
    { path: '/shop', name: 'Shop Catalog' },
    { path: '/products/varanasi-katan-silk-saree-in-antique-gold', name: 'Product Detail Page' },
    { path: '/cart', name: 'Cart' },
    { path: '/checkout', name: 'Checkout' },
    { path: '/about', name: 'About' },
    { path: '/journal', name: 'Journal' },
    { path: '/contact', name: 'Contact' },
    { path: '/login', name: 'Login' },
  ];

  for (const sp of subpages) {
    const res = await page.goto(`http://localhost:3001${sp.path}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    const status = res ? res.status() : 0;
    const canvasCount = (await page.$$('canvas')).length;
    console.log(`Route [${sp.name}] (${sp.path}): HTTP ${status} | Canvases: ${canvasCount}`);
    if (status !== 200 || canvasCount > 0) {
      allPassed = false;
    }
  }

  // Filter 401s for guest auth endpoints
  const genuineErrors = consoleErrors.filter(e => !e.includes('401'));
  console.log(`\nGenuine Console Errors: ${genuineErrors.length}`);
  if (genuineErrors.length > 0) {
    console.log('Errors:', genuineErrors);
  }

  await browser.close();

  if (allPassed && genuineErrors.length === 0) {
    console.log('\n>>> RESTORATION VERIFICATION COMPLETE: ALL CHECKS PASSED (EXIT 0) <<<');
    process.exit(0);
  } else {
    console.error('\n>>> RESTORATION VERIFICATION FAILED (EXIT 1) <<<');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal test execution error:', err);
  process.exit(1);
});
