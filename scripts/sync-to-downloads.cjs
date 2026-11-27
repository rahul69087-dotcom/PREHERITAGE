const fs = require("fs");
const path = require("path");

const SOURCE_ROOT = "D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo";
const TARGET_ROOT = "C:\\Users\\YASH\\Downloads\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo";

const filesToSync = [
  "src/app/layout.tsx",
  "src/app/(storefront)/layout.tsx",
  "src/app/admin/layout.tsx",
  "src/app/admin/(protected)/layout.tsx",
  "src/components/admin/AdminSidebar.tsx",
  "src/components/shop/QuickViewModal.tsx",
  "src/components/shop/ProductCard.tsx",
  "src/app/(storefront)/collections/page.tsx",
  "src/app/(storefront)/shop/ShopClient.tsx",
  "src/app/(storefront)/products/[slug]/ProductDetailClient.tsx",
  "src/components/layout/BackToTop.tsx",
  "src/app/(storefront)/journal/JournalClient.tsx",
  "src/app/(storefront)/journal/page.tsx",
  "src/app/(storefront)/(customer)/account/orders/page.tsx",
  "src/app/(storefront)/(customer)/account/inquiries/page.tsx",
  "src/components/account/WishlistGrid.tsx",
];

let synced = 0;
for (const relPath of filesToSync) {
  const src = path.join(SOURCE_ROOT, relPath);
  const dest = path.join(TARGET_ROOT, relPath);

  if (fs.existsSync(src)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    console.log(`Synced: ${relPath}`);
    synced++;
  } else {
    console.warn(`Source not found: ${src}`);
  }
}

console.log(`Sync completed: ${synced} files copied.`);

