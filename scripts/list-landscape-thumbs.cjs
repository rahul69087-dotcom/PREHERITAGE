const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88/scratch/landscape-thumbs';
const files = fs.readdirSync(dir);

console.log(`Found ${files.length} landscape thumbnails:`);
for (const f of files) {
  const p = path.join(dir, f);
  const stat = fs.statSync(p);
  console.log(`- ${f} (${(stat.size / 1024).toFixed(1)} KB)`);
}

