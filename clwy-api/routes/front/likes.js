const express = require('express');
const router = express.Router();
const { Like, Course, Category, User } = require('../../models');
const { NotFoundError, success, failure } = require('../../utils/response')

// 点赞 / 取消点赞 POST /likes
// ─────────────────────────────────────────────
// 请求头：token
// 请求体：
//   courseId  integer  必填  要点赞的课程 id
// 同一个接口做两件事：没赞过就点赞，赞过就取消
// ─────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const userId = req.userId
    const { courseId } = req.body

    const course = await Course.findByPk(courseId)
    if (!course) {
      throw new NotFoundError('课程不存在。')
    }

    // 先查有没有点过赞
    const like = await Like.findOne({ where: { courseId, userId } })

    if (!like) {
      // 没点过 → 插入记录 + 课程点赞数 +1
      await Like.create({ courseId, userId })
      await course.increment('likesCount')
      return success(res, '点赞成功。')
    }

    // 点过 → 删记录 + 课程点赞数 -1
    await like.destroy()
    await course.decrement('likesCount')
    success(res, '已取消点赞。')
  } catch (error) {
    failure(res, error)
  }
})

// 我赞过的课程 GET /likes
// ─────────────────────────────────────────────
// 请求头：token
// 查询参数：
//   currentPage  integer  可选  默认 1
//   pageSize     integer  可选  默认 10
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const currentPage = Math.abs(Number(req.query.currentPage)) || 1
    const pageSize = Math.abs(Number(req.query.pageSize)) || 10

    const user = await User.findByPk(req.userId)
    if (!user) {
      throw new NotFoundError('用户不存在。')
    }

    // 多对多的分页只能用 getXxx，不能塞进 include 的 limit
    // joinTableAttributes: [] 是为了不把中间表 Like 的字段一起返回
    const rows = await user.getLikeCourses({
      // 列表页不显示正文和外键，和首页保持一致
      attributes: { exclude: ['categoryId', 'userId', 'content'] },
      // 和 /courses、/search 保持一致：卡片要显示分类和讲师
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name'] },
        { model: User, as: 'user', attributes: ['id', 'username', 'nickname', 'avatar'] },
      ],
      limit: pageSize,
      offset: (currentPage - 1) * pageSize,
      joinTableAttributes: []
    })

    // 这个列表里的课，当然全是赞过的
    // 补上 isLiked 是为了让前端复用同一套卡片组件，不用判断"这里是哪个列表"
    const courses = rows.map(item => {
      const data = item.toJSON()
      data.isLiked = true
      return data
    })

    const total = await user.countLikeCourses()

    success(res, '查询点赞课程成功。', {
      courses,
      pagination: { total, currentPage, pageSize }
    })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
