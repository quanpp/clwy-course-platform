# 长乐未央 · 在线课程平台

一个完整的前后端分离课程平台：用户可以浏览分类、搜索课程、阅读章节、点赞收藏，注册登录后可以维护个人资料。

后端提供 14 个前台接口（另有 13 个后台管理接口），前端覆盖了从首页到个人中心的全部页面。

## 技术栈

**前端**

- Vue 3（`<script setup>` + Composition API）
- TypeScript
- Vite
- Vue Router（嵌套路由、懒加载、路由守卫）
- Pinia（setup 语法）
- axios（统一封装 + 拦截器）

**后端**

- Express
- Sequelize（模型 / 迁移 / 种子数据）
- MySQL 8（Docker 运行）
- JWT 认证

## 功能

| 模块 | 内容 |
| --- | --- |
| 首页 | 推荐 / 热门 / 入门三块课程 |
| 分类 | 按分类浏览课程，分页 |
| 课程详情 | 封面、讲师、简介、章节目录、点赞 |
| 章节 | 正文 + 目录高亮 + 上一章 / 下一章 |
| 搜索 | 关键词搜索，结果分页，条件写在 URL |
| 账号 | 注册、登录、退出、刷新保持登录态 |
| 个人中心 | 资料编辑、账号安全（改用户名 / 邮箱 / 密码）、我赞过的课程 |

## 目录结构

```
clwy/
├── clwy-api/                 后端
│   ├── models/               Sequelize 模型
│   ├── migrations/           建表迁移
│   ├── seeders/              种子数据
│   ├── routes/front/         前台接口
│   ├── routes/admin/         后台接口
│   ├── middlewares/          鉴权中间件
│   └── openapi.json          接口文档
│
├── clwy-web/                 前端
│   └── src/
│       ├── api/              接口层，一个业务模块一个文件
│       ├── components/       通用组件（课程卡片、分页）
│       ├── layouts/          布局
│       ├── router/           路由表 + 全局守卫
│       ├── stores/           Pinia
│       ├── types/            接口类型定义
│       ├── utils/            工具函数
│       └── views/            页面
│
├── 接口清单.md                前端用到的接口与返回类型对照
└── 部署说明.md                nginx 部署配置与上线检查清单
```

## 本地运行

### 1. 启动后端

```bash
cd clwy-api

# 启动 MySQL（首次会自动初始化）
docker compose up -d

npm install

# 建表 + 灌演示数据
npx sequelize-cli db:migrate
npx sequelize-cli db:seed:all

npm start
```

后端跑在 `http://localhost:3002`。

> 需要先复制 `.env.example` 为 `.env`，并填一个自己的 `SECRET`。

### 2. 启动前端

```bash
cd clwy-web
npm install
npm run dev
```

打开 `http://localhost:5173`。

**测试账号**：`zhangsan` / `123123`

## 几个实现上的选择

**开发用 Vite 代理，不用 CORS**
浏览器请求 `localhost:5173/api/xxx`，同源，不触发预检；Vite 转发给 3002 并去掉 `/api` 前缀。生产环境换成 nginx 的 `proxy_pass`，行为一致。

**`/api` 前缀的作用是命名空间隔离**
前端页面路由有 `/courses/:id`，接口也有 `/courses`。加前缀后两者永远不会撞车，页面刷新不会变成 JSON。

**token 存两份**
Pinia 里存 `ref`（响应式，组件能读到变化），localStorage 里存字符串（刷新后恢复）。请求拦截器读 localStorage 自动带 `token` 头。

**401 拦截器有例外**
带 token 被拒才清 token 跳登录；登录接口本身失败也是 401，不加判断会死循环；改密码时「原密码错误」也是 401，那是业务校验，不该把用户踢下线。

**错误文案优先取 `errors[0]`**
后端表单校验失败返回 `{ message: '请求参数错误。', errors: ['用户名已存在，请更换。'] }`，真正有用的在数组里。

**图片地址渲染时剥掉域名**
数据库里存的是 `http://localhost:3002/covers/xxx.svg` 绝对地址，直接渲染等于把环境写死。统一去掉协议和主机，交给代理处理。

**分页状态放 URL**
`?page=2` 而不是组件内的 `ref`。刷新、分享、浏览器后退都能还原。

## 接口文档

- 完整契约见 `clwy-api/openapi.json`
- 前端实际用到的 14 个接口见 [接口清单.md](./接口清单.md)

## 部署

见 [部署说明.md](./部署说明.md)。
