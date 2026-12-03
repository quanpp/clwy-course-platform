const express = require('express');
const router = express.Router();
const { Article } = require('../../models');
const { Op } = require('sequelize')
const { NotFoundError, success, failure } = require('../../utils/response')

// 白名单：只保留这两个字段
// 【补充】第一篇是照着课直接 Article.create(req.body) 写的，
// 这里补上和后面几个模块一致的白名单，否则用户传 id / createdAt 就能伪造数据
function pickBody(body) {
  return {
    title: body.title,
    content: body.content
  }
}


// path 和 app.js 中的 '/admin/articles' 拼接，形成 '/admin/articles' 
// 获取文章列表 GET /admin/articles?title=    Op.like模糊搜索+分页查询
router.get('/', async function (req, res) {
  try {
    const query = req.query

    // 转数字 + 防负数 + 默认值，一行做完三件事
    const currentPage = Math.abs(Number(query.currentPage)) || 1
    const pageSize = Math.abs(Number(query.pageSize)) || 10
    const offset = (currentPage - 1) * pageSize

    const condition = {
      order: [['id', 'DESC']],
      limit: pageSize,     // limit 就是 mysql 的 pageSize
      offset
    }

    if (query.title) {
      condition.where = {
        title: { [Op.like]: `%${query.title}%` }
      }
    }

    // 关键：findAndCountAll，同时拿总数和数据
    const { count, rows } = await Article.findAndCountAll(condition)

    success(res, '查询文章列表成功。',
      {
        articles: rows,
        pagination: { total: count, currentPage, pageSize }
      }
    )
  } catch (error) {
    failure(res, error)
  }
})


// 获取文章详情 GET /admin/articles/:id
router.get('/:id', async (req, res) => {
  try {
    const article = await getArticle(req);
    success(res, 
      '获取文章详情成功',
      {
        article,
      }
    )
  } catch (error) {
    failure(res, error)
  }
});

// 新增文章 POST /admin/articles
router.post('/', async (req, res) => {
  try {
    const article = await Article.create(pickBody(req.body));  // sequelize 的 create 方法，返回新增的记录，
                                                     // 相当于insert into `articles` (`title`, `content`, `createdAt`, `updatedAt`) values (?, ?, ?, ?);

    success(res, 
      '新增文章成功',
      {
        article,
      },
      201
    )
  } catch (error) {
    failure(res, error)
  }
});

// 删除文章 DELETE /admin/articles/:id
router.delete('/:id', async (req, res) => {
  try {
    const article = await getArticle(req);  // 模型的方法，根据主键查询记录，返回模型
    await article.destroy();  // sequelize 的 destroy 方法，删除记录，
                              // 相当于delete from `articles` where `id` = ?;
    success(res, 
      '删除文章成功',
      {
        article,
      }
    )
  } catch (error) {
    failure(res, error)
  }
});

// 更新文章 PUT /admin/articles/:id  ，put 用来做更新操作
router.put('/:id', async (req, res) => {
  try {
    const article = await getArticle(req);
    await article.update(pickBody(req.body));  // sequelize 的 update 方法，更新记录，
                                        // 相当于update `articles` set `title` = ?, `content` = ?, `updatedAt` = ? where `id` = ?;
    success(res, 
      '更新文章成功',
      {
        article,
      }
    )
  } catch (error) {
    failure(res, error)
  }
});

// DBY 封装与代码优化，
// 查询某篇id文章功能封装，通过 return article 返回文章实例
// 没找到文章,用catch抛出不用try里的if判断
// 请求成功和失败函数封装，分别处理成功和失败的情况
// 获取文章详情

// @param {Object} req - 请求对象
// @returns {Promise<Object>} - 文章对象
async function getArticle(req) {
  const { id } = req.params
  const article = await Article.findByPk(id)
  if (!article) {
    throw new NotFoundError(`ID 为 ${id} 的文章未找到`)
  }
  return article
}

module.exports = router;

// 表的关联，courses表有categoryid字段，用于关联categories表的id，二者相等
// 一对多关系，一个分类下可以有多个文章，用hasMany方法关联
// 一个文章只能属于一个分类，用belongsTo方法关联
// 多对多关系，一个分类下可以有多个文章，一个文章也可以属于多个分类，用belongsToMany方法关联，借助中间表article_categories
// 中间表article_categories 有article_id和category_id两个字段，分别关联articles表和categories表的id字段