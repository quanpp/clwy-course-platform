// 生成课程封面图（SVG，不依赖网络，部署后也能用）
//
// 为什么用 SVG：
//   1. 几 KB，比图片小得多
//   2. 随便缩放不糊
//   3. 用代码生成，改配色一行的事
//
// 用法：node scripts/gen-covers.js
const fs = require('fs');
const path = require('path');

const coverDir = path.join(__dirname, '../public/covers');
fs.mkdirSync(coverDir, { recursive: true });

// 每个分类一套配色
const PALETTE = {
  前端开发: ['#42b883', '#347474'],
  后端开发: ['#3b82f6', '#1e3a8a'],
  数据库: ['#f59e0b', '#b45309'],
  运维部署: ['#8b5cf6', '#4c1d95'],
  项目实战: ['#ec4899', '#831843'],
  移动开发: ['#06b6d4', '#155e75'],
  人工智能: ['#10b981', '#065f46'],
  面试求职: ['#ef4444', '#7f1d1d']
};

function escapeXml(str) {
  return String(str).replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
}

// 估算文字宽度：中文算 1 个字宽，英文数字算 0.55
function measure(str) {
  let width = 0;
  for (const ch of str) {
    width += /[\u4e00-\u9fa5]/.test(ch) ? 1 : 0.55;
  }
  return width;
}

// 排版：优先一行，字号自适应；一行放不下才拆两行
const MAX_WIDTH = 680;

function layout(name) {
  const single = Math.min(52, MAX_WIDTH / measure(name));

  // 字号还能有 34px 以上，就放一行
  if (single >= 34) {
    return { size: Math.floor(single), lines: [name] };
  }

  // 太长，均分两行，避免把词切在最后一两个字上
  const mid = Math.ceil(name.length / 2);
  const lines = [name.slice(0, mid), name.slice(mid)];
  const widest = Math.max(...lines.map(measure));
  return { size: Math.floor(Math.min(46, MAX_WIDTH / widest)), lines };
}

function buildSvg(name, category) {
  const [from, to] = PALETTE[category] || ['#64748b', '#1e293b'];
  const { size, lines } = layout(name);

  const lineHeight = size * 1.32;
  const startY = lines.length === 1 ? 250 : 250 - (lineHeight * (lines.length - 1)) / 2;
  const accentY = startY - size * 1.5;
  const tagY = startY + lineHeight * (lines.length - 1) + size * 0.95;

  const title = lines
    .map((line, i) => `<text x="60" y="${Math.round(startY + i * lineHeight)}" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="${size}" font-weight="700" fill="#ffffff">${escapeXml(line)}</text>`)
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#bg)"/>
  <circle cx="690" cy="80" r="150" fill="#ffffff" opacity="0.09"/>
  <circle cx="110" cy="410" r="110" fill="#ffffff" opacity="0.07"/>
  <circle cx="760" cy="330" r="60" fill="#ffffff" opacity="0.05"/>
  <rect x="60" y="${Math.round(accentY)}" width="86" height="8" rx="4" fill="#ffffff" opacity="0.85"/>
  ${title}
  <text x="60" y="${Math.round(tagY)}" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="22" fill="#ffffff" opacity="0.75">${escapeXml(category)}</text>
</svg>
`;
}

// 文件名用拼音/英文更稳，这里直接用序号 + 简单 slug
function slugify(name) {
  return name
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

const COURSES = require('./courses-data');

let count = 0;
for (const item of COURSES) {
  const file = `${slugify(item.name)}.svg`;
  fs.writeFileSync(path.join(coverDir, file), buildSvg(item.name, item.category), 'utf8');
  count++;
}

console.log(`已生成 ${count} 张封面 → public/covers/`);
