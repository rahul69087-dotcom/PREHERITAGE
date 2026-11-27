const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const p = await prisma.product.findFirst({
    where: { status: 'ACTIVE' },
    include: { images: true, variants: true, category: true }
  });
  console.log('ACTIVE PRODUCT IN DB:');
  console.log('ID:', p.id);
  console.log('Title:', p.title);
  console.log('Slug:', p.slug);
  console.log('Price:', p.price);
  console.log('Images:', p.images);
  console.log('Variants:', p.variants);
  console.log('Category:', p.category?.name);
}

main().catch(console.error).finally(() => prisma.$disconnect());

