const fs = require('fs');
const path = require('path');

const src = 'D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo';
const dst = 'D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-Backup-Before-Old-Design-Restoration';

console.log(`Backing up from: ${src}`);
console.log(`Destination: ${dst}`);

const excludeDirs = new Set(['node_modules', '.next', '.git']);

function copyRecursive(source, target) {
  if (!fs.existsSync(target)) {
    fs.mkdirSync(target, { recursive: true });
  }

  const entries = fs.readdirSync(source, { withFileTypes: true });
  for (const entry of entries) {
    if (excludeDirs.has(entry.name)) continue;

    const srcPath = path.join(source, entry.name);
    const dstPath = path.join(target, entry.name);

    if (entry.isDirectory()) {
      copyRecursive(srcPath, dstPath);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

copyRecursive(src, dst);
console.log('--- Backup completed successfully! ---');

