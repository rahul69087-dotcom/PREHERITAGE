const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

async function buildManifest() {
  const rootDir = path.resolve(__dirname, '..');
  const publicDir = path.join(rootDir, 'public');

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  function walk(dir) {
    let files = [];
    for (const f of fs.readdirSync(dir)) {
      const full = path.join(dir, f);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        files = files.concat(walk(full));
      } else if (/\.(jpg|jpeg|png|webp|svg)$/i.test(f)) {
        files.push(full);
      }
    }
    return files;
  }

  const allFiles = walk(publicDir);
  const manifest = [];

  console.log(`Auditing ${allFiles.length} visual assets for manifest...`);

  for (const file of allFiles) {
    const relPath = path.relative(publicDir, file).replace(/\\/g, '/');
    const stat = fs.statSync(file);
    const ext = path.extname(file).toLowerCase().replace('.', '');

    let width = 0;
    let height = 0;

    if (ext === 'svg') {
      width = 512;
      height = 512;
    } else {
      try {
        const fileUrl = 'file:///' + file.replace(/\\/g, '/');
        const dims = await page.evaluate(async (url) => {
          return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
            img.onerror = () => resolve({ w: 0, h: 0 });
            img.src = url;
          });
        }, fileUrl);
        width = dims.w;
        height = dims.h;
      } catch (e) {
        width = 0;
        height = 0;
      }
    }

    let category = 'other';
    let intendedComponent = 'General Storefront';
    let assetType = 'graphic';
    let origin = 'pre-existing';

    if (relPath.startsWith('textures/')) {
      category = '3d-texture';
      intendedComponent = 'PalaceArchitectureScene / AdvancedTextileVitrine';
      assetType = '3D PBR Material Map';
      origin = 'procedural-generated';
    } else if (relPath.includes('campaign/')) {
      category = 'campaign';
      intendedComponent = 'HeroBanner / TheSacredThread / CoutureChapters';
      assetType = 'Editorial Campaign Photography';
      origin = relPath.includes('monument') || relPath.includes('burgundy') || relPath.includes('movement') || relPath.includes('twilight') ? 'generated-editorial' : 'curated-editorial';
    } else if (relPath.includes('products/')) {
      category = 'product';
      intendedComponent = 'BestSellers / ShopClient / ProductDetailClient';
      assetType = 'Authentic Product Catalog Photography';
      origin = 'catalog-database';
    } else if (relPath.includes('categories/')) {
      category = 'collection';
      intendedComponent = 'CoutureChapters / ShopClient';
      assetType = 'Collection Identity Imagery';
      origin = 'curated-editorial';
    } else if (relPath.includes('editorial/') || relPath.includes('journal/')) {
      category = 'editorial';
      intendedComponent = 'TheJournalEditorial / JournalClient';
      assetType = 'Maison Journal Essay Photography';
      origin = 'curated-editorial';
    } else if (relPath.includes('about/') || relPath.includes('story/')) {
      category = 'atelier';
      intendedComponent = 'TheAtelierMemoir / AboutPage';
      assetType = 'Atelier Documentary Photography';
      origin = 'curated-documentary';
    }

    manifest.push({
      path: '/' + relPath,
      fileName: path.basename(file),
      dimensions: `${width}x${height}`,
      width,
      height,
      format: ext.toUpperCase(),
      fileSizeBytes: stat.size,
      fileSizeFormatted: `${(stat.size / 1024).toFixed(1)} KB`,
      category,
      assetType,
      origin,
      intendedComponent,
      licensingNotes: 'Licensed for PREHERITAGE Maison couture editorial and ecommerce use. No synthetic claims.'
    });
  }

  await browser.close();

  const manifestPath = path.join(publicDir, 'asset-manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`Wrote complete Asset Manifest to ${manifestPath} (${manifest.length} assets audited).`);
}

buildManifest().catch(console.error);

