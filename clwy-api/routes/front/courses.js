const express = require('express');
const router = express.Router();
const { Course, Category, Chapter, User } = require('../../models');
const { attachIsLiked } = require('../../utils/like');
const { BadRequestError, NotFoundError, success, failure } = require('../../utils/response')

// 课程列表 GET /courses
// ─────────────────────────────────────────────
// 请求头：token（可选，带了才知道哪些课已点赞）
// 查询参数：
//   categoryId   integer  必填  不传直接 400
//   currentPage  integer  可选  默认 1
//   pageSize     integer  可选  默认 10
// 前台是"点某个分类看这个分类下的课"，没有"全部课程"这个页面
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { categoryId } = req.query

    if (!categoryId) {
      throw new BadRequestError('分类 ID 不能为空。')
    }

    const currentPage = Math.abs(Number(req.query.currentPage)) || 1
    const pageSize = Math.abs(Number(req.query.pageSize)) || 10

    const { count, rows } = await Course.findAndCountAll({
      attributes: { exclude: ['categoryId', 'userId', 'content'] },
      where: { categoryId },
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name'] },
        { model: User, as: 'user', attributes: ['id', 'username', 'nickname', 'avatar'] },
      ],
      order: [['id', 'DESC']],
      limit: pageSize,
      offset: (currentPage - 1) * pageSize
    })

    success(res, '查询课程列表成功。', {
      courses: await attachIsLiked(rows, req.userId),
      pagination: { total: count, currentPage, pageSize }
    })
  } catch (error) {
    failure(res, error)
  }
})

// 课程详情 GET /courses/:id
// ─────────────────────────────────────────────
// 请求头：token（可选，带了才知道自己赞没赞过）
// 路径参数：id  课程 id
// 返回：course（含分类、章节目录、讲师）+ isLiked
// ─────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const course = await Course.findByPk(req.params.id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name'] },
        // 章节只给目录需要的信息，不给正文和视频地址
        // separate: true 让章节单独查一次，才能对 hasMany 排序
        { model: Chapter, as: 'chapters', attributes: ['id', 'name', 'rank'], separate: true, order: [['rank', 'ASC'], ['id', 'ASC']] },
        { model: User, as: 'user', attributes: ['id', 'username', 'nickname', 'avatar', 'company'] }
      ]
    })

    if (!course) {
      throw new NotFoundError(`ID 为 ${req.params.id} 的课程未找到`)
    }

    // 转成纯对象再补 isLiked，避免污染模型实例
    const [data] = await attachIsLiked([course], req.userId)

    success(res, '查询课程详情成功。', { course: data })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
