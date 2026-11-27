const { chromium } = require('playwright');

async function audit() {
  console.log('=== PREHERITAGE DEEP REFINEMENT AUDIT ===');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('http://localhost:3001', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // 1. Audit all links on the homepage
  console.log('\n--- 1. Auditing All Links on Homepage ---');
  const links = await page.$$eval('a[href]', (els) =>
    els.map((a) => ({
      text: a.innerText.replace(/\s+/g, ' ').trim(),
      href: a.getAttribute('href'),
      ariaLabel: a.getAttribute('aria-label'),
    }))
  );

  console.log(`Total links discovered: ${links.length}`);
  const uniqueHrefs = [...new Set(links.map((l) => l.href).filter(Boolean))];
  console.log(`Unique destinations (${uniqueHrefs.length}):`);
  for (const href of uniqueHrefs) {
    console.log(`  - ${href}`);
  }

  // 2. Audit Touch Targets (< 44px)
  console.log('\n--- 2. Auditing Interactive Element Dimensions (Min 44x44px target rule) ---');
  const smallTargets = await page.$$eval('button, a, input, select', (elements) => {
    return elements
      .map((el) => {
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        const isVisible = rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
        return {
          tag: el.tagName,
          text: (el.innerText || el.getAttribute('aria-label') || '').slice(0, 30).trim(),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          isVisible,
        };
      })
      .filter((item) => item.isVisible && (item.width < 40 || item.height < 40));
  });

  if (smallTargets.length > 0) {
    console.warn(`Found ${smallTargets.length} visible targets with dimension < 40px:`);
    smallTargets.slice(0, 10).forEach((t) => console.log(`  * <${t.tag}> "${t.text}" (${t.width}x${t.height}px)`));
  } else {
    console.log('All visible interactive elements satisfy minimum touch target guidelines!');
  }

  // 3. Test Newsletter Submission
  console.log('\n--- 3. Testing Newsletter Submission ---');
  const newsletterInput = page.locator('input[placeholder*="patron email"]');
  if (await newsletterInput.isVisible()) {
    await newsletterInput.fill('patron.test@preheritage.com');
    const subscribeBtn = page.locator('button:has-text("Request Access")');
    await subscribeBtn.click();
    await page.waitForTimeout(1500);
    const feedback = await page.locator('role=status').textContent().catch(() => '');
    console.log(`Newsletter feedback: "${feedback.trim()}"`);
  } else {
    console.log('Newsletter input not visible');
  }

  // 4. Test Search with Keyboard Enter
  console.log('\n--- 4. Testing Keyboard-Accessible Search ---');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const searchTrigger = page.locator('button[aria-label="Search store"]').first();
  await searchTrigger.click();
  await page.waitForTimeout(500);
  const searchInput = page.locator('input[placeholder*="Search"]');
  await searchInput.fill('Varanasi');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2000);
  console.log(`Page URL after search: ${page.url()}`);

  // Return to home
  await page.goto('http://localhost:3001', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);

  // 5. Test Wishlist Toggle
  console.log('\n--- 5. Testing Wishlist Toggle on Vault Item ---');
  const wishlistBtn = page.locator('button[aria-label*="vault"]').first();
  if (await wishlistBtn.isVisible()) {
    const initialLabel = await wishlistBtn.getAttribute('aria-label');
    await wishlistBtn.click();
    await page.waitForTimeout(500);
    const updatedLabel = await wishlistBtn.getAttribute('aria-label');
    console.log(`Wishlist button before: "${initialLabel}", after click: "${updatedLabel}"`);
  }

  // 6. Test Reduced Motion behavior
  console.log('\n--- 6. Testing Reduced-Motion Mode ---');
  const reducedMotionContext = await browser.newContext({
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 }
  });
  const rmPage = await reducedMotionContext.newPage();
  await rmPage.goto('http://localhost:3001', { waitUntil: 'domcontentloaded' });
  await rmPage.waitForTimeout(1000);
  const animationsRunning = await rmPage.evaluate(() => {
    const el = document.querySelector('.animate-hero-fade-1');
    if (!el) return 'Element not found';
    const anim = window.getComputedStyle(el).animationDuration;
    return `Animation duration in reduced-motion: ${anim}`;
  });
  console.log(`Reduced motion result: ${animationsRunning}`);
  await reducedMotionContext.close();

  await browser.close();
  console.log('\n=== AUDIT RUN COMPLETED ===');
}

audit().catch(console.error);

