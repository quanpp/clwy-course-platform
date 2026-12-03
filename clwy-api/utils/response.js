class NotFoundError extends Error {
  constructor(message) {
    super(message)                  // 交给父类保存 message
    this.name = 'NotFoundError'     // 改名字，后面靠它区分，不同的名字返回不同的状态码，默认 500
  }
}

// 参数错误 → 400。比如登录时账号密码没填
class BadRequestError extends Error {
  constructor(message) {
    super(message)
    this.name = 'BadRequestError'
  }
}

// 未认证 → 401。没带 token、token 过期、密码错误、权限不够
class UnauthorizedError extends Error {
  constructor(message) {
    super(message)
    this.name = 'UnauthorizedError'
  }
}

// 成功响应
// @param {Object} res - 响应对象, 只有通过 res.json 方法才能发送 JSON 数据响应
// @param {string} message - 消息
// @param {Object} data - 数据
// @param {number} code - 状态码
// @returns {void}
function success(res, message, data = {}, code = 200) {
  res.status(code).json({
    status: true,
    message,
    data
  })
}

// 失败响应
// @param {Object} res - 响应对象
// @param {Error} error - 错误对象
// @returns {void}
function failure(res, error) {
  // 1. 表单验证错误 → 400
  if (error.name === 'SequelizeValidationError') {
    const errors = error.errors.map(item => item.message)
    return res.status(400).json({
      status: false,
      message: '请求参数错误。',
      errors
    })
  }

  // 2. 唯一约束冲突 → 400
  // 【扩展】课程里没写这段。唯一性交给数据库唯一索引，这里只负责翻译成友好提示。
  // 比起在模型里写 isUnique 校验器，这个方案不会在"更新时没改名"的情况下误判。
  if (error.name === 'SequelizeUniqueConstraintError') {
    const field = Object.keys(error.fields || {})[0]
    const labelMap = {
      name: '名称',
      email: '邮箱',
      username: '用户名'
    }
    return res.status(400).json({
      status: false,
      message: `${labelMap[field] || field}已存在，请更换。`
    })
  }

  // 3. 参数错误 → 400
  if (error.name === 'BadRequestError') {
    return res.status(400).json({
      status: false,
      message: error.message
    })
  }

  // 3.5 上传错误 → 400
  // multer 的错不是我们自己抛的，name 是 MulterError，要单独翻译
  if (error.name === 'MulterError') {
    const messages = {
      LIMIT_FILE_SIZE: '文件太大，最大 5MB。',
      LIMIT_UNEXPECTED_FILE: '表单字段名必须是 file。',
      LIMIT_FILE_COUNT: '一次只能上传一个文件。'
    }
    return res.status(400).json({
      status: false,
      message: messages[error.code] || `上传失败：${error.message}`
    })
  }

  // 4. 未认证 / 无权限 → 401
  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      status: false,
      message: error.message
    })
  }

  // 5. 资源未找到 → 404
  if (error.name === 'NotFoundError') {
    return res.status(404).json({
      status: false,
      message: error.message
    })
  }

  // 6. 其余一律 500
  res.status(500).json({
    status: false,
    message: '服务器错误。'
  })
}

module.exports = {
  NotFoundError,
  BadRequestError,
  UnauthorizedError,
  success,
  failure
}