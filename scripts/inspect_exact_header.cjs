const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3002', { waitUntil: 'networkidle' });

  const info = await page.evaluate(() => {
    const h = document.querySelector('header');
    if (!h) return { error: 'No header' };

    const children = Array.from(h.children).map((c, i) => {
      const rect = c.getBoundingClientRect();
      const style = window.getComputedStyle(c);
      return {
        index: i,
        tagName: c.tagName,
        className: c.className,
        rect: { top: rect.top, bottom: rect.bottom, height: rect.height, width: rect.width },
        computedStyle: {
          display: style.display,
          visibility: style.visibility,
          opacity: style.opacity,
          position: style.position,
          zIndex: style.zIndex,
          color: style.color,
          backgroundColor: style.backgroundColor,
          overflow: style.overflow,
          clipPath: style.clipPath,
        },
        text: c.innerText.replace(/\n/g, ' | '),
      };
    });

    return {
      headerRect: h.getBoundingClientRect(),
      headerStyle: {
        transform: window.getComputedStyle(h).transform,
        display: window.getComputedStyle(h).display,
        visibility: window.getComputedStyle(h).visibility,
        overflow: window.getComputedStyle(h).overflow,
        zIndex: window.getComputedStyle(h).zIndex,
        position: window.getComputedStyle(h).position,
      },
      children,
    };
  });

  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})();

