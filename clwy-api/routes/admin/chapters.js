const express = require('express');
const router = express.Router();
const { Chapter, Course } = require('../../models');
const { NotFoundError, success, failure } = require('../../utils/response')

// 白名单过滤
function pickBody(body) {
  return {
    name: body.name,
    content: body.content,
    video: body.video,
    rank: body.rank,
    courseId: body.courseId
  }
}

// 查章节列表 GET /admin/chapters?courseId=1
// 章节没有独立管理入口，只能从课程点进去，所以 courseId 必传
router.get('/', async function (req, res) {
  try {
    const { courseId } = req.query

    if (!courseId) {
      return res.status(400).json({
        status: false,
        message: '请选择课程。'
      })
    }

    const chapters = await Chapter.findAll({
      where: { courseId },
      // rank 相同时按 id 兜底，顺序才稳定
      order: [['rank', 'ASC'], ['id', 'ASC']]
    })

    success(res, '查询章节列表成功。', { chapters })
  } catch (error) {
    failure(res, error)
  }
})

// 查章节详情 GET /admin/chapters/:id
router.get('/:id', async (req, res) => {
  try {
    const chapter = await getChapter(req)
    success(res, '查询章节详情成功。', { chapter })
  } catch (error) {
    failure(res, error)
  }
})

// 新增章节 POST /admin/chapters
router.post('/', async (req, res) => {
  try {
    const chapter = await Chapter.create(pickBody(req.body))

    // 课程表里的 chaptersCount 要跟着加 1，否则前端一直显示"共 0 章"
    await Course.increment('chaptersCount', { where: { id: chapter.courseId } })

    success(res, '创建章节成功。', { chapter }, 201)
  } catch (error) {
    failure(res, error)
  }
})

// 更新章节 PUT /admin/chapters/:id
router.put('/:id', async (req, res) => {
  try {
    const chapter = await getChapter(req)
    // 记住原来的课程 id，因为可能被改到另一门课去
    const oldCourseId = chapter.courseId

    await chapter.update(pickBody(req.body))

    // 换了课程：旧课程 -1，新课程 +1
    // 不处理的话两门课的章节数都会算错
    if (req.body.courseId && Number(req.body.courseId) !== oldCourseId) {
      await Course.decrement('chaptersCount', { where: { id: oldCourseId } })
      await Course.increment('chaptersCount', { where: { id: chapter.courseId } })
    }

    success(res, '更新章节成功。', { chapter })
  } catch (error) {
    failure(res, error)
  }
})

// 删除章节 DELETE /admin/chapters/:id
router.delete('/:id', async (req, res) => {
  try {
    const chapter = await getChapter(req)
    const courseId = chapter.courseId

    await chapter.destroy()

    // 删完再减 1，顺序不能反——先减后删的话，删除失败数字就永久错了
    await Course.decrement('chaptersCount', { where: { id: courseId } })

    success(res, '删除章节成功。')
  } catch (error) {
    failure(res, error)
  }
})

// 按 id 取章节
async function getChapter(req) {
  const { id } = req.params
  const chapter = await Chapter.findByPk(id)
  if (!chapter) {
    throw new NotFoundError(`ID 为 ${id} 的章节未找到`)
  }
  return chapter
}

module.exports = router;
