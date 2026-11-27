const { chromium } = require('playwright');

async function testInteractions() {
  console.log('--- Testing Live Cart Drawer & Search Modal ---');
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.goto('http://localhost:3001', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Test Search Modal
  const searchBtn = page.locator('button[aria-label="Search store"]').first();
  await searchBtn.click();
  await page.waitForTimeout(600);
  const searchModalVisible = await page.locator('text=Search The Haute Archives').isVisible();
  console.log(`Search Modal Opened: ${searchModalVisible ? 'PASS' : 'FAIL'}`);

  // Close Search Modal
  const closeSearchBtn = page.locator('button[aria-label="Close search"]');
  await closeSearchBtn.click();
  await page.waitForTimeout(600);

  // Test Cart Drawer
  const bagBtn = page.locator('button[aria-label="Shopping bag"]').first();
  await bagBtn.click();
  await page.waitForTimeout(600);
  const cartDrawerVisible = await page.locator('text=Your Heritage Bag').isVisible();
  console.log(`Cart Drawer Opened: ${cartDrawerVisible ? 'PASS' : 'FAIL'}`);

  // Close Cart Drawer
  const closeCartBtn = page.locator('button[aria-label="Close cart drawer"]');
  await closeCartBtn.click();
  await page.waitForTimeout(600);

  // Test Quick Add on Vault Item
  const reserveBtn = page.locator('text=Reserve to Shopping Bag').first();
  if (await reserveBtn.isVisible()) {
    await reserveBtn.click();
    await page.waitForTimeout(600);
    const successMsg = await page.locator('text=Heirloom reserved to your shopping bag').isVisible();
    console.log(`Reserve Heirloom to Bag: ${successMsg ? 'PASS' : 'FAIL'}`);
  }

  await browser.close();
  console.log('--- Interaction Tests Finished ---');
}

testInteractions().catch(console.error);
