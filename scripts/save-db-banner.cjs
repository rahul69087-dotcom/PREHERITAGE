const http = require('http');
const fs = require('fs');

const fileStream = fs.createWriteStream('C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88/scratch/db-banner-image.jpg');

http.get('http://localhost:3001/api/storage/products/content/4fd98c61-2f90-4535-a874-ffd615f5bf13.jpg', (res) => {
  res.pipe(fileStream);
  fileStream.on('finish', () => {
    fileStream.close();
    console.log("Saved db-banner-image.jpg. File size:", fs.statSync('C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88/scratch/db-banner-image.jpg').size);
  });
});

