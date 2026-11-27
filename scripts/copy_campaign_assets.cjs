const fs = require('fs');
const path = require('path');

const brainDir = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88';
const dCamp = 'D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo\\public\\images\\campaign';
const cCamp = 'C:\\Users\\YASH\\Downloads\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo\\public\\images\\campaign';

[dCamp, cCamp].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const copies = [
  { src: 'preheritage_haute_couture_hero_pristine_1793514689988.jpg', dest: 'hero-couture-monument.jpg' },
  { src: 'handloom_silk_zari_macro_1793514671574.jpg', dest: 'macro-silk-zari.jpg' },
  { src: 'contemporary_indian_couture_saree_1793514678201.jpg', dest: 'couture-saree-mineral.jpg' },
  { src: 'luxury_indian_couture_editorial_1793514681042.jpg', dest: 'occasion-burgundy-gala.jpg' },
  { src: 'heritage_menswear_category_card_1793477863744.jpg', dest: 'imperial-menswear-ivory.jpg' },
  { src: 'master_artisan_weaver_pit_loom_png_1793514722643.jpg', dest: 'artisan-master-loom.jpg' }
];

copies.forEach(({ src, dest }) => {
  const srcPath = path.join(brainDir, src);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, path.join(dCamp, dest));
    fs.copyFileSync(srcPath, path.join(cCamp, dest));
    console.log(`Copied ${src} -> ${dest}`);
  } else {
    console.warn(`Source not found: ${srcPath}`);
  }
});
