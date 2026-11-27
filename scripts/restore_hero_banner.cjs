const fs = require('fs');

const src = 'D:\\Preheritage\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo\\src\\components\\home\\HeroBanner.tsx';
const dst = 'D:\\PREHERITAGE-fixed-audit\\PREHERITAGE-With-Official-Logo\\src\\components\\home\\HeroBanner.tsx';

let content = fs.readFileSync(src, 'utf8');

// Replace subtitle and description defaults with exact PDF 2 text
content = content.replace(
  '{banner?.subtitle || "A living heritage, woven into every day."}',
  '{banner?.subtitle || "Discover India\'s living textile heritage, woven by master artisans."}'
);

content = content.replace(
  'Discover pieces shaped by India&apos;s rich textile traditions and made for the way we live now.',
  'Discover pieces shaped by India&apos;s master handloom traditions, pure silk weaves, and ancestral craft corridors—crafted for timeless modern elegance.'
);

content = content.replace(
  `            {!banner && (
              <Link
                href="/shop?badge=BESTSELLER"
                className="inline-flex min-h-11 items-center border-b border-ivory-200/70 px-1 text-xs uppercase tracking-[.16em] text-ivory-50 transition-all hover:border-[#E1C78E] hover:text-[#E1C78E] hover:tracking-[.18em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E1C78E] focus-visible:ring-offset-2 focus-visible:ring-offset-charcoal-900"
              >
                Discover bestsellers
              </Link>
            )}`,
  `            <Link
              href="/about"
              className="inline-flex min-h-11 items-center border border-ivory-200/50 bg-charcoal-900/30 px-5 py-3 text-xs uppercase tracking-[.16em] text-ivory-50 transition-all hover:border-[#E1C78E] hover:text-[#E1C78E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E1C78E]"
            >
              The Artisan Memoir
            </Link>`
);

fs.writeFileSync(dst, content, 'utf8');
console.log('HeroBanner.tsx restored with exact PDF 2 text and buttons!');

