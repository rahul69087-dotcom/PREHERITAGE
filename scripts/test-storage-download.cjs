const fs = require('fs');

try {
  const envText = fs.readFileSync('.env', 'utf8');
  for (const line of envText.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      process.env[key] = val;
    }
  }
} catch (e) {}

const { Files } = require("files-sdk");
const { neon } = require("files-sdk/neon");

async function check() {
  try {
    const files = new Files({ adapter: neon({ bucket: "assets" }) });
    console.log("Downloading banner key: products/content/4fd98c61-2f90-4535-a874-ffd615f5bf13.jpg");
    const file = await files.download("products/content/4fd98c61-2f90-4535-a874-ffd615f5bf13.jpg");
    console.log("File downloaded! Type:", file.type, "Size:", (await file.arrayBuffer()).byteLength);
    const buf = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync('C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88/scratch/current-banner-from-s3.jpg', buf);
    console.log("Saved current banner to scratch");
  } catch (err) {
    console.error("Download failed:", err);
  }
}

check();

