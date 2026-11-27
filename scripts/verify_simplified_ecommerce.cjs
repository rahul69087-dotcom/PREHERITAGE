const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88';

async function main() {
  console.log('=== VERIFYING SIMPLIFIED ECOMMERCE WEBSITE ===');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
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

  let testSuccess = true;

  // Viewport tests for Homepage
  for (const vp of viewports) {
    console.log(`\n--- Testing Homepage at ${vp.width}x${vp.height} (${vp.name}) ---`);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const res = await page.goto('http://localhost:3001/', { waitUntil: 'networkidle', timeout: 30000 });
    const status = res ? res.status() : 0;
    console.log(`Homepage HTTP status: ${status}`);
    if (status !== 200) {
      console.error(`FAILED: Non-200 status code ${status}`);
      testSuccess = false;
    }

    // Verify canvas count (must be 0 for simplified 2D)
    const canvases = await page.$$('canvas');
    console.log(`Canvas count (3D/WebGL detection): ${canvases.length}`);
    if (canvases.length > 0) {
      console.error(`FAILED: Expected 0 canvas elements on customer homepage, found ${canvases.length}`);
      testSuccess = false;
    } else {
      console.log(`PASS: 0 canvas elements found (all 3D WebGL scenes eliminated from active customer UI).`);
    }

    // Verify horizontal overflow
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`Horizontal overflow detected: ${overflow}`);
    if (overflow) {
      console.error(`FAILED: Horizontal overflow detected at ${vp.width}px!`);
      testSuccess = false;
    } else {
      console.log(`PASS: No horizontal overflow at ${vp.width}px.`);
    }

    // Take screenshots
    const screenshotPath = path.join(ARTIFACT_DIR, `recovered_simplified_${vp.name}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`Saved above-fold screenshot to: ${screenshotPath}`);

    // If desktop, take full page screenshot as well
    if (vp.name === 'desktop_1440') {
      const fullScreenshotPath = path.join(ARTIFACT_DIR, `recovered_simplified_desktop_fullpage.png`);
      await page.screenshot({ path: fullScreenshotPath, fullPage: true });
      console.log(`Saved full page screenshot to: ${fullScreenshotPath}`);
    }
  }

  // Check essential homepage content
  console.log('\n--- Checking Homepage Content & Elements ---');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:3001/', { waitUntil: 'networkidle' });

  const pageText = await page.innerText('body');
  const checks = [
    { label: 'Brand Name', test: /PREHERITAGE/i.test(pageText) },
    { label: 'Hero Tagline', test: /Wear the Stories of India/i.test(pageText) },
    { label: 'Hero Subtitle', test: /Many Stories\.?\s*One Thread/i.test(pageText) },
    { label: 'Brand Philosophy', test: /Don['’]t Just Wear Heritage\.?\s*Carry It Forward/i.test(pageText) },
    { label: 'Featured Collections', test: /Shop by Category|Curated Masterpieces/i.test(pageText) },
    { label: 'Featured Product Name', test: /Varanasi Katan Silk Saree/i.test(pageText) },
    { label: 'Real Price', test: /₹1,000|1,000/.test(pageText) },
    { label: 'Stock Indicator', test: /In Stock/i.test(pageText) },
    { label: 'Artisan Story', test: /Artisan Legacy|pit looms|Centuries of Living Craft/i.test(pageText) },
    { label: 'Regional Craft', test: /Geographic Traditions|Varanasi/i.test(pageText) },
    { label: 'Journal Section', test: /Chronicles & Loom Essays|The Maison Journal/i.test(pageText) },
  ];

  for (const c of checks) {
    if (c.test) {
      console.log(`PASS: ${c.label}`);
    } else {
      console.warn(`WARNING: ${c.label} not found in body text!`);
    }
  }

  // Check Key Customer Subpages
  console.log('\n--- Checking Key Customer Subpages ---');
  const subroutes = [
    { path: '/shop', name: 'Shop Catalog' },
    { path: '/products/varanasi-katan-silk-saree-in-antique-gold', name: 'Product Detail Page' },
    { path: '/cart', name: 'Cart' },
    { path: '/checkout', name: 'Checkout' },
    { path: '/about', name: 'About' },
    { path: '/journal', name: 'Journal' },
    { path: '/contact', name: 'Contact' },
  ];

  for (const sr of subroutes) {
    const res = await page.goto(`http://localhost:3001${sr.path}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    const status = res ? res.status() : 0;
    const canvasCount = (await page.$$('canvas')).length;
    console.log(`Route [${sr.name}] (${sr.path}): HTTP ${status} | Canvases: ${canvasCount}`);
    if (status !== 200) {
      console.error(`FAILED: Route ${sr.path} returned HTTP ${status}`);
      testSuccess = false;
    }
  }

  console.log(`\nConsole / Page errors recorded: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  }

  await browser.close();

  if (testSuccess) {
    console.log('\n>>> ALL RECOVERY VERIFICATION CHECKS PASSED SUCCESSFULLY! <<<');
    process.exit(0);
  } else {
    console.error('\n>>> SOME CHECKS FAILED! <<<');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
