const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3002', { waitUntil: 'networkidle' });

  const scrollPositions = [0, 20, 40, 60, 80, 100, 150, 200, 400, 500];

  for (const pos of scrollPositions) {
    await page.evaluate((y) => window.scrollTo(0, y), pos);
    await page.waitForTimeout(100);

    const state = await page.evaluate(() => {
      const header = document.querySelector('header');
      const announcement = header ? header.children[0] : null;
      const navContainer = header ? header.children[1] : null;

      const headerRect = header ? header.getBoundingClientRect() : null;
      const announceRect = announcement ? announcement.getBoundingClientRect() : null;
      const navRect = navContainer ? navContainer.getBoundingClientRect() : null;

      const logo = document.querySelector('header a[href="/"]');
      const logoRect = logo ? logo.getBoundingClientRect() : null;

      return {
        scrollY: window.scrollY,
        headerClasses: header ? header.className : null,
        headerTransform: header ? window.getComputedStyle(header).transform : null,
        headerRect,
        announceRect,
        navRect,
        logoVisible: logoRect && logoRect.top >= 0 && logoRect.bottom <= window.innerHeight,
        logoRect,
      };
    });

    console.log(`Scroll ${pos}:`, JSON.stringify(state));
  }

  await browser.close();
})();

