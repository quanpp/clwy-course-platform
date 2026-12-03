// 演示数据：给课程刷一个"历史热度"
//
// 为什么要这个：
//   Likes 表是空的，likesCount 全是 0，首页"热门课程"排序看不出区别。
//   真实项目里课程上线后会有累积点赞，这里用固定值模拟。
//
// ⚠️ 注意：这是模拟值，和 Likes 表的真实行数**不严格对应**。
//   用户点赞 / 取消时会在基数上 +1 / -1，逻辑没问题。
//   如果要严格一致，删掉这个脚本，改跑 scripts/recount.js。
//
// 用法：
//   node scripts/demo-likes.js
const db = require('../models');

// 按 id 指定热度，想改直接改这里
const DEMO = {
  1: 28,   // Vue3 从入门到实战
  2: 15,   // Node.js 全栈开发
  3: 6     // MySQL 必知必会
};

(async () => {
  const courses = await db.Course.findAll({ attributes: ['id', 'name', 'likesCount'] });

  for (const course of courses) {
    const target = DEMO[course.id];
    if (target === undefined) continue;

    const old = course.likesCount;
    await course.update({ likesCount: target });
    console.log(`id=${course.id}  ${course.name}  点赞 ${old} → ${target}`);
  }

  console.log();
  console.log('完成。想恢复真实值：node scripts/recount.js');
  process.exit(0);
})();
