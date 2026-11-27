async function main() {
  const res = await fetch('http://localhost:3001');
  const html = await res.text();
  console.log('--- INSPECTION OF RENDERED HTML AT http://localhost:3001 ---');
  console.log('HTTP Status:', res.status);
  console.log('Includes "viewBox=\\"0 0 100 100\\"":', html.includes('viewBox="0 0 100 100"'));
  console.log('Includes "circle cx=": ', html.includes('circle cx=') || html.includes('<circle'));
  console.log('Includes "watermark": ', html.toLowerCase().includes('watermark'));
  console.log('Includes "180 Days": ', html.includes('180 Days'));
  console.log('Includes "98.5%": ', html.includes('98.5%'));
  console.log('Includes "Real Zari": ', html.includes('Real Zari'));
  console.log('Includes "Silver-Gilded Warp": ', html.includes('Silver-Gilded Warp'));
  console.log('Includes "5th": ', html.includes('5th'));
  console.log('Includes "Generation Guild": ', html.includes('Generation Guild'));
  console.log('Includes "Zero Synthetic Blends": ', html.includes('Zero Synthetic Blends'));
  console.log('Includes "Acquisition Value": ', html.includes('Acquisition Value'));
  console.log('Includes "In Stock · 2 Vault Pieces Available": ', html.includes('In Stock · 2 Vault Pieces Available'));
}
main().catch(console.error);

