const fs = require('fs');
const path = require('path');

const currentDir = 'd:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo';
const backupDir = 'd:\\Preheritage\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo';

const ignored = new Set(['node_modules', '.next', '.git']);

function getAllFiles(dir, base = '') {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (ignored.has(entry.name)) continue;
    const relPath = path.join(base, entry.name);
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(getAllFiles(fullPath, relPath));
    } else {
      results.push(relPath.replace(/\\/g, '/'));
    }
  }
  return results;
}

const currentFiles = new Set(getAllFiles(currentDir));
const backupFiles = new Set(getAllFiles(backupDir));

const onlyInCurrent = [...currentFiles].filter(f => !backupFiles.has(f));
const onlyInBackup = [...backupFiles].filter(f => !currentFiles.has(f));
const inBoth = [...currentFiles].filter(f => backupFiles.has(f));

const modified = [];
for (const file of inBoth) {
  const currentContent = fs.readFileSync(path.join(currentDir, file));
  const backupContent = fs.readFileSync(path.join(backupDir, file));
  if (!currentContent.equals(backupContent)) {
    modified.push(file);
  }
}

console.log('=== COMPARISON BETWEEN CURRENT WORKSPACE & LAST KNOWN-GOOD BACKUP ===');
console.log(`\nFiles only in Current (Added during 3D redesign): ${onlyInCurrent.length}`);
onlyInCurrent.forEach(f => console.log('  + ' + f));

console.log(`\nFiles only in Backup: ${onlyInBackup.length}`);
onlyInBackup.forEach(f => console.log('  - ' + f));

console.log(`\nFiles modified between Backup and Current: ${modified.length}`);
modified.forEach(f => console.log('  M ' + f));

