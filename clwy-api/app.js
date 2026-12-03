// 必须在第一行：后面所有 process.env.XXX 都依赖它
require('dotenv').config();

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');

const { failure } = require('./utils/response');
const adminAuth = require('./middlewares/admin/auth');
const userAuth = require('./middlewares/front/auth');
const optionalAuth = require('./middlewares/front/optionalAuth');

// 前台路由文件
const frontIndexRouter = require('./routes/front/index');
const frontCategoriesRouter = require('./routes/front/categories');
const frontCoursesRouter = require('./routes/front/courses');
const frontChaptersRouter = require('./routes/front/chapters');
const frontSettingsRouter = require('./routes/front/settings');
const frontSearchRouter = require('./routes/front/search');
const frontAuthRouter = require('./routes/front/auth');
const frontUsersRouter = require('./routes/front/users');
const frontLikesRouter = require('./routes/front/likes');

// 后台路由文件
const adminAuthRouter = require('./routes/admin/auth');
const adminArticlesRouter = require('./routes/admin/articles');
const adminCategoriesRouter = require('./routes/admin/categories');
const adminCoursesRouter = require('./routes/admin/courses');
const adminChaptersRouter = require('./routes/admin/chapters');
const adminSettingsRouter = require('./routes/admin/settings');
const adminUsersRouter = require('./routes/admin/users');
const adminChartsRouter = require('./routes/admin/charts');
const adminUploadRouter = require('./routes/admin/upload');

const app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ===== 前台：公开接口，不挂中间件 =====
// 这三个挂 optionalAuth：不登录也能看，登录了多返回一个 isLiked
app.use('/', optionalAuth, frontIndexRouter);
app.use('/courses', optionalAuth, frontCoursesRouter);
app.use('/search', optionalAuth, frontSearchRouter);
app.use('/categories', frontCategoriesRouter);
app.use('/chapters', frontChaptersRouter);
app.use('/settings', frontSettingsRouter);
app.use('/auth', frontAuthRouter);

// ===== 前台：需要登录，但不限角色 =====
app.use('/users', userAuth, frontUsersRouter);
app.use('/likes', userAuth, frontLikesRouter);
// 上传头像 / 课程封面，登录就能传
app.use('/upload', userAuth, adminUploadRouter);

// ===== 后台：登录接口不挂中间件 =====
// 挂了会死循环：没 token → 401 → 去登录 → 登录又要 token
app.use('/admin/login', adminAuthRouter);

// ===== 后台：其余接口必须管理员 =====
// /admin 这个前缀本身就是权限声明，不是普通用户接口
app.use('/admin/articles', adminAuth, adminArticlesRouter);
app.use('/admin/categories', adminAuth, adminCategoriesRouter);
app.use('/admin/courses', adminAuth, adminCoursesRouter);
app.use('/admin/chapters', adminAuth, adminChaptersRouter);
app.use('/admin/settings', adminAuth, adminSettingsRouter);
app.use('/admin/users', adminAuth, adminUsersRouter);
app.use('/admin/charts', adminAuth, adminChartsRouter);

// 错误处理中间件：必须四个参数，必须放在所有路由之后
// 少一个参数 Express 就不认，会直接跳过
app.use((err, req, res, next) => {
  failure(res, err);
});

module.exports = app;
