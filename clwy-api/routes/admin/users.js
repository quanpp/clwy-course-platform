const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { User } = require('../../models');
const { NotFoundError, success, failure } = require('../../utils/response')

// 白名单：只保留这九个字段，多传的一律丢弃
// 不写的话，用户传个 id 就能指定主键，传个 createdAt 就能伪造创建时间
function pickBody(body) {
  return {
    email: body.email,
    username: body.username,
    password: body.password,
    nickname: body.nickname,
    avatar: body.avatar,
    sex: body.sex,
    company: body.company,
    introduce: body.introduce,
    role: body.role
  }
}

// 按 id 取用户，永远不带密码
async function getUser(req) {
  const { id } = req.params
  const user = await User.findByPk(id, {
    attributes: { exclude: ['password'] }
  })
  if (!user) {
    throw new NotFoundError(`ID 为 ${id} 的用户未找到`)
  }
  return user
}

// 查列表 GET /admin/users
// email / username 精确匹配，nickname 模糊匹配
router.get('/', async (req, res) => {
  try {
    const { email, username, nickname, role, currentPage, pageSize } = req.query
    const page = Math.abs(Number(currentPage)) || 1
    const size = Math.abs(Number(pageSize)) || 10

    const condition = {
      attributes: { exclude: ['password'] },
      order: [['id', 'DESC']],
      limit: size,
      offset: (page - 1) * size,
      where: {}
    }

    if (email) condition.where.email = { [Op.eq]: email }
    if (username) condition.where.username = { [Op.eq]: username }
    if (nickname) condition.where.nickname = { [Op.like]: `%${nickname}%` }
    if (role !== undefined && role !== '') condition.where.role = { [Op.eq]: role }

    const { count, rows } = await User.findAndCountAll(condition)

    success(res, '查询用户列表成功。', {
      users: rows,
      pagination: { total: count, currentPage: page, pageSize: size }
    })
  } catch (error) {
    failure(res, error)
  }
})

// 查详情 GET /admin/users/:id
router.get('/:id', async (req, res) => {
  try {
    const user = await getUser(req)
    success(res, '查询用户详情成功。', { user })
  } catch (error) {
    failure(res, error)
  }
})

// 新增 POST /admin/users
router.post('/', async (req, res) => {
  try {
    const user = await User.create(pickBody(req.body))
    // 密码在 set 里已经加密了，但密文也不该返回给前端
    delete user.dataValues.password
    success(res, '创建用户成功。', { user }, 201)
  } catch (error) {
    failure(res, error)
  }
})

// 更新 PUT /admin/users/:id
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id)
    if (!user) {
      throw new NotFoundError(`ID 为 ${req.params.id} 的用户未找到`)
    }
    await user.update(pickBody(req.body))
    delete user.dataValues.password
    success(res, '更新用户成功。', { user })
  } catch (error) {
    failure(res, error)
  }
})

// 删除：故意不写。
// 用户身上挂着课程和点赞，真删会留下一堆孤儿记录。
// 要"停用"就加个 status 字段，用 PUT 改状态。

module.exports = router;
