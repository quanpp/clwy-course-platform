const express = require('express');
const router = express.Router();
const { Category, Course } = require('../../models');
const { NotFoundError, success, failure } = require('../../utils/response')

// 白名单过滤：只保留需要的字段，用户多传的一律丢弃
// 不写这个的话，用户传个 id 就能指定主键
function pickBody(body) {
  return {
    name: body.name,
    rank: body.rank
  }
}

// 查分类列表 GET /admin/categories
// 分类按 rank 升序；rank 相同时按 id 兜底，保证顺序稳定
router.get('/', async function (req, res) {
  try {
    const categories = await Category.findAll({
      order: [['rank', 'ASC'], ['id', 'ASC']]
    })

    success(res, '查询分类列表成功。', { categories })
  } catch (error) {
    failure(res, error)
  }
})

// 查分类详情 GET /admin/categories/:id
router.get('/:id', async (req, res) => {
  try {
    const category = await getCategory(req)
    success(res, '查询分类详情成功。', { category })
  } catch (error) {
    failure(res, error)
  }
})

// 新增分类 POST /admin/categories
router.post('/', async (req, res) => {
  try {
    const category = await Category.create(pickBody(req.body))
    success(res, '创建分类成功。', { category }, 201)
  } catch (error) {
    failure(res, error)
  }
})

// 更新分类 PUT /admin/categories/:id
router.put('/:id', async (req, res) => {
  try {
    const category = await getCategory(req)
    await category.update(pickBody(req.body))
    success(res, '更新分类成功。', { category })
  } catch (error) {
    failure(res, error)
  }
})

// 删除分类 DELETE /admin/categories/:id
// 删除前先数一下这个分类下还有没有课程，有就拒绝，避免留下"孤儿课程"
router.delete('/:id', async (req, res) => {
  try {
    const category = await getCategory(req)

    const count = await Course.count({ where: { categoryId: category.id } })
    if (count > 0) {
      return res.status(400).json({
        status: false,
        message: '该分类下存在课程，不能删除。'
      })
    }

    await category.destroy()
    success(res, '删除分类成功。')
  } catch (error) {
    failure(res, error)
  }
})

// 按 id 取分类，取不到就抛异常，交给 failure 统一处理
// 注意：这个函数和路由在同一个文件里，不需要 module.exports
async function getCategory(req) {
  const { id } = req.params
  const category = await Category.findByPk(id)
  if (!category) {
    throw new NotFoundError(`ID 为 ${id} 的分类未找到`)
  }
  return category
}

module.exports = router;
