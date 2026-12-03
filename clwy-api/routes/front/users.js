const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { User } = require('../../models');
const { BadRequestError, UnauthorizedError, NotFoundError, success, failure } = require('../../utils/response')

// ===== 白名单 =====
// 个人资料：只能改这五个，邮箱、用户名、角色、密码都不在这里改
// 用户传 id、role、createdAt 也进不来
function pickInfoBody(body) {
  return {
    nickname: body.nickname,
    company: body.company,
    introduce: body.introduce,
    avatar: body.avatar,
    sex: body.sex
  }
}

// 账号：只允许改这三个
// 注意 oldPassword 不在这里——它不是要写进数据库的字段，
// 只是用来验身份，验完就丢
function pickAccountBody(body) {
  const data = {}
  if (body.email) data.email = body.email
  if (body.username) data.username = body.username
  if (body.password) data.password = body.password
  return data
}

// 当前登录用户 GET /users/me
// 前端刷新页面后靠它恢复登录态
router.get('/me', async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password'] }
    })
    if (!user) {
      throw new NotFoundError('用户不存在。')
    }
    success(res, '查询成功。', { user })
  } catch (error) {
    failure(res, error)
  }
})

// 修改个人资料 PUT /users/info
// ─────────────────────────────────────────────
// 请求头：token
// 请求体：
//   nickname   string   可选  昵称
//   company    string   可选  公司
//   introduce  string   可选  自我介绍
//   avatar     string   可选  头像地址
//   sex        integer  可选  0 男 / 1 女 / 2 未选择
// 不允许传：email、username、password、role、id（传了会被丢弃）
// ─────────────────────────────────────────────
router.put('/info', async (req, res) => {
  try {
    const user = await User.findByPk(req.userId)
    if (!user) {
      throw new NotFoundError('用户不存在。')
    }

    await user.update(pickInfoBody(req.body))

    delete user.dataValues.password
    success(res, '更新成功。', { user })
  } catch (error) {
    failure(res, error)
  }
})

// 修改账号 PUT /users/account
// ─────────────────────────────────────────────
// 请求头：token
// 请求体：
//   oldPassword  string  必填  当前正在用的密码，用来验证身份
//   email        string  可选  新邮箱
//   username     string  可选  新用户名
//   password     string  可选  新密码，至少 6 位
// 三个"可选"都不传，就只验一次原密码，什么都不改
// ─────────────────────────────────────────────
router.put('/account', async (req, res) => {
  try {
    const user = await User.findByPk(req.userId)
    if (!user) {
      throw new NotFoundError('用户不存在。')
    }

    // oldPassword 是前端提交时传的字段名，就像 email 一样，
    // 后端用 req.body.oldPassword 读它，不需要单独"定义"。
    // 它是用户现在正在用的那个密码，用来确认"改密码的人真的是本人"
    const { oldPassword } = req.body

    if (!oldPassword) {
      throw new BadRequestError('请输入原密码。')
    }

    if (!bcrypt.compareSync(oldPassword, user.password)) {
      throw new UnauthorizedError('原密码错误。')
    }

    // 白名单只挑 email / username / password 三个
    // 没传的字段不会出现在 data 里，update 就不会动它们
    const data = pickAccountBody(req.body)

    await user.update(data)

    delete user.dataValues.password
    success(res, '账户信息已更新。', { user })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
