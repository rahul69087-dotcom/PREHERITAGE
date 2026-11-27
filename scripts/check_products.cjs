const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const p = await prisma.product.findUnique({
    where: { slug: 'varanasi-katan-silk-saree-in-antique-gold' },
    include: { category: true, variants: true, images: true }
  });
  console.log(JSON.stringify(p, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
