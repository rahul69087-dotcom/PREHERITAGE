const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';
const BASE_URL = 'http://localhost:3002';

async function verifyAll() {
  console.log('=== Starting Full Playwright Verification of Hero Whitespace Fix ===');
  const browser = await chromium.launch({ headless: true });

  const viewports = [
    { name: 'desktop_1440', width: 1440, height: 900, scrollTarget: 700 },
    { name: 'tablet_768', width: 768, height: 1024, scrollTarget: 800 },
    { name: 'mobile_390', width: 390, height: 844, scrollTarget: 700 },
    { name: 'mobile_375', width: 375, height: 667, scrollTarget: 550 },
  ];

  const results = [];

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);

    // Initial fold measurements
    const foldData = await page.evaluate((vpHeight) => {
      const hero = document.querySelector('section[aria-label="PREHERITAGE Campaign Showcase"]');
      const story = document.querySelector('section.bg-ivory-100');
      const header = document.querySelector('header#site-header');

      const heroRect = hero ? hero.getBoundingClientRect() : null;
      const storyRect = story ? story.getBoundingClientRect() : null;
      const headerRect = header ? header.getBoundingClientRect() : null;

      return {
        viewportHeight: window.innerHeight,
        heroRect: { top: heroRect?.top, bottom: heroRect?.bottom, height: heroRect?.height },
        storyRect: { top: storyRect?.top, bottom: storyRect?.bottom, height: storyRect?.height },
        headerHeight: headerRect?.height,
        gapBetweenHeroAndStory: storyRect && heroRect ? storyRect.top - heroRect.bottom : null,
        remainingFoldAfterHero: heroRect ? Math.max(0, vpHeight - heroRect.bottom) : null,
        isHeroFillingFold: heroRect ? heroRect.height >= vpHeight : false,
      };
    }, vp.height);

    console.log(`\n[${vp.name}] Fold Diagnostics:`, JSON.stringify(foldData, null, 2));

    // Capture initial fold screenshot
    const foldScreenshotPath = path.join(ARTIFACT_DIR, `whitespace_fixed_${vp.name}_fold.png`);
    await page.screenshot({ path: foldScreenshotPath });
    console.log(`Saved: ${foldScreenshotPath}`);

    // Scroll to reveal the natural transition to CulturalStory
    await page.evaluate((y) => window.scrollTo(0, y), vp.scrollTarget);
    await page.waitForTimeout(600);

    // Transition diagnostics
    const transitionData = await page.evaluate(() => {
      const heading = document.querySelector('section.bg-ivory-100 h2');
      const image = document.querySelector('section.bg-ivory-100 img');
      const headingContainer = heading ? heading.closest('div[style*="opacity"]') : null;
      const imageContainer = image ? image.closest('div[style*="opacity"]') : null;

      return {
        scrollY: window.scrollY,
        headingOpacity: headingContainer ? window.getComputedStyle(headingContainer).opacity : null,
        imageOpacity: imageContainer ? window.getComputedStyle(imageContainer).opacity : null,
      };
    });

    console.log(`[${vp.name}] Transition at scrollY=${vp.scrollTarget}:`, JSON.stringify(transitionData, null, 2));

    // Capture transition screenshot
    const transitionScreenshotPath = path.join(ARTIFACT_DIR, `whitespace_fixed_${vp.name}_transition.png`);
    await page.screenshot({ path: transitionScreenshotPath });
    console.log(`Saved: ${transitionScreenshotPath}`);

    results.push({
      viewport: vp.name,
      width: vp.width,
      height: vp.height,
      foldData,
      transitionData,
    });

    await page.close();
  }

  // Full-page desktop screenshot for holistic context
  const fullPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await fullPage.goto(BASE_URL, { waitUntil: 'networkidle' });
  await fullPage.waitForTimeout(1000);
  const fullPageScreenshotPath = path.join(ARTIFACT_DIR, 'whitespace_fixed_desktop_fullpage.png');
  await fullPage.screenshot({ path: fullPageScreenshotPath, fullPage: true });
  console.log(`Saved full page: ${fullPageScreenshotPath}`);
  await fullPage.close();

  await browser.close();

  console.log('\n=== All Verification Completed Successfully ===');
  return results;
}

verifyAll().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});

