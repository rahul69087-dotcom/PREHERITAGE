const http = require('http');
const fs = require('fs');

function download(url, dest) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      if (res.statusCode !== 200) {
        console.log(`Failed to download ${url}: ${res.statusCode}`);
        return resolve(false);
      }
      const stream = fs.createWriteStream(dest);
      res.pipe(stream);
      stream.on('finish', () => {
        stream.close();
        console.log(`Downloaded ${dest} (${fs.statSync(dest).size} bytes)`);
        resolve(true);
      });
    }).on('error', reject);
  });
}

async function main() {
  await download('http://localhost:3001/api/storage/products/79733f34-6b12-4631-84a8-abc0a195f6c2.jpg', 'C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88/scratch/prod-img-1.jpg');
  await download('http://localhost:3001/api/storage/products/26a0da87-406b-42d1-ac4c-f8b11c9c8f9a.jpg', 'C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88/scratch/prod-img-2.jpg');
}

main();

