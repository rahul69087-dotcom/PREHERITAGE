const { chromium } = require('@playwright/test');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';
const BASE_URL = 'http://localhost:3002';

async function captureScreenshots() {
  console.log('=== Capturing Screenshots of Timeless Elegance Section ===');
  const browser = await chromium.launch({ headless: true });

  const viewports = [
    { name: 'desktop_1440', width: 1440, height: 900 },
    { name: 'tablet_768', width: 768, height: 1024 },
    { name: 'mobile_390', width: 390, height: 844 },
    { name: 'mobile_375', width: 375, height: 667 },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    // Scroll into the BestSellers / Timeless Elegance section
    const sectionFound = await page.evaluate(() => {
      const heading = Array.from(document.querySelectorAll('h2')).find(h => h.textContent.includes('Timeless Elegance'));
      if (heading) {
        heading.scrollIntoView({ behavior: 'instant', block: 'start' });
        // Scroll back slightly so the header and section top are framed perfectly
        window.scrollBy(0, -60);
        return true;
      }
      return false;
    });

    await page.waitForTimeout(500);

    const screenshotPath = path.join(ARTIFACT_DIR, `timeless_elegance_${vp.name}.png`);
    await page.screenshot({ path: screenshotPath });
    console.log(`Saved screenshot: ${screenshotPath}`);

    await page.close();
  }

  await browser.close();
  console.log('=== All Timeless Elegance Screenshots Captured ===');
}

captureScreenshots().catch(console.error);

