const http = require('http');

http.get('http://localhost:3001/', (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log("Status code:", res.statusCode);
    console.log("Body snippet:\n", body.slice(0, 1500));
  });
}).on('error', err => {
  console.error("HTTP error:", err);
});

