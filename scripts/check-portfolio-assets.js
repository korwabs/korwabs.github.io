const fs = require('fs');
const path = require('path');

const requiredFiles = [
  'portfolio/index.html',
  'portfolio/en.html',
  'portfolio/brochure.html',
  'portfolio/brochure_en.html',
  'portfolio/brochure_ko.pdf',
  'portfolio/brochure_en.pdf',
  'portfolio/wabs-logo.png',
  'portfolio/thumbnails/cxp-saas.jpg',
  'portfolio/thumbnails/dagen.jpg',
  'portfolio/thumbnails/enms.jpg',
  'portfolio/thumbnails/harness-monitor.jpg',
  'portfolio/thumbnails/lamda.jpg',
  'portfolio/thumbnails/luna.jpg',
  'portfolio/thumbnails/meeting-assistant.jpg',
  'portfolio/thumbnails/multi-ai-agent-system.jpg',
  'portfolio/thumbnails/multi-ai-agent.jpg',
  'portfolio/thumbnails/wabs-logo-sm.png',
  'portfolio/thumbnails/wabstoa.jpg',
  'portfolio/videos/cxp-saas.mp4',
  'portfolio/videos/dagen.mp4',
  'portfolio/videos/enms.mp4',
  'portfolio/videos/harness-monitor.mp4',
  'portfolio/videos/lamda.mp4',
  'portfolio/videos/meeting-assistant.mp4',
  'portfolio/videos/multi-ai-agent.mp4',
  'portfolio/videos/wabstoa.mp4',
  'research/novan-vision.mp4',
  'research/novan-vision-poster.jpg',
  'research/novan-brain.bin',
];

const roots = ['public', 'out'];
const missing = [];

for (const root of roots) {
  for (const file of requiredFiles) {
    const fullPath = path.join(process.cwd(), root, file);
    if (!fs.existsSync(fullPath) || fs.statSync(fullPath).size === 0) {
      missing.push(path.join(root, file));
    }
  }
}

// 포트폴리오 페이지는 /work/로 옮겼다. 예전 주소는 새 주소로 넘기기만 하고,
// 영상과 브로슈어 파일은 받은 주소가 끊기지 않게 그대로 둔다.
const redirects = {
  'portfolio/index.html': '/work/',
  'portfolio/en.html': '/work/?lang=en',
};

for (const root of roots) {
  for (const [file, target] of Object.entries(redirects)) {
    const fullPath = path.join(process.cwd(), root, file);
    if (!fs.existsSync(fullPath)) continue; // 없는 파일은 위에서 이미 적었다
    const html = fs.readFileSync(fullPath, 'utf8');
    if (!html.includes(`url=${target}"`)) {
      missing.push(`${path.join(root, file)} redirect to ${target}`);
    }
  }
}

if (missing.length > 0) {
  console.error('Portfolio deploy guard failed. Missing assets/references:');
  for (const item of missing) console.error(`- ${item}`);
  process.exit(1);
}

console.log(`Portfolio asset guard passed (${requiredFiles.length} required files checked in public/ and out/).`);
