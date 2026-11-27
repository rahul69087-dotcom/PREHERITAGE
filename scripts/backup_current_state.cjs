const fs = require('fs');
const path = require('path');

const srcDir = 'd:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo';
const destDir = 'd:\\PREHERITAGE-fixed-audit\\PREHERITAGE-3D-Redesign-Backup-Before-Recovery';

const ignored = new Set(['node_modules', '.next', '.git']);

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    if (ignored.has(entry.name)) continue;

    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

console.log('Backing up current workspace to:', destDir);
copyDir(srcDir, destDir);
console.log('Backup completed successfully!');

