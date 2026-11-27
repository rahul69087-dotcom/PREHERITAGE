const http = require('http');

http.get('http://localhost:3001/', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log("Status:", res.statusCode);
    const imgRegex = /<img[^>]+src="([^">]+)"[^>]*alt="([^">]*)"|<img[^>]+alt="([^">]*)"[^>]*src="([^">]+)"/g;
    let match;
    let count = 0;
    while ((match = imgRegex.exec(data)) !== null) {
      count++;
      const src = match[1] || match[4];
      const alt = match[2] || match[3];
      console.log(`\n[${count}] Alt: "${alt}"`);
      console.log(`    Src: ${decodeURIComponent(src)}`);
    }
  });
});

