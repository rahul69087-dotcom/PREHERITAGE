const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';
const BASE_URL = 'http://localhost:3002';

async function verifyHeroRefinement() {
  const browser = await chromium.launch({ headless: true });
  const results = {
    timestamp: new Date().toISOString(),
    viewports: {}
  };

  const viewports = [
    { name: 'desktop_1440', width: 1440, height: 900, checkScrolled: true },
    { name: 'tablet_768', width: 768, height: 1024, checkScrolled: false },
    { name: 'mobile_390', width: 390, height: 844, checkScrolled: false },
    { name: 'mobile_375', width: 375, height: 667, checkScrolled: false },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    // Initial unscrolled inspection
    const metrics = await page.evaluate(() => {
      const header = document.querySelector('#site-header');
      const headerDiv = document.querySelector('#site-header > div:last-child');
      const announcement = document.querySelector('#site-header > div:first-child');
      const logo = document.querySelector('#site-header a[href="/"]');
      const hero = document.querySelector('section[aria-label*="Campaign"]');
      const heroImg = hero ? hero.querySelector('img') : null;
      const eyebrow = hero ? hero.querySelector('p.inline-flex') : null;
      const h1 = hero ? hero.querySelector('h1') : null;
      const cta = hero ? hero.querySelector('a[href="/shop"]') : null;

      const headerRect = header ? header.getBoundingClientRect() : null;
      const headerDivRect = headerDiv ? headerDiv.getBoundingClientRect() : null;
      const announcementRect = announcement ? announcement.getBoundingClientRect() : null;
      const logoRect = logo ? logo.getBoundingClientRect() : null;
      const heroRect = hero ? hero.getBoundingClientRect() : null;
      const heroImgRect = heroImg ? heroImg.getBoundingClientRect() : null;
      const eyebrowRect = eyebrow ? eyebrow.getBoundingClientRect() : null;
      const h1Rect = h1 ? h1.getBoundingClientRect() : null;
      const ctaRect = cta ? cta.getBoundingClientRect() : null;

      const headerComputed = headerDiv ? window.getComputedStyle(headerDiv) : null;
      const imgComputed = heroImg ? window.getComputedStyle(heroImg) : null;

      return {
        header: {
          rect: headerRect,
          innerDivRect: headerDivRect,
          background: headerComputed ? headerComputed.backgroundImage || headerComputed.backgroundColor : null,
          backdropFilter: headerComputed ? headerComputed.backdropFilter : null,
          borderBottom: headerComputed ? headerComputed.borderBottom : null,
        },
        announcement: {
          rect: announcementRect,
          visible: announcementRect ? announcementRect.height > 0 : false,
        },
        logo: {
          rect: logoRect,
          visible: logoRect ? logoRect.height > 0 : false,
        },
        hero: {
          rect: heroRect,
          imgRect: heroImgRect,
          objectFit: imgComputed ? imgComputed.objectFit : null,
          objectPosition: imgComputed ? imgComputed.objectPosition : null,
        },
        eyebrow: {
          rect: eyebrowRect,
          text: eyebrow ? eyebrow.innerText : null,
        },
        h1: {
          rect: h1Rect,
          text: h1 ? h1.innerText : null,
        },
        cta: {
          rect: ctaRect,
          text: cta ? cta.innerText : null,
        }
      };
    });

    results.viewports[vp.name] = metrics;

    const shotPath = path.join(ARTIFACT_DIR, `hero_refined_${vp.name}.png`);
    await page.screenshot({ path: shotPath });
    console.log(`Saved screenshot: ${shotPath}`);

    // If desktop, test scrolled state as well
    if (vp.checkScrolled) {
      await page.evaluate(() => window.scrollTo(0, 500));
      await page.waitForTimeout(400);

      const scrolledMetrics = await page.evaluate(() => {
        const headerDiv = document.querySelector('#site-header > div:last-child');
        const comp = headerDiv ? window.getComputedStyle(headerDiv) : null;
        return {
          background: comp ? comp.backgroundColor : null,
          boxShadow: comp ? comp.boxShadow : null,
        };
      });
      results.viewports[`${vp.name}_scrolled`] = scrolledMetrics;

      const scrolledShotPath = path.join(ARTIFACT_DIR, `hero_refined_scrolled_${vp.name}.png`);
      await page.screenshot({ path: scrolledShotPath });
      console.log(`Saved scrolled screenshot: ${scrolledShotPath}`);
    }

    await page.close();
  }

  await browser.close();

  const jsonPath = path.join(ARTIFACT_DIR, 'hero_refined_verification_data.json');
  fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2));
  console.log(`Verification data written to: ${jsonPath}`);
}

verifyHeroRefinement().catch(console.error);

