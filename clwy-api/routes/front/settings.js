const express = require('express');
const router = express.Router();
const { Setting } = require('../../models');
const { NotFoundError, success, failure } = require('../../utils/response')

// 前台站点设置 GET /settings
// 页脚要用：站点名、logo、版权、备案号
router.get('/', async (req, res) => {
  try {
    const setting = await Setting.findOne()
    if (!setting) {
      throw new NotFoundError('站点设置未找到。')
    }
    success(res, '查询系统信息成功。', { setting })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
