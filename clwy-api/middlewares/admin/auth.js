const jwt = require('jsonwebtoken');
const { User } = require('../../models');
const { UnauthorizedError } = require('../../utils/response');

// 后台认证中间件：挂在所有 /admin/* 路由前面（登录接口除外）
// ⚠️ 必须用 try/catch 包住并交给 next(err)。
// Express 4 不会捕获 async 函数里的 reject，直接 throw 会让请求一直挂起。
module.exports = async (req, res, next) => {
  try {
    // 1. 取 token。前端约定放在请求头 token 里
    const token = req.headers.token;
    if (!token) {
      throw new UnauthorizedError('未提供 Token，请先登录。');
    }

    // 2. 验签。verify 会同时检查签名和过期时间
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.SECRET);
    } catch (err) {
      // 过期和伪造要分开提示，否则用户不知道该重新登录还是该怀疑被攻击
      if (err.name === 'TokenExpiredError') {
        throw new UnauthorizedError('Token 已过期，请重新登录。');
      }
      throw new UnauthorizedError('Token 无效。');
    }

    // 3. 查用户。光有合法 token 不够，用户可能已被删除或降权
    const user = await User.findByPk(decoded.userId);
    if (!user || user.role !== 100) {
      throw new UnauthorizedError('无权访问后台接口。');
    }

    // 4. 挂到 req 上，后面的路由能拿到当前登录用户
    // 创建课程时 userId 就从这里取，不再信任前端传的值
    req.user = user;
    next();
  } catch (error) {
    next(error);   // 交给 app.js 最后的错误处理中间件
  }
};
