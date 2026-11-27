async function find() {
  const res = await fetch('http://localhost:3001');
  const html = await res.text();
  
  console.log('=== MATCH FOR viewBox="0 0 100 100" ===');
  let idx = 0;
  while ((idx = html.indexOf('viewBox="0 0 100 100"', idx)) !== -1) {
    console.log(html.slice(Math.max(0, idx - 150), Math.min(html.length, idx + 250)));
    console.log('-----------------------------------');
    idx += 20;
  }

  console.log('\n=== MATCH FOR Real Zari ===');
  idx = 0;
  while ((idx = html.indexOf('Real Zari', idx)) !== -1) {
    console.log(html.slice(Math.max(0, idx - 150), Math.min(html.length, idx + 250)));
    console.log('-----------------------------------');
    idx += 10;
  }
}
find().catch(console.error);

