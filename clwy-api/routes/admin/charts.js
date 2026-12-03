const express = require('express');
const router = express.Router();
const { sequelize, User } = require('../../models');
const { success, failure } = require('../../utils/response')

// 用户性别分布（饼图） GET /admin/charts/sex
// 取值固定只有 0/1/2 三种，所以不分组，直接查三次
// 三次查询看起来笨，但结果确定、代码好读，比写 GROUP BY 再映射回去简单
router.get('/sex', async (req, res) => {
  try {
    const male = await User.count({ where: { sex: 0 } })
    const female = await User.count({ where: { sex: 1 } })
    const unknown = await User.count({ where: { sex: 2 } })

    success(res, '查询用户性别成功。', {
      data: [
        { value: male, name: '男性' },
        { value: female, name: '女性' },
        { value: unknown, name: '未选择' }
      ]
    })
  } catch (error) {
    failure(res, error)
  }
})

// 每月注册人数（折线图） GET /admin/charts/user
// createdAt 带着日时分秒，要先格式化成 %Y-%m 才能按月分组
// 这种分组聚合用 Sequelize 的 group 选项写出来又长又难读，直接写 SQL 更清楚
router.get('/user', async (req, res) => {
  try {
    // ⚠️ Sequelize v6 的 query 返回的是 [rows, metadata] 数组，必须解构。
    // 直接写 const result = await sequelize.query(...) 再 result.map 会报
    // result.map is not a function —— 那是 v5 的写法。
    const [rows] = await sequelize.query(`
      SELECT DATE_FORMAT(\`createdAt\`, '%Y-%m') AS \`month\`,
             COUNT(*) AS \`value\`
      FROM \`Users\`
      GROUP BY \`month\`
      ORDER BY \`month\` ASC;
    `)

    success(res, '查询每月用户数量成功。', {
      data: {
        months: rows.map(item => item.month),
        values: rows.map(item => item.value)
      }
    })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
