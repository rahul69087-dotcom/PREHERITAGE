const fs = require('fs');
const path = require('path');

function searchFiles(dir, term) {
  try {
    const list = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of list) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (!ent.name.startsWith('.') && ent.name !== 'node_modules' && ent.name !== '.next') {
          searchFiles(full, term);
        }
      } else if (ent.isFile() && (ent.name.endsWith('.tsx') || ent.name.endsWith('.ts') || ent.name.endsWith('.cjs'))) {
        try {
          const content = fs.readFileSync(full, 'utf8');
          if (content.includes(term)) {
            console.log(`FOUND in ${full}`);
          }
        } catch(e) {}
      }
    }
  } catch(e) {}
}

console.log('Searching for "PATRON FAVORITES & CURATED DROPS"...');
searchFiles('d:\\PREHERITAGE-fixed-audit', 'PATRON FAVORITES & CURATED DROPS');
searchFiles('d:\\Preheritage', 'PATRON FAVORITES & CURATED DROPS');
searchFiles('C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88', 'PATRON FAVORITES & CURATED DROPS');
console.log('Done searching.');

