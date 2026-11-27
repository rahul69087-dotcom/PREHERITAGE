const http = require('http');

http.get('http://localhost:3001/', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log("Status:", res.statusCode);
    
    // Find all img tags and preloads
    const matches = data.match(/<img[^>]+>/g) || [];
    console.log(`\nFound ${matches.length} <img> tags:`);
    for (const m of matches) {
      console.log(" - ", m.slice(0, 160));
    }

    const preloads = data.match(/<link rel="preload" as="image"[^>]+>/g) || [];
    console.log(`\nFound ${preloads.length} image preloads:`);
    for (const p of preloads) {
      console.log(" - ", p.slice(0, 200));
    }
  });
}).on('error', (err) => {
  console.error("HTTP error:", err.message);
});

