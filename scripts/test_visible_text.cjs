const { chromium } = require('playwright');

async function testVisibleText() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3001', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const checks = [
    '180 Days',
    '98.5%',
    'Silver-Gilded Warp',
    'Real Zari',
    '5th Generation Guild',
    'Zero Synthetic Blends',
  ];

  console.log('=== VISIBLE TEXT AUDIT ON HOMEPAGE ===');
  for (const text of checks) {
    const isVis = await page.locator(`text="${text}"`).isVisible().catch(() => false);
    console.log(`Visible "${text}": ${isVis}`);
  }

  // Check Single Loom Spotlight for any circular SVG
  const circles = await page.locator('section:has-text("Single-Loom Spotlight") svg circle').count();
  console.log(`Single-Loom Spotlight SVG circles count: ${circles}`);

  // Check Single Loom Spotlight acquisition value and stock
  const acqVis = await page.locator('text=Acquisition Value').isVisible().catch(() => false);
  const stockVis = await page.locator('text=In Stock · 2 Vault Pieces Available').isVisible().catch(() => false);
  console.log(`Visible "Acquisition Value": ${acqVis}`);
  console.log(`Visible "In Stock · 2 Vault Pieces Available": ${stockVis}`);

  await browser.close();
}

testVisibleText().catch(console.error);

