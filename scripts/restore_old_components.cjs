const fs = require('fs');
const path = require('path');

const srcDir = 'D:\\Preheritage\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo';
const dstDir = 'D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo';

const filesToRestore = [
  'src/components/layout/AnnouncementBar.tsx',
  'src/components/home/CulturalStory.tsx',
  'src/components/home/ShopByCategory.tsx',
  'src/components/home/ShopByRegion.tsx',
  'src/components/home/Testimonials.tsx',
  'src/components/home/SocialFeed.tsx',
  'src/components/layout/Footer.tsx',
];

console.log('--- Restoring Old Components from Snapshot ---');
for (const rel of filesToRestore) {
  const src = path.join(srcDir, rel);
  const dst = path.join(dstDir, rel);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dst);
    console.log(`Restored: ${rel}`);
  } else {
    console.error(`Source missing: ${src}`);
  }
}
console.log('--- Done copying snapshot files ---');

