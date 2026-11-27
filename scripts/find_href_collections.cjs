const fs = require('fs');
const path = require('path');

function searchHref(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (!ent.name.startsWith('.') && ent.name !== 'node_modules' && ent.name !== '.next') {
        searchHref(full);
      }
    } else if (ent.name.endsWith('.tsx') || ent.name.endsWith('.ts')) {
      const txt = fs.readFileSync(full, 'utf8');
      const matches = txt.match(/href=["'][^"']*collections[^"']*["']/g);
      if (matches) {
        console.log(`In ${full}:`, matches);
      }
    }
  }
}

searchHref('D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo\\src');

