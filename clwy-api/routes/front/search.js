const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Course, Category, User } = require('../../models');
const { attachIsLiked } = require('../../utils/like');
const { success, failure } = require('../../utils/response')

// 搜索课程 GET /search
// ─────────────────────────────────────────────
// 请求头：无
// 查询参数：
//   name         string   可选  课程名模糊搜索，不传返回全部
//   currentPage  integer  可选  默认 1
//   pageSize     integer  可选  默认 10
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { name } = req.query
    const currentPage = Math.abs(Number(req.query.currentPage)) || 1
    const pageSize = Math.abs(Number(req.query.pageSize)) || 10

    const condition = {
      attributes: { exclude: ['categoryId', 'userId', 'content'] },
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name'] },
        { model: User, as: 'user', attributes: ['id', 'username', 'nickname', 'avatar'] }
      ],
      order: [['id', 'DESC']],
      limit: pageSize,
      offset: (currentPage - 1) * pageSize
    }

    if (name) {
      condition.where = { name: { [Op.like]: `%${name}%` } }
    }

    const { count, rows } = await Course.findAndCountAll(condition)

    success(res, '搜索课程成功。', {
      courses: await attachIsLiked(rows, req.userId),
      pagination: { total: count, currentPage, pageSize }
    })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
