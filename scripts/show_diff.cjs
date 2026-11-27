const fs = require('fs');
const path = require('path');

const file = process.argv[2];
const f1 = path.join('d:\\Preheritage\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo', file);
const f2 = path.join('d:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo', file);

if (!fs.existsSync(f1) || !fs.existsSync(f2)) {
  console.log('One of the files does not exist:', f1, f2);
  process.exit(1);
}

const c1 = fs.readFileSync(f1, 'utf8').split('\n');
const c2 = fs.readFileSync(f2, 'utf8').split('\n');

console.log(`Comparing: ${file}`);
console.log(`Backup lines: ${c1.length}, Current lines: ${c2.length}`);

// Find lines that differ
let diffCount = 0;
const maxShow = 20;
for (let i = 0; i < Math.max(c1.length, c2.length); i++) {
  if (c1[i] !== c2[i]) {
    diffCount++;
    if (diffCount <= maxShow) {
      console.log(`Line ${i + 1}:`);
      console.log(`  < Backup : ${c1[i] || '[EOF]'}`);
      console.log(`  > Current: ${c2[i] || '[EOF]'}`);
    }
  }
}
console.log(`Total differing lines: ${diffCount}`);

