const express = require('express');
const router = express.Router();
const { Category } = require('../../models');
const { success, failure } = require('../../utils/response')

// 前台分类列表 GET /categories
// 只返回 id 和 name，前台只需要这两个字段做导航
router.get('/', async (req, res) => {
  try {
    const categories = await Category.findAll({
      attributes: ['id', 'name'],
      order: [['rank', 'ASC'], ['id', 'ASC']]
    })
    success(res, '查询分类列表成功。', { categories })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
