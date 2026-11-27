const { chromium } = require('@playwright/test');

async function diagnose() {
  const browser = await chromium.launch({ headless: true });
  
  const viewports = [
    { name: 'Desktop 1440', width: 1440, height: 900 },
    { name: 'Tablet 768', width: 768, height: 1024 },
    { name: 'Mobile 390', width: 390, height: 844 },
    { name: 'Mobile 375', width: 375, height: 667 }
  ];

  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto('http://localhost:3002', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    const info = await page.evaluate(() => {
      const hero = document.querySelector('section[aria-label="PREHERITAGE Campaign Showcase"]');
      const culturalStory = document.querySelector('section.bg-ivory-100');
      const nextSections = Array.from(document.querySelectorAll('main > *')).map(el => ({
        tag: el.tagName,
        ariaLabel: el.getAttribute('aria-label'),
        className: el.className,
        rect: el.getBoundingClientRect()
      }));

      // In CulturalStory, check the visibility and opacity of children
      const storyChildren = culturalStory ? Array.from(culturalStory.querySelectorAll('*')).map(el => {
        const style = window.getComputedStyle(el);
        return {
          tag: el.tagName,
          text: el.innerText ? el.innerText.substring(0, 30) : '',
          opacity: style.opacity,
          visibility: style.visibility,
          display: style.display,
          rect: el.getBoundingClientRect()
        };
      }).filter(c => c.text && c.opacity === '0') : [];

      return {
        viewportHeight: window.innerHeight,
        heroRect: hero ? hero.getBoundingClientRect() : null,
        culturalStoryRect: culturalStory ? culturalStory.getBoundingClientRect() : null,
        hiddenElementsInStoryCount: storyChildren.length,
        nextSections
      };
    });

    console.log(`\n=== Viewport: ${vp.name} (${vp.width}x${vp.height}) ===`);
    console.log(`Hero rect: height=${info.heroRect?.height}, top=${info.heroRect?.top}, bottom=${info.heroRect?.bottom}`);
    console.log(`CulturalStory rect: top=${info.culturalStoryRect?.top}, bottom=${info.culturalStoryRect?.bottom}, height=${info.culturalStoryRect?.height}`);
    console.log(`Gap between hero and story: ${info.culturalStoryRect?.top - info.heroRect?.bottom}`);
    console.log(`Is hero filling the initial fold? ${info.heroRect?.height >= vp.height}`);
    console.log(`Remaining fold height after hero: ${vp.height - info.heroRect?.bottom}`);
    console.log(`Hidden text elements in CulturalStory at top: ${info.hiddenElementsInStoryCount}`);

    await page.close();
  }

  await browser.close();
}

diagnose().catch(console.error);

