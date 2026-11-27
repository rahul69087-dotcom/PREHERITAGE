const { chromium } = require('playwright');

async function main() {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://localhost:3001');
  const h1 = await p.innerText('h1');
  console.log('H1:', h1);
  const heroText = await p.$eval('section', el => el.innerText).catch(() => 'no section');
  console.log('Hero section text:', heroText);
  await b.close();
}

main().catch(console.error);

