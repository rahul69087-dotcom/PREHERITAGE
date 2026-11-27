const { chromium } = require('playwright');

async function main() {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://localhost:3001');
  const el = await p.$('a[href="/collections"], a[href="http://localhost:3001/collections"]');
  if (el) {
    console.log('Element HTML:', await el.evaluate(e => e.outerHTML));
    console.log('Parent HTML:', await el.evaluate(e => e.parentElement.outerHTML));
  } else {
    console.log('Element not found directly');
  }
  await b.close();
}

main().catch(console.error);

