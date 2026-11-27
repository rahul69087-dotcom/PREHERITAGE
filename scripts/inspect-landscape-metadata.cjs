const fs = require('fs');

try {
  const landscapes = JSON.parse(fs.readFileSync('C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88/scratch/pexels-landscape.json', 'utf8'));
  console.log(`Pexels landscape photos (${landscapes.length}):`);
  for (const p of landscapes) {
    console.log(`ID: ${p.id} | ${p.width}x${p.height} | Ratio: ${(p.width/p.height).toFixed(2)} | Alt: "${p.alt}" | Photographer: ${p.photographer}`);
  }
} catch (e) {
  console.error("Error reading landscape json:", e.message);
}

