const http = require('http');

http.get('http://localhost:3001/api/storage/products/content/4fd98c61-2f90-4535-a874-ffd615f5bf13.jpg', (res) => {
  console.log("Status:", res.statusCode);
  console.log("Headers:", res.headers);
  let bytes = 0;
  res.on('data', (chunk) => { bytes += chunk.length; });
  res.on('end', () => {
    console.log("Total bytes downloaded:", bytes);
  });
}).on('error', (err) => {
  console.error("HTTP error:", err.message);
});

