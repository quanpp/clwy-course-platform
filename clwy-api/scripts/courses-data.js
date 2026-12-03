// 演示数据源：课程 + 章节
// gen-covers.js 用它生成封面，seed-demo.js 用它写库
module.exports = [
  // ===== 前端开发 =====
  {
    name: 'Vue3 从入门到实战',
    category: '前端开发',
    recommended: 1,
    introductory: 1,
    likes: 128,
    content: 'Vue3 组合式 API、组件通信、路由与 Pinia 全解析。从模板语法讲到项目实战，配套完整示例代码。',
    chapters: ['第一节 环境搭建', '第二节 模板语法', '第三节 响应式原理', '第四节 组件通信']
  },
  {
    name: 'Vue Router 与 Pinia 状态管理',
    category: '前端开发',
    recommended: 1,
    introductory: 0,
    likes: 76,
    content: '路由守卫、动态路由、嵌套路由，以及 Pinia 的 store 设计、getters、持久化方案。',
    chapters: ['第一节 路由基础', '第二节 路由守卫', '第三节 Pinia 核心概念']
  },
  {
    name: 'TypeScript 在前端项目中的实践',
    category: '前端开发',
    recommended: 0,
    introductory: 0,
    likes: 54,
    content: '从泛型到类型体操，重点讲接口定义、类型收窄、与 Vue3 的结合方式。',
    chapters: ['第一节 基础类型', '第二节 泛型与联合类型', '第三节 类型收窄']
  },
  {
    name: '前端工程化：Vite 与构建优化',
    category: '前端开发',
    recommended: 1,
    introductory: 0,
    likes: 41,
    content: 'Vite 原理、依赖预构建、代码分割、按需加载，以及打包体积优化的实际手段。',
    chapters: ['第一节 Vite 为什么快', '第二节 环境变量与多环境', '第三节 打包体积优化']
  },
  {
    name: 'CSS 布局实战：Flex 与 Grid',
    category: '前端开发',
    recommended: 0,
    introductory: 1,
    likes: 63,
    content: '用 Flex 和 Grid 实现常见页面布局：圣杯布局、卡片流、瀑布流、响应式导航。',
    chapters: ['第一节 Flex 核心概念', '第二节 Grid 网格布局', '第三节 响应式实战']
  },
  {
    name: 'JavaScript 异步编程深入',
    category: '前端开发',
    recommended: 0,
    introductory: 0,
    likes: 88,
    content: '事件循环、微任务与宏任务、Promise 实现原理、async/await 的错误处理。',
    chapters: ['第一节 事件循环', '第二节 Promise 原理', '第三节 async/await 陷阱']
  },

  // ===== 后端开发 =====
  {
    name: 'Node.js 全栈开发',
    category: '后端开发',
    recommended: 1,
    introductory: 1,
    likes: 95,
    content: 'Express + Sequelize + MySQL 搭建完整后端服务，含 JWT 认证、文件上传、接口文档。',
    chapters: ['第一节 Express 入门', '第二节 数据库建模', '第三节 接口设计', '第四节 认证与部署']
  },
  {
    name: 'Express 框架核心原理',
    category: '后端开发',
    recommended: 0,
    introductory: 0,
    likes: 37,
    content: '中间件洋葱模型、路由匹配、错误处理机制，手写一个简化版 Express。',
    chapters: ['第一节 中间件模型', '第二节 路由匹配原理']
  },
  {
    name: 'RESTful API 设计规范',
    category: '后端开发',
    recommended: 0,
    introductory: 0,
    likes: 29,
    content: '资源命名、状态码语义、分页与筛选参数、版本管理、错误响应格式统一。',
    chapters: ['第一节 资源与路径设计', '第二节 状态码怎么选', '第三节 分页与筛选']
  },
  {
    name: 'JWT 认证与权限设计',
    category: '后端开发',
    recommended: 1,
    introductory: 0,
    likes: 45,
    content: '签发与验证、载荷设计、双端鉴权（管理员/普通用户）、token 刷新与过期处理。',
    chapters: ['第一节 JWT 结构', '第二节 中间件鉴权', '第三节 权限模型设计']
  },

  // ===== 数据库 =====
  {
    name: 'MySQL 必知必会',
    category: '数据库',
    recommended: 1,
    introductory: 1,
    likes: 112,
    content: '建表规范、索引原理、多表关联、事务隔离级别、慢查询分析。',
    chapters: ['第一节 表设计与字段类型', '第二节 索引原理', '第三节 多表关联查询']
  },
  {
    name: 'Sequelize ORM 实战',
    category: '数据库',
    recommended: 0,
    introductory: 0,
    likes: 58,
    content: '模型定义、迁移与种子、关联查询 include、校验器、事务与批量操作。',
    chapters: ['第一节 模型与迁移', '第二节 关联查询', '第三节 校验与钩子']
  },
  {
    name: '数据库索引与查询优化',
    category: '数据库',
    recommended: 0,
    introductory: 0,
    likes: 34,
    content: 'B+ 树结构、联合索引最左前缀、覆盖索引、EXPLAIN 执行计划解读。',
    chapters: ['第一节 B+ 树与索引', '第二节 最左前缀原则', '第三节 EXPLAIN 实战']
  },

  // ===== 运维部署 =====
  {
    name: 'Nginx 配置与反向代理',
    category: '运维部署',
    recommended: 1,
    introductory: 0,
    likes: 52,
    content: '静态资源服务、反向代理、负载均衡、HTTPS 配置、跨域解决方案。',
    chapters: ['第一节 安装与基础配置', '第二节 反向代理实战', '第三节 HTTPS 与跨域']
  },
  {
    name: 'Docker 入门与实战',
    category: '运维部署',
    recommended: 0,
    introductory: 1,
    likes: 67,
    content: '镜像与容器、Dockerfile 编写、docker-compose 编排、数据卷与网络。',
    chapters: ['第一节 镜像与容器', '第二节 Dockerfile', '第三节 compose 编排']
  },
  {
    name: 'Linux 服务器基础',
    category: '运维部署',
    recommended: 0,
    introductory: 1,
    likes: 39,
    content: '常用命令、文件权限、进程管理、SSH 免密登录、防火墙配置。',
    chapters: ['第一节 常用命令', '第二节 权限与用户', '第三节 进程与服务']
  },

  // ===== 项目实战 =====
  {
    name: '从零做一个在线课程平台',
    category: '项目实战',
    recommended: 1,
    introductory: 0,
    likes: 143,
    content: '需求拆解、数据库设计、接口开发、前端对接、部署上线，完整走一遍产品流程。',
    chapters: ['第一节 需求与建表', '第二节 后台接口', '第三节 前台接口', '第四节 部署上线']
  },
  {
    name: '个人博客系统开发',
    category: '项目实战',
    recommended: 0,
    introductory: 0,
    likes: 61,
    content: '文章管理、分类标签、Markdown 渲染、评论系统、SEO 优化。',
    chapters: ['第一节 内容模型设计', '第二节 后台管理', '第三节 前台展示']
  },
  {
    name: '网易云音乐 Web 版复刻',
    category: '项目实战',
    recommended: 1,
    introductory: 0,
    likes: 97,
    content: 'Vue3 实现播放器、歌单、歌词滚动、全局播放状态管理，重点练前端交互。',
    chapters: ['第一节 播放器核心', '第二节 歌词同步', '第三节 状态管理']
  },

  // ===== 移动开发 =====
  {
    name: '响应式布局与移动端适配',
    category: '移动开发',
    recommended: 0,
    introductory: 1,
    likes: 43,
    content: 'viewport 原理、rem 与 vw 方案、1px 边框问题、移动端手势与滚动。',
    chapters: ['第一节 viewport 与 rem', '第二节 移动端常见问题']
  }
];
