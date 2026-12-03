const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User } = require('../../models');
const { BadRequestError, UnauthorizedError, NotFoundError, success, failure } = require('../../utils/response')

// 前台注册 POST /auth/register
// ─────────────────────────────────────────────
// 请求头：无
// 请求体：
//   email      string  必填  邮箱，不能重复
//   username   string  必填  用户名，2-20 字符，不能重复
//   password   string  必填  至少 6 位
//   nickname   string  可选  昵称
// role 和 sex 由服务端定死，前端传了也会被丢弃
// ─────────────────────────────────────────────

// 白名单：只挑这四个字段
// role 和 sex 故意不在这里——下面硬编码成 0 和 2。
// 这是最硬的白名单：前端传 role:100 也没用，因为代码根本没读它
function pickRegisterBody(body) {
  return {
    email: body.email,
    username: body.username,
    nickname: body.nickname,
    password: body.password
  }
}

router.post('/register', async (req, res) => {
  try {
    const user = await User.create({
      ...pickRegisterBody(req.body),
      sex: 2,     // 未选择
      role: 0     // 普通用户，绝不接受前端传
    })

    // 密码在 set 里已经加密了，但密文也不该返回
    // 重点：这里不是查询，所以不能用 exclude 排除 password 字段，只能手动删除
    delete user.dataValues.password // 为什么要.dataValues.password 而不是 user.password?????

    success(res, '注册成功。', { user }, 201)
  } catch (error) {
    failure(res, error)
  }
})

// 前台登录 POST /auth/login
// ─────────────────────────────────────────────
// 请求头：无
// 请求体：
//   login     string  必填  用户名或邮箱，二选一
//   password  string  必填  密码
// 和后台登录的唯一区别：不检查 role，普通用户也能登
// ─────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { login, password } = req.body

    if (!login || !password) {
      throw new BadRequestError('账号和密码必须填写。')
    }

    const user = await User.findOne({
      where: { [Op.or]: [{ username: login }, { email: login }] }
    })
    if (!user) {
      throw new NotFoundError('用户不存在。')
    }

    if (!bcrypt.compareSync(password, user.password)) {
      throw new UnauthorizedError('密码错误。')
    }

    const token = jwt.sign({ userId: user.id }, process.env.SECRET, {
      expiresIn: '30d'
    })

    success(res, '登录成功。', { token })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
