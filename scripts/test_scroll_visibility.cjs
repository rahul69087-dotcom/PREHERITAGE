const { chromium } = require('@playwright/test');

async function testScroll() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3002', { waitUntil: 'networkidle' });

  const scrollPositions = [0, 50, 100, 200, 300, 500];

  for (const pos of scrollPositions) {
    await page.evaluate((y) => window.scrollTo(0, y), pos);
    await page.waitForTimeout(300);

    const data = await page.evaluate(() => {
      const heading = document.querySelector('section.bg-ivory-100 h2');
      const image = document.querySelector('section.bg-ivory-100 img');
      const hStyle = heading ? window.getComputedStyle(heading.closest('div[style*="opacity"]')) : null;
      const imgStyle = image ? window.getComputedStyle(image.closest('div[style*="opacity"]')) : null;
      const story = document.querySelector('section.bg-ivory-100');
      const storyRect = story ? story.getBoundingClientRect() : null;

      return {
        scrollY: window.scrollY,
        storyRectTop: storyRect?.top,
        headingOpacity: hStyle?.opacity,
        imageOpacity: imgStyle?.opacity,
      };
    });

    console.log(`ScrollY = ${pos}px: storyRect.top = ${data.storyRectTop}px | Heading Opacity = ${data.headingOpacity} | Image Opacity = ${data.imageOpacity}`);
  }

  await browser.close();
}

testScroll().catch(console.error);

