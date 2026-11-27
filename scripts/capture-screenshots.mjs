import { chromium } from "@playwright/test";
import path from "node:path";
import fs from "node:fs";

const artifactDir = "C:\\Users\\YASH\\.gemini\\antigravity\\brain\\9f120016-3ae3-4208-9b9b-ef17cf5243be";
if (!fs.existsSync(artifactDir)) {
  fs.mkdirSync(artifactDir, { recursive: true });
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let totalHeight = 0;
      const distance = 400;
      const timer = setInterval(() => {
        const scrollHeight = document.body.scrollHeight;
        window.scrollBy(0, distance);
        totalHeight += distance;

        if (totalHeight >= scrollHeight) {
          clearInterval(timer);
          window.scrollTo(0, 0); // scroll back to top
          resolve();
        }
      }, 150);
    });
  });
  // Wait a moment for images to decode and render
  await page.waitForTimeout(1500);
}

async function capture() {
  const browser = await chromium.launch({ headless: true });

  // 1. Desktop 1440x900
  console.log("Capturing desktop screenshot...");
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const desktopPage = await desktopContext.newPage();
  await desktopPage.goto("http://localhost:3000", { waitUntil: "networkidle", timeout: 60000 });
  await autoScroll(desktopPage);

  const desktopHeroPath = path.join(artifactDir, "desktop-localhost-3000-hero.png");
  await desktopPage.screenshot({ path: desktopHeroPath, fullPage: false });

  const desktopFullPagePath = path.join(artifactDir, "desktop-localhost-3000-fullpage.png");
  await desktopPage.screenshot({ path: desktopFullPagePath, fullPage: true });
  console.log(`Saved desktop full-page screenshot to: ${desktopFullPagePath}`);

  // Also capture specific sections: Categories, Regions, Footer
  const categorySection = desktopPage.locator("#shop-by-category, [aria-label*='Categories'], section:has-text('Curated Categories')").first();
  if (await categorySection.count()) {
    const catPath = path.join(artifactDir, "desktop-categories.png");
    await categorySection.screenshot({ path: catPath });
    console.log(`Saved categories screenshot to: ${catPath}`);
  }

  const regionSection = desktopPage.locator("section:has-text('Cultural Weaving Sanctuaries'), section:has-text('Historic Weaving')").first();
  if (await regionSection.count()) {
    const regionPath = path.join(artifactDir, "desktop-regions.png");
    await regionSection.screenshot({ path: regionPath });
    console.log(`Saved regions screenshot to: ${regionPath}`);
  }

  await desktopContext.close();

  // 2. Mobile 375x812
  console.log("Capturing mobile screenshot...");
  const mobileContext = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto("http://localhost:3000", { waitUntil: "networkidle", timeout: 60000 });
  await autoScroll(mobilePage);

  const mobileHeroPath = path.join(artifactDir, "mobile-localhost-3000-hero.png");
  await mobilePage.screenshot({ path: mobileHeroPath, fullPage: false });

  const mobileFullPagePath = path.join(artifactDir, "mobile-localhost-3000-fullpage.png");
  await mobilePage.screenshot({ path: mobileFullPagePath, fullPage: true });
  console.log(`Saved mobile full-page screenshot to: ${mobileFullPagePath}`);

  await mobileContext.close();
  await browser.close();
  console.log("All screenshots captured successfully!");
}

capture().catch((err) => {
  console.error("Screenshot capture failed:", err);
  process.exit(1);
});
