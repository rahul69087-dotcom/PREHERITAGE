const fs = require('fs');
const path = require('path');

const dir = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.png'));

console.log('PNG screenshots in artifact dir:');
files.forEach(f => {
  const stat = fs.statSync(path.join(dir, f));
  console.log(`- ${f} (${(stat.size / 1024).toFixed(1)} KB, mtime: ${stat.mtime.toISOString()})`);
});

