const jwt = require('jsonwebtoken');
const { UnauthorizedError } = require('../../utils/response');

// 前台认证中间件：只验 token，不查库、不判角色
// 和 adminAuth 的区别就一行——这里不检查 user.role
// 普通用户浏览、点赞都走这里，管理员也是普通用户，一样能进
module.exports = (req, res, next) => {
  try {
    const token = req.headers.token;
    if (!token) {
      throw new UnauthorizedError('当前接口需要登录才能访问。');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new UnauthorizedError('Token 已过期，请重新登录。');
      }
      throw new UnauthorizedError('Token 无效。');
    }

    // 只把 userId 挂上去，不查库
    // 前台请求量大，每个请求都查一次用户表没必要
    req.userId = decoded.userId;
    next();
  } catch (error) {
    next(error);
  }
};
