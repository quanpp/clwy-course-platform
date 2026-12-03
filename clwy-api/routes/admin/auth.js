const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User } = require('../../models');
const {
  BadRequestError,
  UnauthorizedError,
  NotFoundError,
  success,
  failure
} = require('../../utils/response')

// 后台登录 POST /admin/login
// 路由写 '/'，因为 app.js 里挂载前缀已经是 '/admin/login' 了
// 写成 '/login' 的话实际路径会变成 /admin/login/login
// 注意：这个接口不能挂认证中间件，否则没 token 就进不来，永远登不上
router.post('/', async (req, res) => {
  try {
    const { login, password } = req.body

    // 1. 必填校验
    if (!login || !password) {
      throw new BadRequestError('邮箱或用户名、密码必须填写。')
    }

    // 2. 用户名和邮箱都能登录，所以用 Op.or
    const user = await User.findOne({
      where: {
        [Op.or]: [
          { username: login },
          { email: login }
        ]
      }
    })
    if (!user) {
      throw new NotFoundError('用户不存在，无法登录。')
    }

    // 3. 密码比对只能用 compareSync，不能用 ===
    //    因为库里存的是加盐哈希，同样的密码每次加密结果都不一样
    if (!bcrypt.compareSync(password, user.password)) {
      throw new UnauthorizedError('密码错误。')
    }

    // 4. 后台只允许管理员（role = 100）登录
    if (user.role !== 100) {
      throw new UnauthorizedError('您没有权限登录管理员后台。')
    }

    // 5. 签发 token。载荷只放 userId，不要放密码、不要放整个用户对象
    const token = jwt.sign({ userId: user.id }, process.env.SECRET, {
      expiresIn: '30d'
    })

    success(res, '登录成功。', { token })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
