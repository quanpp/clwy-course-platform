const { Like } = require('../models');

// 给一批课程补上 isLiked 字段
// 前端渲染红心要用：这个用户到底赞没赞过
//
// 为什么不一个一个查？10 门课查 10 次 = 10 条 SQL。
// 这里只查 1 次，把结果做成 Set，再逐个判断。
async function attachIsLiked(courses, userId) {
  const list = courses.map(item => (item.toJSON ? item.toJSON() : item))

  // 没登录 / 没数据，全部标 false，照样返回
  if (!userId || list.length === 0) {
    list.forEach(item => { item.isLiked = false })
    return list
  }

  const rows = await Like.findAll({
    where: {
      userId,
      courseId: list.map(item => item.id)
    },
    attributes: ['courseId']
  })

  const likedIds = new Set(rows.map(row => row.courseId))
  list.forEach(item => { item.isLiked = likedIds.has(item.id) })
  return list
}

module.exports = { attachIsLiked };
