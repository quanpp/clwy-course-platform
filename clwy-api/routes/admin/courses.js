const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { Course, Category, User, Chapter } = require('../../models');
const { NotFoundError, success, failure } = require('../../utils/response')

// 白名单过滤
function pickBody(body) {
  return {
    name: body.name,
    image: body.image,
    recommended: body.recommended,
    introductory: body.introductory,
    content: body.content,
    categoryId: body.categoryId,
    // userId: body.userId   
  }
}

// 关联查询配置：列表和详情共用，抽出来避免写两遍
// attributes 必须写！不写会把 User 的 password 密文一起返回给前端
const includeOptions = [
  { model: Category, as: 'category', attributes: ['id', 'name'] },
  { model: User, as: 'user', attributes: ['id', 'username', 'nickname', 'avatar'] }
]

// 查课程列表 GET /admin/courses?name=&currentPage=&pageSize=
router.get('/', async function (req, res) {
  try {
    const query = req.query

    const currentPage = Math.abs(Number(query.currentPage)) || 1
    const pageSize = Math.abs(Number(query.pageSize)) || 10
    const offset = (currentPage - 1) * pageSize

    const condition = {
      // 列表页不显示正文，排掉 content 能省不少传输量
      attributes: { exclude: ['categoryId', 'userId', 'content'] }, 
      include: includeOptions,
      order: [['id', 'DESC']],
      limit: pageSize,
      offset
    }

    condition.where = {}

    // 课程名模糊搜索
    if (query.name) {
      condition.where.name = { [Op.like]: `%${query.name}%` }
    }

    // 按分类筛选，后台下拉框选分类时用
    if (query.categoryId) {
      condition.where.categoryId = query.categoryId
    }

    const { count, rows } = await Course.findAndCountAll(condition)

    success(res, '查询课程列表成功。', {
      courses: rows,
      pagination: { total: count, currentPage, pageSize }
    })
  } catch (error) {
    failure(res, error)
  }
})

// 查课程详情 GET /admin/courses/:id
// 详情页要显示正文，所以这里不排除 content
router.get('/:id', async (req, res) => {
  try {
    const course = await getCourse(req)
    success(res, '查询课程详情成功。', { course })
  } catch (error) {
    failure(res, error)
  }
})

// 新增课程 POST /admin/courses
router.post('/', async (req, res) => {
  try {
    const course = await Course.create(pickBody(req.body))
    success(res, '创建课程成功。', { course }, 201)
  } catch (error) {
    failure(res, error)
  }
})

// 更新课程 PUT /admin/courses/:id
router.put('/:id', async (req, res) => {
  try {
    const course = await getCourse(req)
    await course.update(pickBody(req.body))
    success(res, '更新课程成功。', { course })
  } catch (error) {
    failure(res, error)
  }
})

// 删除课程 DELETE /admin/courses/:id
// 删除前先数一下还有没有章节，有就拒绝
router.delete('/:id', async (req, res) => {
  try {
    const course = await getCourse(req)

    const count = await Chapter.count({ where: { courseId: course.id } })
    if (count > 0) {
      return res.status(400).json({
        status: false,
        message: '该课程下还有章节，无法删除。'
      })
    }

    await course.destroy()
    success(res, '删除课程成功。')
  } catch (error) {
    failure(res, error)
  }
})

// 按 id 取课程（带关联数据）
async function getCourse(req) {
  const { id } = req.params
  const course = await Course.findByPk(id, { include: includeOptions })
  if (!course) {
    throw new NotFoundError(`ID 为 ${id} 的课程未找到`)
  }
  return course
}

module.exports = router;
