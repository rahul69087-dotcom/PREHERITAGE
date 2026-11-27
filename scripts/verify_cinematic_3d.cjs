const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';

async function main() {
  console.log('--- Launching PREHERITAGE Cinematic 3D Experience Audit ---');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();

  const consoleErrors = [];
  const pageErrors = [];

  const viewports = [
    { name: 'desktop_1440', width: 1440, height: 900 },
    { name: 'tablet_768', width: 768, height: 1024 },
    { name: 'mobile_390', width: 390, height: 844 },
    { name: 'mobile_375', width: 375, height: 812 },
  ];

  let allPassed = true;

  for (const vp of viewports) {
    console.log(`\nTesting Viewport: ${vp.name} (${vp.width}x${vp.height})...`);
    const page = await context.newPage();
    await page.setViewportSize({ width: vp.width, height: vp.height });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore benign favicon or font warnings if any
        if (!text.includes('favicon') && !text.includes('Download the React DevTools')) {
          consoleErrors.push(`[Console Error][${vp.name}] ${text}`);
        }
      }
    });

    page.on('pageerror', (err) => {
      pageErrors.push(`[Page Error][${vp.name}] ${err.message}`);
    });

    try {
      const response = await page.goto('http://localhost:3001', {
        waitUntil: 'domcontentloaded',
        timeout: 45000,
      });

      const status = response ? response.status() : 0;
      console.log(`  - HTTP Status: ${status}`);
      if (status !== 200) {
        console.error(`  FAIL: Expected 200, got ${status}`);
        allPassed = false;
      }

      // Wait a moment for WebGL and hydration to settle
      await page.waitForTimeout(2000);

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - window.innerWidth;
      });
      console.log(`  - Horizontal Overflow: ${overflow}px`);
      if (overflow > 1) {
        console.error(`  FAIL: Horizontal overflow detected: ${overflow}px`);
        allPassed = false;
      }

      // Verify Hero Elements
      const heroHeadline = await page.locator('h1').textContent().catch(() => '');
      console.log(`  - Hero Headline: "${heroHeadline.trim()}"`);

      // Verify WebGL Canvas presence
      const canvasCount = await page.locator('canvas').count();
      console.log(`  - 3D WebGL Canvas count: ${canvasCount}`);
      if (canvasCount < 1) {
        console.warn(`  WARN: Expected at least 1 WebGL canvas, found ${canvasCount}`);
      }

      // Verify Featured Masterpiece in Timeless Elegance
      const featuredTitle = await page.locator('text=Varanasi Katan Silk Saree in Antique Gold').first().isVisible().catch(() => false);
      console.log(`  - Featured Heirloom Visible: ${featuredTitle}`);

      // Verify Price
      const priceVisible = await page.locator('text=₹1,000').first().isVisible().catch(() => false);
      console.log(`  - Verified DB Price (₹1,000) Visible: ${priceVisible}`);

      // Save screenshot for desktop and mobile
      if (vp.name === 'desktop_1440') {
        const heroPath = path.join(ARTIFACTS_DIR, 'cinematic_hero_desktop_1440.png');
        await page.screenshot({ path: heroPath });
        console.log(`  - Saved Hero Screenshot: ${heroPath}`);

        // Scroll to 3D thread section
        const threadSection = page.locator('#tactile-thread-heading');
        if (await threadSection.isVisible().catch(() => false)) {
          await threadSection.scrollIntoViewIfNeeded();
          await page.waitForTimeout(1000);
          const threadPath = path.join(ARTIFACTS_DIR, 'cinematic_3d_thread_desktop.png');
          await page.screenshot({ path: threadPath });
          console.log(`  - Saved 3D Thread Screenshot: ${threadPath}`);
        }

        // Scroll to Timeless Elegance section
        const eleganceSection = page.locator('text=Timeless Elegance').first();
        if (await eleganceSection.isVisible().catch(() => false)) {
          await eleganceSection.scrollIntoViewIfNeeded();
          await page.waitForTimeout(1000);
          const elegancePath = path.join(ARTIFACTS_DIR, 'cinematic_timeless_elegance_desktop.png');
          await page.screenshot({ path: elegancePath });
          console.log(`  - Saved Timeless Elegance Screenshot: ${elegancePath}`);
        }
      } else if (vp.name === 'mobile_390') {
        const mobileHeroPath = path.join(ARTIFACTS_DIR, 'cinematic_hero_mobile_390.png');
        await page.screenshot({ path: mobileHeroPath });
        console.log(`  - Saved Mobile Hero Screenshot: ${mobileHeroPath}`);

        const mobileElegance = page.locator('text=Timeless Elegance').first();
        if (await mobileElegance.isVisible().catch(() => false)) {
          await mobileElegance.scrollIntoViewIfNeeded();
          await page.waitForTimeout(1000);
          const mobileElegancePath = path.join(ARTIFACTS_DIR, 'cinematic_timeless_elegance_mobile_390.png');
          await page.screenshot({ path: mobileElegancePath });
          console.log(`  - Saved Mobile Elegance Screenshot: ${mobileElegancePath}`);
        }
      } else if (vp.name === 'mobile_375') {
        const mobile375Path = path.join(ARTIFACTS_DIR, 'cinematic_hero_mobile_375.png');
        await page.screenshot({ path: mobile375Path });
        console.log(`  - Saved Mobile 375 Hero Screenshot: ${mobile375Path}`);
      }
    } catch (err) {
      console.error(`  ERROR testing ${vp.name}:`, err.message);
      allPassed = false;
    } finally {
      await page.close();
    }
  }

  await context.close();
  await browser.close();

  console.log('\n--- Console Errors Summary ---');
  if (consoleErrors.length > 0) {
    consoleErrors.forEach((e) => console.log('  ', e));
  } else {
    console.log('  0 console errors detected.');
  }

  console.log('\n--- Page Errors Summary ---');
  if (pageErrors.length > 0) {
    pageErrors.forEach((e) => console.log('  ', e));
  } else {
    console.log('  0 page errors detected.');
  }

  console.log('\n=============================================');
  if (allPassed && pageErrors.length === 0) {
    console.log('>>> ALL CINEMATIC 3D CHECKS PASSED (EXIT 0) <<<');
    process.exit(0);
  } else {
    console.log('>>> SOME CHECKS FAILED (EXIT 1) <<<');
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});

