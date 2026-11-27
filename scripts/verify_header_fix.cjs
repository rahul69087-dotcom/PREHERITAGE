const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';
const BASE_URL = 'http://localhost:3002';

async function verifyHeaderFix() {
  console.log('=== Verifying PREHERITAGE Homepage Header Fix ===');
  const browser = await chromium.launch({ headless: true });

  const viewports = [
    { name: 'desktop_1440', width: 1440, height: 900 },
    { name: 'tablet_768', width: 768, height: 1024 },
    { name: 'mobile_390', width: 390, height: 844 },
    { name: 'mobile_375', width: 375, height: 667 },
  ];

  const results = {};

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);

    const diagnostics = await page.evaluate(() => {
      const header = document.querySelector('header#site-header');
      const announcement = header ? header.children[0] : null;
      const mainHeader = header ? header.children[1] : null;
      const hero = document.querySelector('section');

      const logo = header ? header.querySelector('a[href="/"]') : null;
      const menuBtn = header ? header.querySelector('button[aria-label="Open navigation menu"]') : null;
      const searchBtn = header ? header.querySelector('button[aria-label="Search store"]') : null;
      const wishlistLink = header ? header.querySelector('a[href="/account/wishlist"]') : null;
      const accountLink = header ? header.querySelector('a[href="/account"]') : null;
      const cartBtn = header ? header.querySelector('button[aria-label="Shopping bag"]') : null;
      const navLinks = header ? Array.from(header.querySelectorAll('nav a')).map(a => a.textContent.trim()) : [];

      const getRect = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height };
      };

      const getStyles = (el) => {
        if (!el) return null;
        const s = window.getComputedStyle(el);
        return {
          display: s.display,
          visibility: s.visibility,
          opacity: s.opacity,
          position: s.position,
          zIndex: s.zIndex,
          color: s.color,
          backgroundColor: s.backgroundColor,
          backgroundImage: s.backgroundImage,
        };
      };

      return {
        header: { rect: getRect(header), style: getStyles(header) },
        announcementBar: { rect: getRect(announcement), style: getStyles(announcement), text: announcement ? announcement.innerText.trim() : null },
        mainHeader: { rect: getRect(mainHeader), style: getStyles(mainHeader) },
        hero: { rect: getRect(hero) },
        elements: {
          hasLogo: !!logo,
          logoRect: getRect(logo),
          logoStyle: getStyles(logo),
          hasMenuBtn: !!menuBtn,
          menuBtnRect: getRect(menuBtn),
          hasSearchBtn: !!searchBtn,
          searchBtnRect: getRect(searchBtn),
          hasWishlistLink: !!wishlistLink,
          wishlistRect: getRect(wishlistLink),
          hasAccountLink: !!accountLink,
          accountRect: getRect(accountLink),
          hasCartBtn: !!cartBtn,
          cartBtnRect: getRect(cartBtn),
          navLinksCount: navLinks.length,
          navLinks,
        },
        gapBetweenAnnounceAndMain: (announcement && mainHeader) ? (mainHeader.getBoundingClientRect().top - announcement.getBoundingClientRect().bottom) : null,
      };
    });

    results[vp.name] = diagnostics;

    console.log(`\n--- Viewport: ${vp.name} (${vp.width}x${vp.height}) ---`);
    console.log('Announcement rect:', diagnostics.announcementBar.rect);
    console.log('Main header rect:', diagnostics.mainHeader.rect);
    console.log('Gap between announcement and main header:', diagnostics.gapBetweenAnnounceAndMain, 'px');
    console.log('Main header background:', diagnostics.mainHeader.style.backgroundImage || diagnostics.mainHeader.style.backgroundColor);
    console.log('Logo present & rect:', diagnostics.elements.hasLogo, diagnostics.elements.logoRect);
    console.log('Action buttons present:', {
      menu: diagnostics.elements.hasMenuBtn,
      search: diagnostics.elements.hasSearchBtn,
      wishlist: diagnostics.elements.hasWishlistLink,
      account: diagnostics.elements.hasAccountLink,
      cart: diagnostics.elements.hasCartBtn,
    });
    console.log('Nav links count:', diagnostics.elements.navLinksCount);

    const screenshotPath = path.join(ARTIFACT_DIR, `header_fixed_${vp.name}.png`);
    await page.screenshot({ path: screenshotPath });
    console.log(`Saved screenshot: ${screenshotPath}`);

    // If desktop, test scroll transition
    if (vp.name === 'desktop_1440') {
      await page.evaluate(() => window.scrollTo(0, 800));
      await page.waitForTimeout(600);

      const scrolledData = await page.evaluate(() => {
        const header = document.querySelector('header#site-header');
        const mainHeader = header ? header.children[1] : null;
        return {
          headerRect: header ? header.getBoundingClientRect() : null,
          mainHeaderBg: mainHeader ? window.getComputedStyle(mainHeader).backgroundColor : null,
          mainHeaderClasses: mainHeader ? mainHeader.className : null,
        };
      });

      console.log('Scrolled state (scrollY=800):', scrolledData);
      const scrolledScreenshotPath = path.join(ARTIFACT_DIR, `header_fixed_scrolled_${vp.name}.png`);
      await page.screenshot({ path: scrolledScreenshotPath });
      console.log(`Saved scrolled screenshot: ${scrolledScreenshotPath}`);
    }

    await page.close();
  }

  await browser.close();

  fs.writeFileSync(
    path.join(ARTIFACT_DIR, 'header_fixed_diagnostics.json'),
    JSON.stringify(results, null, 2)
  );

  console.log('\n=== Header Fix Verification Complete ===');
}

verifyHeaderFix().catch(console.error);

