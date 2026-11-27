const fs = require('fs');
const path = require('path');

const srcRoot = 'D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo';
const destRoot = 'C:\\Users\\YASH\\Downloads\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo';

const filesToSync = [
  'tailwind.config.ts',
  'src/app/globals.css',
  'src/components/layout/AnnouncementBar.tsx',
  'src/components/layout/Header.tsx',
  'src/components/layout/Logo.tsx',
  'src/components/layout/Footer.tsx',
  'src/components/home/HeroBanner.tsx',
  'src/components/ui/ScrollReveal.tsx',
  'src/components/home/CulturalStory.tsx',
  'src/components/home/ShopByCategory.tsx',
  'src/components/home/BestSellers.tsx',
  'src/components/home/ShopByRegion.tsx',
  'src/components/home/Testimonials.tsx',
  'src/components/home/SocialFeed.tsx',
  'src/components/shop/ProductCard.tsx',
  'src/app/page.tsx',
  'src/app/collections/page.tsx',
  'src/app/shop/ShopClient.tsx',
  'src/app/collections/mens-ethnic-wear/page.tsx',
  'src/app/products/[slug]/ProductDetailClient.tsx',
  'src/app/about/page.tsx',
  'src/lib/sample-data.ts',
];

filesToSync.forEach((relPath) => {
  const src = path.join(srcRoot, relPath);
  const dest = path.join(destRoot, relPath);
  if (fs.existsSync(src)) {
    const destDir = path.dirname(dest);
    if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
    fs.copyFileSync(src, dest);
    console.log(`Synced: ${relPath}`);
  } else {
    console.warn(`File missing in source: ${src}`);
  }
});
console.log('--- Workspace Sync Completed ---');

