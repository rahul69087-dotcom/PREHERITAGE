const { chromium } = require('@playwright/test');

async function testPort3000() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const consoleMessages = [];
  page.on('console', msg => consoleMessages.push(`[${msg.type()}] ${msg.text()}`));
  page.on('pageerror', err => consoleMessages.push(`[pageerror] ${err.message}`));

  try {
    const res = await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 10000 });
    console.log('Status:', res ? res.status() : 'null');
    await page.waitForTimeout(1000);
    const bodyText = await page.evaluate(() => document.body ? document.body.innerText.slice(0, 500) : '');
    console.log('Body snippet:', bodyText);
    const nextError = await page.evaluate(() => {
      const errEl = document.querySelector('nextjs-portal, [data-nextjs-dialog]');
      return errEl ? errEl.innerText : null;
    });
    console.log('Next error overlay:', nextError);
  } catch (err) {
    console.error('Catch error:', err.message);
  }

  console.log('Console messages:', consoleMessages);
  await browser.close();
}

testPort3000().catch(console.error);

