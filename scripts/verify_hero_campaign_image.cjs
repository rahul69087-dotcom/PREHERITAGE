const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';
const BASE_URL = 'http://localhost:3002';

async function verifyHeroCampaign() {
  console.log('=== Verifying Hero Campaign Image Replacement ===');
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

    // Evaluate hero elements
    const heroDetails = await page.evaluate(() => {
      const heroSection = document.querySelector('section');
      const img = heroSection ? heroSection.querySelector('img') : null;
      const h1 = heroSection ? heroSection.querySelector('h1') : null;
      const p = heroSection ? heroSection.querySelector('p') : null;
      const links = heroSection ? Array.from(heroSection.querySelectorAll('a')).map(a => ({ text: a.textContent.trim(), href: a.getAttribute('href') })) : [];
      const header = document.querySelector('header');
      const headerInnerDiv = header ? header.querySelector('div.w-full') : null;
      const headerBg = header ? window.getComputedStyle(header).backgroundColor : null;
      const innerHeaderBg = headerInnerDiv ? window.getComputedStyle(headerInnerDiv).backgroundColor : null;

      let imgInfo = null;
      if (img) {
        const computedImg = window.getComputedStyle(img);
        imgInfo = {
          src: img.src,
          currentSrc: img.currentSrc,
          alt: img.alt,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          objectFit: computedImg.objectFit,
          objectPosition: computedImg.objectPosition,
          complete: img.complete,
          renderedWidth: img.getBoundingClientRect().width,
          renderedHeight: img.getBoundingClientRect().height,
        };
      }

      return {
        hasHeroSection: !!heroSection,
        imgInfo,
        headlineText: h1 ? h1.textContent.trim() : null,
        subText: p ? p.textContent.trim() : null,
        links,
        headerBg,
        innerHeaderBg,
      };
    });

    results[vp.name] = heroDetails;
    console.log(`\n--- Viewport: ${vp.name} (${vp.width}x${vp.height}) ---`);
    console.log('Image details:', heroDetails.imgInfo);
    console.log('Headline:', heroDetails.headlineText);
    console.log('Links:', heroDetails.links);
    console.log('Header background:', heroDetails.headerBg);

    // Take screenshot of hero section at fold
    const screenshotPath = path.join(ARTIFACT_DIR, `hero_campaign_${vp.name}.png`);
    await page.screenshot({ path: screenshotPath });
    console.log(`Saved screenshot: ${screenshotPath}`);

    // If desktop, test scroll transition
    if (vp.name === 'desktop_1440') {
      await page.evaluate(() => window.scrollTo(0, 800));
      await page.waitForTimeout(600);

      const scrolledHeaderDetails = await page.evaluate(() => {
        const header = document.querySelector('header');
        const innerDiv = header ? header.querySelector('div.w-full') : null;
        return {
          innerDivBg: innerDiv ? window.getComputedStyle(innerDiv).backgroundColor : null,
          innerDivClasses: innerDiv ? innerDiv.className : null,
        };
      });
      console.log('Scrolled inner header details:', scrolledHeaderDetails);

      const scrolledScreenshotPath = path.join(ARTIFACT_DIR, `hero_campaign_scrolled_${vp.name}.png`);
      await page.screenshot({ path: scrolledScreenshotPath });
      console.log(`Saved scrolled screenshot: ${scrolledScreenshotPath}`);
    }

    await page.close();
  }

  await browser.close();

  // Save diagnostic report json
  fs.writeFileSync(path.join(ARTIFACT_DIR, 'hero_campaign_verification_data.json'), JSON.stringify(results, null, 2));
  console.log('\n=== Hero Campaign Image Verification Completed ===');
}

verifyHeroCampaign().catch(console.error);
