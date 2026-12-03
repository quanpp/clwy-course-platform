const express = require('express');
const router = express.Router();
const { Chapter, Course, User } = require('../../models');
const { NotFoundError, success, failure } = require('../../utils/response')

// 章节详情 GET /chapters/:id
// ─────────────────────────────────────────────
// 请求头：无
// 路径参数：id  章节 id
// 返回：
//   chapter       本章（含所属课程、讲师）
//   chapters      同课程的全部章节（左侧目录）
//   prev / next   上一章 / 下一章，没有就是 null
// ─────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const chapter = await Chapter.findByPk(req.params.id, {
      include: [
        {
          model: Course,
          as: 'course',
          attributes: ['id', 'name'],
          include: [
            { model: User, as: 'user', attributes: ['id', 'username', 'nickname', 'avatar'] }
          ]
        }
      ]
    })

    if (!chapter) {
      throw new NotFoundError(`ID 为 ${req.params.id} 的章节未找到`)
    }

    // 同一门课的章节目录，排序规则和课程详情保持一致
    const chapters = await Chapter.findAll({
      where: { courseId: chapter.courseId },
      attributes: ['id', 'name', 'rank'],
      order: [['rank', 'ASC'], ['id', 'ASC']]
    })

    // 找当前章在目录里的位置，取前后两个
    // 用 findIndex 而不是 id 加减，因为 id 可能不连续（删过章节）
    const index = chapters.findIndex(item => item.id === chapter.id)
    const prev = index > 0 ? chapters[index - 1] : null
    const next = index < chapters.length - 1 ? chapters[index + 1] : null

    success(res, '查询章节详情成功。', { chapter, chapters, prev, next })
  } catch (error) {
    failure(res, error)
  }
})

module.exports = router;
