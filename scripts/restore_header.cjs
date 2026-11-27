const fs = require('fs');

const src = 'D:\\Preheritage\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo\\src\\components\\layout\\Header.tsx';
const dst = 'D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo\\src\\components\\layout\\Header.tsx';

let content = fs.readFileSync(src, 'utf8');

// Update subnav to match PDF 2
const oldNav = `<nav aria-label="Main navigation" className="hidden items-center justify-center gap-9 pt-4 text-[10px] font-medium uppercase tracking-[.2em] text-charcoal-300 lg:flex">
              <Link href="/shop" className="transition-colors hover:text-gold-700">Shop all</Link>
              <Link href="/shop?badge=NEW" className="transition-colors hover:text-gold-700">New arrivals</Link>
              <Link href="/shop?badge=BESTSELLER" className="transition-colors hover:text-gold-700">Bestsellers</Link>
              <Link href="/journal" className="transition-colors hover:text-gold-700">Journal</Link>
            </nav>`;

const newNav = `<nav aria-label="Main navigation" className="hidden items-center justify-center gap-7 pt-4 text-[10.5px] font-medium uppercase tracking-[.22em] text-charcoal-700 lg:flex">
              <Link href="/shop" className="transition-colors hover:text-gold-700">Shop All</Link>
              <Link href="/shop?category=sarees" className="transition-colors hover:text-gold-700">Sarees</Link>
              <Link href="/shop?category=kurtas" className="transition-colors hover:text-gold-700">Kurtas</Link>
              <Link href="/collections/mens-ethnic-wear" className="transition-colors hover:text-gold-700">Men&apos;s Wear</Link>
              <Link href="/shop?badge=BESTSELLER" className="transition-colors hover:text-gold-700">Bestsellers</Link>
              <Link href="/journal" className="transition-colors hover:text-gold-700">Journal</Link>
              <Link href="/about" className="transition-colors hover:text-gold-700">Our Memoir</Link>
            </nav>`;

if (content.includes(oldNav)) {
  content = content.replace(oldNav, newNav);
  console.log('Subnav updated successfully to match PDF 2!');
} else {
  console.warn('Old nav pattern not found exactly, writing raw content');
}

fs.writeFileSync(dst, content, 'utf8');
console.log('Header.tsx restored and written!');

