const { chromium } = require('@playwright/test');

async function checkTypography() {
  const browser = await chromium.launch({ headless: true });
  
  for (const width of [1440, 768, 390, 375]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto('http://localhost:3002', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    const data = await page.evaluate(() => {
      const heading = Array.from(document.querySelectorAll('h2')).find(h => h.textContent.includes('Timeless Elegance'));
      const eyebrow = heading ? heading.parentElement.querySelector('span') : null;
      const tablist = heading ? heading.closest('div.border-b').querySelector('div[role="tablist"]') : null;
      const sectionHeader = heading ? heading.closest('div.border-b') : null;

      const hStyle = heading ? window.getComputedStyle(heading) : null;
      const eStyle = eyebrow ? window.getComputedStyle(eyebrow) : null;
      const tStyle = tablist ? window.getComputedStyle(tablist) : null;

      return {
        heading: {
          text: heading?.textContent.trim(),
          fontSize: hStyle?.fontSize,
          fontWeight: hStyle?.fontWeight,
          lineHeight: hStyle?.lineHeight,
          fontFamily: hStyle?.fontFamily.substring(0, 30),
          rect: heading?.getBoundingClientRect(),
        },
        eyebrow: {
          text: eyebrow?.textContent.trim(),
          fontSize: eStyle?.fontSize,
          letterSpacing: eStyle?.letterSpacing,
          rect: eyebrow?.getBoundingClientRect(),
        },
        tablist: {
          rect: tablist?.getBoundingClientRect(),
          overflowsViewport: tablist ? tablist.getBoundingClientRect().right > window.innerWidth : false,
        },
        sectionHeader: {
          rect: sectionHeader?.getBoundingClientRect(),
          marginBottom: window.getComputedStyle(sectionHeader)?.marginBottom,
          paddingBottom: window.getComputedStyle(sectionHeader)?.paddingBottom,
        }
      };
    });

    console.log(`\n=== Viewport ${width}px ===`);
    console.log('Heading fontSize:', data.heading.fontSize, 'weight:', data.heading.fontWeight);
    console.log('Eyebrow fontSize:', data.eyebrow.fontSize, 'letterSpacing:', data.eyebrow.letterSpacing);
    console.log('Tablist rect:', data.tablist.rect?.width, 'overflows?', data.tablist.overflowsViewport);
    console.log('Section header marginBottom:', data.sectionHeader.marginBottom, 'paddingBottom:', data.sectionHeader.paddingBottom);

    await page.close();
  }

  await browser.close();
}

checkTypography().catch(console.error);

