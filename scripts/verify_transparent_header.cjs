const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';
const BASE_URL = 'http://localhost:3002';

async function verify() {
  console.log('--- Launching Browser for Header & Hero Verification on localhost:3002 ---');
  const browser = await chromium.launch({ headless: true });
  
  // 1. Desktop 1440px
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Check header position and styles at scrollY = 0
  const headerInfo = await page.evaluate(() => {
    const header = document.querySelector('header#site-header');
    const hero = document.querySelector('section[aria-label="PREHERITAGE Campaign Showcase"]');
    const culturalStory = document.querySelector('section:has(h2)');
    const mainHeaderDiv = header ? header.querySelector('div.w-full.transition-all') : null;
    const announcementBar = header ? header.querySelector('div:first-child') : null;
    const logoWordmark = header ? header.querySelector('span.font-serif.font-bold') : null;
    const navLinks = header ? Array.from(header.querySelectorAll('nav a')).map(a => a.textContent.trim()) : [];

    const headerRect = header ? header.getBoundingClientRect() : null;
    const heroRect = hero ? hero.getBoundingClientRect() : null;
    const storyRect = culturalStory ? culturalStory.getBoundingClientRect() : null;
    const mainDivStyle = mainHeaderDiv ? window.getComputedStyle(mainHeaderDiv) : null;
    const annStyle = announcementBar ? window.getComputedStyle(announcementBar) : null;
    const wordmarkStyle = logoWordmark ? window.getComputedStyle(logoWordmark) : null;

    return {
      headerRect,
      heroRect,
      storyRectTop: storyRect ? storyRect.top : null,
      gapBetweenHeroAndStory: (storyRect && heroRect) ? (storyRect.top - heroRect.bottom) : null,
      mainDivBg: mainDivStyle ? mainDivStyle.backgroundColor : null,
      annBg: annStyle ? annStyle.backgroundColor : null,
      wordmarkColor: wordmarkStyle ? wordmarkStyle.color : null,
      navLinksCount: navLinks.length,
      heroStartsAtTop: heroRect ? heroRect.top === 0 : false,
    };
  });

  console.log('Top of page diagnostics:', JSON.stringify(headerInfo, null, 2));

  // Screenshot 1: Top of page (Transparent header over natural hero)
  const topScreenshotPath = path.join(ARTIFACT_DIR, 'header_transparent_hero_desktop_1440.png');
  await page.screenshot({ path: topScreenshotPath });
  console.log(`Saved screenshot: ${topScreenshotPath}`);

  // Screenshot 2: Scroll to section connection below hero (scrollY = 700)
  await page.evaluate(() => window.scrollTo(0, 700));
  await page.waitForTimeout(600);

  const connectionScreenshotPath = path.join(ARTIFACT_DIR, 'hero_to_cultural_story_connection_1440.png');
  await page.screenshot({ path: connectionScreenshotPath });
  console.log(`Saved connection screenshot: ${connectionScreenshotPath}`);

  // Screenshot 3: Scroll further down past hero (scrollY = 1000)
  await page.evaluate(() => window.scrollTo(0, 1000));
  await page.waitForTimeout(600);

  const scrolledScreenshotPath = path.join(ARTIFACT_DIR, 'header_scrolled_solid_desktop_1440.png');
  await page.screenshot({ path: scrolledScreenshotPath });
  console.log(`Saved scrolled screenshot: ${scrolledScreenshotPath}`);

  // 4. Mobile 390px
  const mobilePage390 = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobilePage390.goto(BASE_URL, { waitUntil: 'networkidle' });
  await mobilePage390.waitForTimeout(800);

  const mobileScreenshot390 = path.join(ARTIFACT_DIR, 'header_transparent_hero_mobile_390.png');
  await mobilePage390.screenshot({ path: mobileScreenshot390 });
  console.log(`Saved mobile 390 screenshot: ${mobileScreenshot390}`);

  // 5. Mobile 375px
  const mobilePage375 = await browser.newPage({ viewport: { width: 375, height: 667 } });
  await mobilePage375.goto(BASE_URL, { waitUntil: 'networkidle' });
  await mobilePage375.waitForTimeout(800);

  const mobileScreenshot375 = path.join(ARTIFACT_DIR, 'header_transparent_hero_mobile_375.png');
  await mobilePage375.screenshot({ path: mobileScreenshot375 });
  console.log(`Saved mobile 375 screenshot: ${mobileScreenshot375}`);

  await browser.close();
  console.log('--- All Checks and Screenshots Complete ---');
}

verify().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
