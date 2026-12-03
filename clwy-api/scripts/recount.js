// 一次性维护脚本：把 Courses 表的 chaptersCount / likesCount 按真实数据重算
//
// 为什么需要它：
//   这两个字段是"冗余计数"（用空间换查询速度）。
//   之前新增/删除章节没有同步 chaptersCount，历史数据全是 0。
//   跑一次这个脚本就能修正。
//
// 用法：
//   node scripts/recount.js
const db = require('../models');

(async () => {
  const courses = await db.Course.findAll({ attributes: ['id', 'name', 'chaptersCount', 'likesCount'] });

  console.log('课程总数:', courses.length);
  console.log();

  for (const course of courses) {
    const chaptersCount = await db.Chapter.count({ where: { courseId: course.id } });
    const likesCount = await db.Like.count({ where: { courseId: course.id } });

    // 先存旧值，update 之后对象会被改掉，日志就看不出来了
    const oldChapters = course.chaptersCount;
    const oldLikes = course.likesCount;

    const changed = chaptersCount !== oldChapters || likesCount !== oldLikes;
    if (changed) {
      await course.update({ chaptersCount, likesCount });
    }

    console.log(
      `${changed ? '修正' : '不变'}  id=${course.id}  ${course.name}`,
      `| 章节 ${oldChapters} → ${chaptersCount}`,
      `| 点赞 ${oldLikes} → ${likesCount}`
    );
  }

  console.log();
  console.log('完成');
  process.exit(0);
})();
