// 演示数据：分类 + 20 门课程 + 章节 + 封面
//
// 可重复运行：已存在的分类/课程会更新，不会重复插入
//
// 用法：
//   node scripts/gen-covers.js     # 先生成封面图
//   node scripts/seed-demo.js      # 再写库
const db = require('../models');
const COURSES = require('./courses-data');

const PORT = process.env.PORT || 3002;
const BASE = `http://localhost:${PORT}`;

// 需要保证存在的分类（rank 决定前台导航顺序）
const CATEGORIES = [
  { name: '前端开发', rank: 1 },
  { name: '后端开发', rank: 2 },
  { name: '数据库', rank: 3 },
  { name: '运维部署', rank: 4 },
  { name: '项目实战', rank: 5 },
  { name: '移动开发', rank: 6 }
];

// 之前测试时被改乱的两个分类，改回正常名字
const RENAME = { 1: '前端开发', 7: '移动开发' };

function slugify(name) {
  return name
    .replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

(async () => {
  // ---- 1. 修正被改乱的分类名 ----
  for (const [id, name] of Object.entries(RENAME)) {
    const category = await db.Category.findByPk(id);
    if (category && category.name !== name) {
      console.log(`分类 id=${id} 改名：${category.name} → ${name}`);
      await category.update({ name });
    }
  }

  // ---- 2. 确保分类存在 ----
  const categoryMap = {};
  for (const item of CATEGORIES) {
    const [category] = await db.Category.findOrCreate({
      where: { name: item.name },
      defaults: { name: item.name, rank: item.rank }
    });
    // 已存在但 rank 不对就顺手修正
    if (category.rank !== item.rank) await category.update({ rank: item.rank });
    categoryMap[item.name] = category.id;
  }
  console.log(`分类就绪：${Object.keys(categoryMap).length} 个`);

  // ---- 3. 课程 ----
  const instructor = await db.User.findOne({ where: { role: 100 } });
  let created = 0;
  let updated = 0;

  for (const item of COURSES) {
    const values = {
      name: item.name,
      image: `${BASE}/covers/${slugify(item.name)}.svg`,
      content: item.content,
      categoryId: categoryMap[item.category],
      userId: instructor.id,
      recommended: item.recommended,
      introductory: item.introductory,
      likesCount: item.likes
    };

    const [course, isNew] = await db.Course.findOrCreate({
      where: { name: item.name },
      defaults: values
    });
    if (!isNew) {
      await course.update(values);
      updated++;
    } else {
      created++;
    }

    // ---- 4. 章节：只在没有章节时插入，避免重复 ----
    const chapterCount = await db.Chapter.count({ where: { courseId: course.id } });
    if (chapterCount === 0) {
      await db.Chapter.bulkCreate(
        item.chapters.map((name, index) => ({
          name,
          content: `${name} 的内容简介，演示数据。`,
          rank: index + 1,
          courseId: course.id
        }))
      );
    }
  }

  console.log(`课程：新建 ${created} 门，更新 ${updated} 门`);

  // ---- 5. 重算 chaptersCount ----
  const courses = await db.Course.findAll();
  for (const course of courses) {
    const count = await db.Chapter.count({ where: { courseId: course.id } });
    if (course.chaptersCount !== count) await course.update({ chaptersCount: count });
  }

  const totals = {
    分类: await db.Category.count(),
    课程: await db.Course.count(),
    章节: await db.Chapter.count()
  };
  console.log('当前数据量：', totals);
  console.log('完成');
  process.exit(0);
})();
