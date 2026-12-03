const express = require('express');
const router = express.Router();
const { Setting } = require('../../models');
const { NotFoundError, success, failure } = require('../../utils/response')

// 白名单过滤
function pickBody(body) {
  return {
    name: body.name,
    logo: body.logo,
    copyright: body.copyright,
    icp: body.icp
  }
}

// 查系统设置 GET /admin/settings
// 全表只有一条记录，所以路由里没有 :id
router.get('/', async (req, res) => {
  try {
    const setting = await getSetting()
    success(res, '查询系统设置成功。', { setting })
  } catch (error) {
    failure(res, error)
  }
})

// 更新系统设置 PUT /admin/settings
router.put('/', async (req, res) => {
  try {
    const setting = await getSetting()
    await setting.update(pickBody(req.body))
    success(res, '更新系统设置成功。', { setting })
  } catch (error) {
    failure(res, error)
  }
})

// 取那唯一一条
// 用 findOne() 而不是 findByPk(1)：语义是"就这一条"，
// 而且种子重灌后 id 可能不是 1
async function getSetting() {
  const setting = await Setting.findOne()
  if (!setting) {
    throw new NotFoundError('初始设置未找到，请先运行种子文件。')
  }
  return setting
}

module.exports = router;
