const express = require('express');
const router = express.Router();
const { Course, Category, User } = require('../../models');
const { attachIsLiked } = require('../../utils/like');
const { success, failure } = require('../../utils/response')

// 首页三块数据共用同一套关联配置
const includeOptions = [
  { model: Category, as: 'category', attributes: ['id', 'name'] },
  { model: User, as: 'user', attributes: ['id', 'username', 'nickname', 'avatar'] }
]

// 首页不显示正文，排掉能省不少传输量
const attrs = { exclude: ['categoryId', 'userId', 'content'] }

// 首页 GET /
// ─────────────────────────────────────────────
// 请求头：token（可选，带了才知道哪些课已点赞）
// 返回：推荐课程 / 热门课程 / 入门课程，各最多 10 条
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    // 1. 推荐课程：recommended = 1
    const recommendedCourses = await Course.findAll({
      attributes: attrs,
      include: includeOptions,
      where: { recommended: 1 },
      order: [['id', 'DESC']],
      limit: 10
    })

    // 2. 热门课程：按点赞数倒序，不限 recommended
    const likesCourses = await Course.findAll({
      attributes: attrs,
      include: includeOptions,
      order: [['likesCount', 'DESC'], ['id', 'DESC']],
      limit: 10
    })

    // 3. 入门课程：introductory = 1
    const introductoryCourses = await Course.findAll({
      attributes: attrs,
      include: includeOptions,
      where: { introductory: 1 },
      order: [['id', 'DESC']],
      limit: 10
    })

    // 三块都要标 isLiked，前端才能把赞过的显示成红心
    success(res, '查询首页数据成功。', {
      recommendedCourses: await attachIsLiked(recommendedCourses, req.userId),
      likesCourses: await attachIsLiked(likesCourses, req.userId),
      introductoryCourses: await attachIsLiked(introductoryCourses, req.userId)
    })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
