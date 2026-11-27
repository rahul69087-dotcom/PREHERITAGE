const fs = require('fs');

const transcriptPath = 'C:/Users/YASH/.gemini/antigravity/brain/8196b0fe-a871-4fa7-9206-2b8f1566bf88/.system_generated/logs/transcript.jsonl';
const content = fs.readFileSync(transcriptPath, 'utf8');
const lines = content.trim().split('\n');

for (let i = lines.length - 1; i >= 0; i--) {
  const p = JSON.parse(lines[i]);
  if (p.type === 'USER_INPUT') {
    console.log('Found USER_INPUT at step:', p.step_index);
    console.log('Content preview:', p.content ? p.content.slice(0, 300) : 'none');
    console.log('Media:', JSON.stringify(p.media, null, 2));
    break;
  }
}

