const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { BadRequestError, success, failure } = require('../../utils/response')

// 上传目录：public/uploads，Nginx / express.static 直接能访问
const uploadDir = path.join(__dirname, '../../public/uploads')
// 目录不存在就建，否则 multer 写文件会报 ENOENT
fs.mkdirSync(uploadDir, { recursive: true })

const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.gif', '.webp']

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  // 文件名不能用 originalname，中文和重名都会出问题
  // 时间戳 + 随机串，保证唯一
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`)
  }
})

const upload = multer({
  storage,
  // 限制 5MB，不限制的话别人传个 1G 视频就把磁盘塞满了
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    if (!ALLOWED_EXT.includes(ext)) {
      return cb(new BadRequestError(`只允许上传 ${ALLOWED_EXT.join(' / ')} 图片。`))
    }
    cb(null, true)
  }
})

// 上传图片 POST /upload
// ─────────────────────────────────────────────
// 请求头：token
// 请求体：multipart/form-data
//   file  文件  必填  单张图片，≤5MB
// 返回：{ url } 可直接存到 course.image / user.avatar
// ─────────────────────────────────────────────
router.post('/', (req, res) => {
  // multer 的错误要自己接，否则会变成未捕获异常
  upload.single('file')(req, res, (err) => {
    if (err) return failure(res, err)
    if (!req.file) return failure(res, new BadRequestError('请选择要上传的文件。'))

    const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
    success(res, '上传成功。', { url }, 201)
  })
})

module.exports = router;
