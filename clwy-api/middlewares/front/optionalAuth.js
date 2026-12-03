const jwt = require('jsonwebtoken');

// 可选认证：带了 token 就解析出 userId，没带也放行
//
// 用在"公开接口，但登录用户能看到额外信息"的地方：
// 比如课程详情，谁都能看，但登录用户还要知道 isLiked
//
// 和 userAuth 的区别：
//   userAuth     没 token → 401（必须登录）
//   optionalAuth 没 token → next()（照样放行）
module.exports = (req, res, next) => {
  const token = req.headers.token;
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.SECRET);
    req.userId = decoded.userId;
  } catch (err) {
    // token 过期或伪造都不报错，只是当成"未登录"处理
    // 因为这是个公开接口，不能因为 token 坏了就不让看
  }

  next();
};
