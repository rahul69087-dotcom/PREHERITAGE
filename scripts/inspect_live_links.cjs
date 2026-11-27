const { chromium } = require('playwright');

async function main() {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('http://localhost:3001');
  const links = await p.$$eval('a', els => els.map(a => a.href));
  const collLinks = links.filter(l => l.includes('collection'));
  console.log('Collection links found:', collLinks);
  await b.close();
}

main().catch(console.error);

