const { chromium } = require('@playwright/test');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3002', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  const data = await page.evaluate(() => {
    const header = document.querySelector('header');
    const announcementBar = header ? header.children[0] : null;
    const mainNavHeader = header ? header.children[1] : null;
    const hero = document.querySelector('section');

    return {
      header: header ? {
        rect: header.getBoundingClientRect(),
        classes: header.className,
        transform: window.getComputedStyle(header).transform,
        zIndex: window.getComputedStyle(header).zIndex,
        position: window.getComputedStyle(header).position,
        top: window.getComputedStyle(header).top,
        height: window.getComputedStyle(header).height,
        display: window.getComputedStyle(header).display,
        visibility: window.getComputedStyle(header).visibility,
        opacity: window.getComputedStyle(header).opacity,
      } : null,
      announcementBar: announcementBar ? {
        rect: announcementBar.getBoundingClientRect(),
        classes: announcementBar.className,
        height: window.getComputedStyle(announcementBar).height,
        display: window.getComputedStyle(announcementBar).display,
        visibility: window.getComputedStyle(announcementBar).visibility,
      } : null,
      mainNavHeader: mainNavHeader ? {
        rect: mainNavHeader.getBoundingClientRect(),
        classes: mainNavHeader.className,
        height: window.getComputedStyle(mainNavHeader).height,
        display: window.getComputedStyle(mainNavHeader).display,
        visibility: window.getComputedStyle(mainNavHeader).visibility,
        opacity: window.getComputedStyle(mainNavHeader).opacity,
        background: window.getComputedStyle(mainNavHeader).backgroundColor,
        color: window.getComputedStyle(mainNavHeader).color,
      } : null,
      hero: hero ? {
        rect: hero.getBoundingClientRect(),
        classes: hero.className,
      } : null
    };
  });

  console.log(JSON.stringify(data, null, 2));

  await page.screenshot({ path: 'C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88/header_current_inspection.png' });
  await browser.close();
})();

