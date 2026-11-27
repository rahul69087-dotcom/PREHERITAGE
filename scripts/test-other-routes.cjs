const http = require('http');

function checkRoute(path) {
  return new Promise((resolve) => {
    http.get(`http://localhost:3001${path}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`\n================ ROUTE: ${path} (Status ${res.statusCode}) ================`);
        const imgRegex = /<img[^>]+src="([^">]+)"[^>]*alt="([^">]*)"|<img[^>]+alt="([^">]*)"[^>]*src="([^">]+)"/g;
        let match;
        let count = 0;
        while ((match = imgRegex.exec(data)) !== null) {
          count++;
          const src = match[1] || match[4];
          const alt = match[2] || match[3];
          console.log(`[${count}] Alt: "${alt}" -> Src: ${decodeURIComponent(src)}`);
        }
        resolve();
      });
    }).on('error', err => {
      console.error(`Route ${path} error:`, err.message);
      resolve();
    });
  });
}

async function run() {
  await checkRoute('/about');
  await checkRoute('/journal');
  await checkRoute('/shop');
}

run();

