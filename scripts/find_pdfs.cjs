const fs = require('fs');
const path = require('path');

function search(dir, depth = 0) {
  if (depth > 4) return;
  try {
    const list = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of list) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (!ent.name.startsWith('.') && ent.name !== 'node_modules' && ent.name !== 'AppData') {
          search(full, depth + 1);
        }
      } else if (ent.isFile() && ent.name.toLowerCase().endsWith('.pdf')) {
        console.log('PDF found:', full);
      }
    }
  } catch (e) {}
}

console.log('--- Checking C:\\Users\\YASH ---');
search('C:\\Users\\YASH\\Downloads');
search('C:\\Users\\YASH\\Desktop');
search('C:\\Users\\YASH\\Documents');
search('d:\\PREHERITAGE-fixed-audit');
search('d:\\Preheritage');
console.log('--- Checking Brain Artifacts ---');
search('C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88');

// Also inspect the last 5 lines of transcript.jsonl
const transcriptPath = 'C:\\Users\\YASH\\.gemini\\antigravity\\brain\\8196b0fe-a871-4fa7-9206-2b8f1566bf88\\.system_generated\\logs\\transcript.jsonl';
if (fs.existsSync(transcriptPath)) {
  const content = fs.readFileSync(transcriptPath, 'utf8');
  const lines = content.trim().split('\n');
  const lastLine = lines[lines.length - 1];
  try {
    const parsed = JSON.parse(lastLine);
    console.log('Last transcript step type:', parsed.type);
    if (parsed.media) {
      console.log('Media in last step:', JSON.stringify(parsed.media, null, 2));
    }
  } catch(e) {
    console.log('Parse error:', e.message);
  }
}

