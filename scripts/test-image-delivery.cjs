const http = require('http');

const urls = [
  '/_next/image?url=%2Fimages%2Fhero%2Fhero-many-stories.jpg&w=1920&q=75',
  '/_next/image?url=%2Fimages%2Fstory%2Fartisan-pit-loom.jpg&w=1200&q=75',
  '/_next/image?url=%2Fimages%2Fabout%2Fabout-heritage-haveli.jpg&w=1200&q=75',
  '/_next/image?url=%2Fimages%2Fcategories%2Fcategory-sarees.jpg&w=828&q=75',
  '/_next/image?url=%2Fimages%2Fregions%2Fregion-kashmir.jpg&w=1200&q=75',
  '/_next/image?url=%2Fimages%2Fsocial%2Fsocial-kadwa-threads.jpg&w=828&q=75',
  '/images/hero/hero-many-stories.jpg',
  '/images/story/artisan-pit-loom.jpg',
];

async function checkUrl(url) {
  return new Promise((resolve) => {
    http.get(`http://localhost:3001${url}`, (res) => {
      let bytes = 0;
      res.on('data', chunk => bytes += chunk.length);
      res.on('end', () => {
        console.log(`[Status ${res.statusCode}] ${res.headers['content-type']} (${bytes} bytes) -> ${url.slice(0, 75)}`);
        resolve();
      });
    }).on('error', err => {
      console.error(`Error on ${url}:`, err.message);
      resolve();
    });
  });
}

async function run() {
  for (const u of urls) {
    await checkUrl(u);
  }
}

run();

