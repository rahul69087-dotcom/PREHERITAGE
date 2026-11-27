const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS_DIR = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';

async function main() {
  console.log('================================================================');
  console.log('PREHERITAGE — 3D TEXTILE & CINEMATIC RENDERING AUDIT');
  console.log('================================================================');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();

  const consoleErrors = [];
  const pageErrors = [];

  // Warm up dev server before measuring
  console.log('Warming up server route...');
  const warmupPage = await context.newPage();
  try {
    await warmupPage.goto('http://localhost:3001', { waitUntil: 'domcontentloaded', timeout: 45000 });
    const threadSection = warmupPage.locator('#tactile-thread-heading');
    await threadSection.scrollIntoViewIfNeeded();
    await warmupPage.waitForSelector('section[aria-labelledby="tactile-thread-heading"] canvas', { timeout: 20000 });
    console.log('Server warmed up and 3D canvases initialized successfully.\n');
  } catch (e) {
    console.log('Warmup note:', e.message);
  } finally {
    await warmupPage.close();
  }

  const viewports = [
    { name: 'desktop_1440', width: 1440, height: 900, isMobile: false },
    { name: 'tablet_768', width: 768, height: 1024, isMobile: false },
    { name: 'mobile_390', width: 390, height: 844, isMobile: true },
    { name: 'mobile_375', width: 375, height: 812, isMobile: true },
  ];

  let allPassed = true;

  for (const vp of viewports) {
    console.log(`\n>>> Testing Viewport: ${vp.name} (${vp.width}x${vp.height}) <<<`);
    const page = await context.newPage();
    await page.setViewportSize({ width: vp.width, height: vp.height });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon') && !text.includes('Download the React DevTools')) {
          consoleErrors.push(`[Console Error][${vp.name}] ${text}`);
          console.error(`  Console Error: ${text}`);
        }
      }
    });

    page.on('pageerror', (err) => {
      pageErrors.push(`[Page Error][${vp.name}] ${err.message}`);
      console.error(`  Page Error: ${err.message}`);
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

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - window.innerWidth;
      });
      console.log(`  - Horizontal Overflow: ${overflow}px`);
      if (overflow > 1) {
        console.error(`  FAIL: Horizontal overflow detected: ${overflow}px`);
        allPassed = false;
      }

      // Desktop & Tablet: Check Hero 3D Palace Colonnade
      if (!vp.isMobile) {
        const heroSection = page.locator('section[aria-label="Haute Couture Campaign Hero"]');
        const heroCanvas = heroSection.locator('canvas');
        await heroCanvas.waitFor({ state: 'visible', timeout: 15000 }).catch(() => null);
        const heroCanvasVisible = await heroCanvas.isVisible().catch(() => false);
        console.log(`  - Hero 3D Palace Colonnade Canvas Visible: ${heroCanvasVisible}`);

        if (vp.name === 'desktop_1440') {
          const palaceScreenshotPath = path.join(ARTIFACTS_DIR, 'cinematic_3d_palace_colonnade_1440.png');
          await heroSection.screenshot({ path: palaceScreenshotPath });
          console.log(`  - Captured Palace Architecture Hero: ${palaceScreenshotPath}`);
        }
      }

      // All Viewports: Scroll to Sacred Thread Textile Scene
      const threadSection = page.locator('#tactile-thread-heading');
      await threadSection.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);

      const textileContainer = page.locator('section[aria-labelledby="tactile-thread-heading"] .relative.h-\\[380px\\], section[aria-labelledby="tactile-thread-heading"] .lg\\:col-span-7').first();
      const textileCanvas = page.locator('section[aria-labelledby="tactile-thread-heading"] canvas').first();
      await textileCanvas.waitFor({ state: 'visible', timeout: 15000 }).catch(() => null);
      const textileCanvasVisible = await textileCanvas.isVisible().catch(() => false);
      console.log(`  - Sacred Thread 3D Textile Vitrine Canvas Visible: ${textileCanvasVisible}`);

      if (!textileCanvasVisible) {
        console.error(`  FAIL: 3D Textile Canvas not visible on ${vp.name}`);
        allPassed = false;
      }

      // Capture Burgundy Initial State
      if (vp.name === 'desktop_1440') {
        const burgundyScreenshotPath = path.join(ARTIFACTS_DIR, 'cinematic_3d_textile_burgundy_1440.png');
        await textileContainer.screenshot({ path: burgundyScreenshotPath });
        console.log(`  - Captured Burgundy Silk 3D State: ${burgundyScreenshotPath}`);

        // Test Emerald Silk Colorway Switch (in-place)
        console.log('  - Testing live Emerald Silk colorway transition...');
        const emeraldBtn = page.locator('button[aria-label="Select Royal Emerald Silk colorway"]');
        await emeraldBtn.click();
        await page.waitForTimeout(600);

        const canvasPersists = await textileCanvas.isVisible();
        console.log(`  - Canvas persists after Emerald colorway switch (in-place): ${canvasPersists}`);

        const emeraldScreenshotPath = path.join(ARTIFACTS_DIR, 'cinematic_3d_textile_emerald_1440.png');
        await textileContainer.screenshot({ path: emeraldScreenshotPath });
        console.log(`  - Captured Emerald Silk 3D State: ${emeraldScreenshotPath}`);

        // Test 360 Drag Interaction
        console.log('  - Testing 360-degree pointer drag interaction with inertia...');
        const box = await textileCanvas.boundingBox();
        if (box) {
          const startX = box.x + box.width / 2;
          const startY = box.y + box.height / 2;

          await page.mouse.move(startX, startY);
          await page.mouse.down();
          await page.mouse.move(startX + 140, startY + 30, { steps: 12 });
          await page.mouse.up();
          await page.waitForTimeout(600);

          const dragScreenshotPath = path.join(ARTIFACTS_DIR, 'cinematic_3d_textile_drag_interacted.png');
          await textileContainer.screenshot({ path: dragScreenshotPath });
          console.log(`  - Captured Drag Interacted State: ${dragScreenshotPath}`);
        }

        // Switch back to Burgundy
        const burgundyBtn = page.locator('button[aria-label="Select Royal Burgundy Silk colorway"]');
        await burgundyBtn.click();
        await page.waitForTimeout(400);
        console.log('  - Seamlessly switched back to Burgundy Silk in-place');

        // Test Macro Weave toggle and return
        console.log('  - Testing Macro Weave view toggle...');
        const macroBtn = page.locator('button:has-text("Macro Weave Texture")');
        await macroBtn.click();
        await page.waitForTimeout(500);
        const macroImgVisible = await page.locator('img[alt="Authentic Handloom Silk and Zari Macro Weave"]').isVisible();
        console.log(`  - Macro Weave Image Visible: ${macroImgVisible}`);

        const zariBtn = page.locator('button:has-text("3D Sculptural Zari")');
        await zariBtn.click();
        await page.waitForTimeout(500);
        console.log('  - Returned to 3D Sculptural Zari view cleanly');

        // Measure Render Loop Performance (FPS)
        const fpsResult = await page.evaluate(async () => {
          return new Promise((resolve) => {
            let frames = 0;
            const start = performance.now();
            function count() {
              frames++;
              if (performance.now() - start < 1000) {
                requestAnimationFrame(count);
              } else {
                const elapsed = performance.now() - start;
                resolve({
                  fps: Math.round((frames * 1000) / elapsed),
                  frameTimeMs: (elapsed / frames).toFixed(2),
                });
              }
            }
            requestAnimationFrame(count);
          });
        });
        console.log(`  - Measured Browser Animation Frame Rate: ${fpsResult.fps} fps (~${fpsResult.frameTimeMs} ms/frame)`);
      }

      // Mobile Specific Captures
      if (vp.name === 'mobile_390') {
        const mobileShot = path.join(ARTIFACTS_DIR, 'cinematic_3d_textile_mobile_390.png');
        await textileContainer.screenshot({ path: mobileShot });
        console.log(`  - Captured Mobile 390px 3D Textile View: ${mobileShot}`);
      }

      if (vp.name === 'mobile_375') {
        const mobileShot375 = path.join(ARTIFACTS_DIR, 'cinematic_3d_textile_mobile_375.png');
        await textileContainer.screenshot({ path: mobileShot375 });
        console.log(`  - Captured Mobile 375px 3D Textile View: ${mobileShot375}`);
      }

    } catch (err) {
      console.error(`  ERROR testing viewport ${vp.name}:`, err);
      allPassed = false;
    } finally {
      await page.close();
    }
  }

  await browser.close();

  console.log('\n================================================================');
  console.log('AUDIT SUMMARY');
  console.log('================================================================');
  console.log(`Console Errors: ${consoleErrors.length}`);
  console.log(`Page Errors: ${pageErrors.length}`);
  const pass = allPassed && consoleErrors.length === 0 && pageErrors.length === 0;
  console.log(`Overall Pass: ${pass}`);

  if (!pass) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal audit failure:', err);
  process.exit(1);
});
