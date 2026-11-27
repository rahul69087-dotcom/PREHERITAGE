const fs = require('fs');
const path = require('path');

const today = '2026-11-01';

function checkDir(dir, depth = 0, maxDepth = 4) {
  if (depth > maxDepth) return;
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        const lower = ent.name.toLowerCase();
        if (
          !lower.startsWith('.') &&
          lower !== 'node_modules' &&
          lower !== 'windows' &&
          lower !== 'program files' &&
          lower !== 'program files (x86)' &&
          lower !== 'appdata'
        ) {
          checkDir(full, depth + 1, maxDepth);
        }
      } else if (ent.isFile() && ent.name.toLowerCase().endsWith('.pdf')) {
        try {
          const stat = fs.statSync(full);
          const mtime = stat.mtime.toISOString();
          if (mtime.startsWith(today)) {
            console.log(`MATCH TODAY: ${full} (${mtime}, size: ${stat.size})`);
          }
        } catch (e) {}
      }
    }
  } catch (e) {}
}

console.log('Searching C:\\Users\\YASH...');
checkDir('C:\\Users\\YASH', 0, 5);

console.log('Searching D:\\...');
checkDir('D:\\', 0, 4);

console.log('Done searching for PDFs modified today.');

