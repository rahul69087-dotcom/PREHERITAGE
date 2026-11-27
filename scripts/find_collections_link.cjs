const fs = require('fs');
const path = require('path');

function search(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      search(full);
    } else if (ent.name.endsWith('.tsx') || ent.name.endsWith('.ts')) {
      const txt = fs.readFileSync(full, 'utf8');
      const lines = txt.split('\n');
      lines.forEach((line, idx) => {
        if (line.includes('"/collections"') || line.includes("'/collections'") || line.includes('/collections"')) {
          console.log(`${full}:${idx + 1}: ${line.trim()}`);
        }
      });
    }
  }
}

search('D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo\\src');

