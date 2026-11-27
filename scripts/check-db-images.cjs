const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

// Load environment manually if needed
try {
  const envText = fs.readFileSync('.env', 'utf8');
  for (const line of envText.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      process.env[key] = val;
    }
  }
} catch (e) {}

const prisma = new PrismaClient();

async function main() {
  try {
    console.log("Checking DB connection...");
    const banners = await prisma.banner.findMany();
    console.log("\n--- BANNERS ---", banners.length);
    console.log(JSON.stringify(banners, null, 2));

    const categories = await prisma.category.findMany();
    console.log("\n--- CATEGORIES ---", categories.length);
    console.log(JSON.stringify(categories.map(c => ({ id: c.id, name: c.name, slug: c.slug, image: c.image })), null, 2));

    const regions = await prisma.region.findMany();
    console.log("\n--- REGIONS ---", regions.length);
    console.log(JSON.stringify(regions.map(r => ({ id: r.id, name: r.name, slug: r.slug, bannerImage: r.bannerImage })), null, 2));

    const posters = await prisma.poster.findMany();
    console.log("\n--- POSTERS ---", posters.length);
    console.log(JSON.stringify(posters.map(p => ({ id: p.id, title: p.title, imageUrl: p.imageUrl })), null, 2));

    const products = await prisma.product.findMany({
      take: 10,
      select: { id: true, title: true, slug: true, images: true, status: true }
    });
    console.log("\n--- PRODUCTS ---", products.length);
    console.log(JSON.stringify(products, null, 2));
  } catch (err) {
    console.error("DB Query error:", err);
  } finally {
    await prisma.$disconnect();
  }
}

main();

