const fs = require('fs');
const path = require('path');

function searchAll(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (!ent.name.startsWith('.') && ent.name !== 'node_modules' && ent.name !== '.next') {
        searchAll(full);
      }
    } else if (ent.name.endsWith('.tsx') || ent.name.endsWith('.ts') || ent.name.endsWith('.json')) {
      const txt = fs.readFileSync(full, 'utf8');
      if (txt.includes('"/collections"') || txt.includes("'/collections'")) {
        console.log(`FOUND in ${full}`);
      }
    }
  }
}

searchAll('D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo');

