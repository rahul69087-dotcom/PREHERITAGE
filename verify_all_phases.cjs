const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const ARTIFACT_DIR = "C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88";

async function runAudit() {
  console.log("=== STARTING PREHERITAGE COMPREHENSIVE AUDIT & VERIFICATION ===");
  const browser = await chromium.launch({ headless: true });

  const viewports = [
    { name: "desktop_1440", width: 1440, height: 900 },
    { name: "tablet_768", width: 768, height: 1024 },
    { name: "mobile_390", width: 390, height: 844 },
    { name: "mobile_375", width: 375, height: 812 },
  ];

  try {
    // 1. Viewport overflow checks on homepage
    for (const vp of viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
      });
      const page = await context.newPage();
      await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
      await page.waitForSelector("header", { timeout: 10000 });
      await page.waitForTimeout(1000);

      const overflow = await page.evaluate(() => {
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          hasOverflow: document.documentElement.scrollWidth > window.innerWidth,
        };
      });

      console.log(`[Homepage Overflow] ${vp.name} (${vp.width}x${vp.height}): scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth}, overflow=${overflow.hasOverflow}`);
      await context.close();
    }

    // 2. Desktop Detailed Audit (1440x900)
    console.log("\n--- Desktop Detailed Homepage & Timeless Elegance Audit ---");
    const desktopContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await desktopContext.newPage();

    await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("h2:has-text('Timeless Elegance')", { timeout: 10000 });
    await page.waitForTimeout(1000);

    // Verify Timeless Elegance Featured Layout
    const featuredCard = page.locator("div.luxury-card-lift").first();
    const isFeaturedVisible = await featuredCard.isVisible();
    console.log("Featured product card visible in Timeless Elegance:", isFeaturedVisible);

    const narrativeHeading = await page.locator("span:has-text('Curated Masterpiece')").first().isVisible();
    console.log("Curated Masterpiece narrative badge visible:", narrativeHeading);

    // Screenshot of Timeless Elegance section
    const timelessSection = page.locator("section:has-text('Timeless Elegance')").first();
    const timelessScreenshotPath = path.join(ARTIFACT_DIR, "audit_timeless_elegance_featured.png");
    await timelessSection.screenshot({ path: timelessScreenshotPath });
    console.log(`Captured: ${timelessScreenshotPath}`);

    // Verify Category count: 8 categories
    const categoryCards = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll("a[aria-label^='Explore ']"));
      return cards.map(c => ({
        href: c.getAttribute("href"),
        title: c.querySelector("h3")?.textContent?.trim() || "",
        label: c.getAttribute("aria-label"),
      }));
    });
    console.log(`Found ${categoryCards.length} category cards:`, categoryCards.map(c => c.title));

    // 3. Purchase flow & Cart Drawer verification
    console.log("\n--- Testing Product Detail, Cart Drawer, and Checkout Flow ---");
    await page.goto("http://localhost:3001/products/varanasi-katan-silk-saree-in-antique-gold", {
      waitUntil: "domcontentloaded",
      timeout: 15000,
    });
    await page.waitForSelector("h1", { timeout: 10000 });
    await page.waitForTimeout(1500);

    const addBtn = page.locator("button:has-text('Add to bag')").first();
    await addBtn.click();
    await page.waitForSelector("h2:has-text('Your Heritage Bag')", { timeout: 8000 });
    console.log("Cart Drawer opened on desktop");

    const drawerScreenshotPath = path.join(ARTIFACT_DIR, "audit_cart_drawer_desktop.png");
    await page.screenshot({ path: drawerScreenshotPath });
    console.log(`Captured: ${drawerScreenshotPath}`);

    // Wait a brief moment before navigating to cart
    await page.waitForTimeout(1500);

    // Go to cart page
    await page.goto("http://localhost:3001/cart", { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForSelector("h1:has-text('Your Heritage Shopping Bag')", { timeout: 10000 });
    const cartScreenshotPath = path.join(ARTIFACT_DIR, "audit_cart_page_desktop.png");
    await page.screenshot({ path: cartScreenshotPath });
    console.log(`Captured: ${cartScreenshotPath}`);

    // Go to checkout
    await page.goto("http://localhost:3001/checkout", { waitUntil: "domcontentloaded", timeout: 20000 });
    await page.waitForSelector("h1:has-text('Secure Heritage Checkout')", { timeout: 10000 });
    await page.waitForTimeout(1000);

    await page.fill("#checkout-email", "radhika.patron@example.test");
    await page.fill("#checkout-phone", "9876543210");
    await page.fill("#checkout-fullName", "Radhika Sharma");
    await page.fill("#checkout-pincode", "221001");
    await page.selectOption("#checkout-state", "Uttar Pradesh");
    await page.fill("#checkout-city", "Varanasi");
    await page.fill("#checkout-houseFlat", "Flat 4B, Kashi Heritage Apartments");
    await page.fill("#checkout-area", "Assi Ghat Road");

    const checkoutScreenshotPath = path.join(ARTIFACT_DIR, "audit_checkout_desktop.png");
    await page.screenshot({ path: checkoutScreenshotPath, fullPage: true });
    console.log(`Captured: ${checkoutScreenshotPath}`);

    // Submit COD order
    console.log("Placing COD order via form submit button...");
    const submitBtn = page.locator("button[type='submit']").first();
    await submitBtn.click();

    // Wait for redirect to /order-success
    console.log("Waiting for redirect to order-success...");
    await page.waitForURL(/order-success/, { timeout: 25000 });
    console.log("Page URL after submit:", page.url());

    if (page.url().includes("order-success")) {
      const orderSuccessScreenshotPath = path.join(ARTIFACT_DIR, "audit_order_success.png");
      await page.screenshot({ path: orderSuccessScreenshotPath });
      console.log(`Captured: ${orderSuccessScreenshotPath}`);
    }

    await desktopContext.close();

    // 4. Tablet Audit (768x1024)
    console.log("\n--- Tablet Viewport Audit (768x1024) ---");
    const tabletContext = await browser.newContext({ viewport: { width: 768, height: 1024 } });
    const tabletPage = await tabletContext.newPage();
    await tabletPage.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
    await tabletPage.waitForSelector("h2:has-text('Timeless Elegance')", { timeout: 10000 });
    await tabletPage.waitForTimeout(1000);

    const tabletScreenshotPath = path.join(ARTIFACT_DIR, "audit_homepage_tablet_768px.png");
    await tabletPage.screenshot({ path: tabletScreenshotPath });
    console.log(`Captured: ${tabletScreenshotPath}`);
    await tabletContext.close();

    // 5. Mobile Audit (390x844)
    console.log("\n--- Mobile Viewport Audit (390x844) ---");
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobileContext.newPage();
    await mobilePage.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
    await mobilePage.waitForSelector("header", { timeout: 10000 });
    await mobilePage.waitForTimeout(1000);

    // Capture Mobile Homepage
    const mobileHomeScreenshotPath = path.join(ARTIFACT_DIR, "audit_homepage_mobile_390px.png");
    await mobilePage.screenshot({ path: mobileHomeScreenshotPath });
    console.log(`Captured: ${mobileHomeScreenshotPath}`);

    // Test Mobile Menu
    const menuBtn = mobilePage.locator("button[aria-label='Open navigation menu']").first();
    await menuBtn.click();
    await mobilePage.waitForSelector("#preheritage-category-menu", { timeout: 5000 });

    const mobileMenuScreenshotPath = path.join(ARTIFACT_DIR, "audit_mobile_navigation_menu.png");
    await mobilePage.screenshot({ path: mobileMenuScreenshotPath });
    console.log(`Captured: ${mobileMenuScreenshotPath}`);

    // Close Menu
    await mobilePage.locator("button[aria-label='Close navigation menu']").first().click();
    await mobilePage.waitForTimeout(500);

    // Product page sticky Add to Bag bar on mobile
    await mobilePage.goto("http://localhost:3001/products/varanasi-katan-silk-saree-in-antique-gold", {
      waitUntil: "networkidle",
    });
    await mobilePage.waitForSelector("h1", { timeout: 10000 });
    await mobilePage.waitForTimeout(1000);

    const mobileProductScreenshotPath = path.join(ARTIFACT_DIR, "audit_product_sticky_mobile_390px.png");
    await mobilePage.screenshot({ path: mobileProductScreenshotPath });
    console.log(`Captured: ${mobileProductScreenshotPath}`);

    await mobileContext.close();

    // 6. Compact Mobile Audit (375x812)
    console.log("\n--- Compact Mobile Viewport Audit (375x812) ---");
    const compactContext = await browser.newContext({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
    });
    const compactPage = await compactContext.newPage();
    await compactPage.goto("http://localhost:3001/cart", { waitUntil: "domcontentloaded" });
    await compactPage.waitForSelector("h1", { timeout: 10000 });
    await compactPage.waitForTimeout(1000);

    const compactCartScreenshotPath = path.join(ARTIFACT_DIR, "audit_cart_compact_mobile_375px.png");
    await compactPage.screenshot({ path: compactCartScreenshotPath });
    console.log(`Captured: ${compactCartScreenshotPath}`);

    await compactContext.close();

    console.log("\n=== ALL AUDIT & VERIFICATION CHECKS COMPLETED ===");
  } catch (err) {
    console.error("Audit failed:", err);
  } finally {
    await browser.close();
  }
}

runAudit();

