const { chromium } = require('@playwright/test');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';
const BASE_URL = 'http://localhost:3002';

async function testDesktopResolutions() {
  const browser = await chromium.launch({ headless: true });

  const resolutions = [
    { label: 'desk_1280x800', width: 1280, height: 800 },
    { label: 'desk_1440x900', width: 1440, height: 900 },
    { label: 'desk_1920x1080', width: 1920, height: 1080 },
    { label: 'desk_2560x1440', width: 2560, height: 1440 },
  ];

  for (const res of resolutions) {
    const page = await browser.newPage({ viewport: { width: res.width, height: res.height } });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    await page.evaluate(() => {
      // Soften header gradient
      const headerDiv = document.querySelector('#site-header > div:last-child');
      if (headerDiv) {
        headerDiv.className = headerDiv.className.replace(
          /bg-gradient-to-b[^\"]+/,
          'bg-gradient-to-b from-charcoal-950/65 via-charcoal-950/30 to-transparent backdrop-blur-[2px] py-3.5 sm:py-4 border-b border-white/10'
        );
      }

      // Parallax container top & scale
      const wrap = document.querySelector('section > div:first-child');
      if (wrap) {
        wrap.style.top = '28px';
        wrap.style.height = 'calc(100% - 28px + 4%)';
      }

      const img = document.querySelector('section img');
      if (img) {
        img.style.objectPosition = '76% 0%';
      }
    });

    await page.waitForTimeout(300);
    const shotPath = path.join(ARTIFACT_DIR, `res_test_${res.label}.png`);
    await page.screenshot({ path: shotPath });
    console.log(`Saved: ${shotPath}`);
    await page.close();
  }

  await browser.close();
}

testDesktopResolutions().catch(console.error);

