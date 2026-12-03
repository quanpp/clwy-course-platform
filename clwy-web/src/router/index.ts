import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = createRouter({
  history: createWebHistory(),
  // 切页面回到顶部，不然从详情页返回还停在半截
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: '/',
      component: () => import('../layouts/DefaultLayout.vue'),
      children: [
        { path: '', name: 'home', component: () => import('../views/HomeView.vue') },
        { path: 'categories/:id', name: 'category', component: () => import('../views/CategoryView.vue') },
        { path: 'courses/:id', name: 'course', component: () => import('../views/CourseDetailView.vue') },
        {
          path: 'courses/:courseId/chapters/:id',
          name: 'chapter',
          component: () => import('../views/ChapterView.vue'),
        },
        { path: 'search', name: 'search', component: () => import('../views/SearchView.vue') },
        {
          path: 'me',
          name: 'profile',
          meta: { requiresAuth: true },
          component: () => import('../views/ProfileView.vue'),
        },
        // 通配兜底放在 children 里，404 页也能有导航栏，用户能点回去
        // 静态路由（/login）优先级高于通配，不会被它吃掉
        {
          path: ':pathMatch(.*)*',
          name: 'notFound',
          component: () => import('../views/NotFoundView.vue'),
        },
      ],
    },
    // 登录/注册不套 Layout：它们不在上面的 children 里，天生没有导航栏
    { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
    { path: '/register', name: 'register', component: () => import('../views/RegisterView.vue') },
  ],
})

// 全局前置守卫：需要登录的页面，未登录就送去登录页
// useUserStore() 必须写在函数内部——文件顶层执行时 Pinia 还没被 app.use() 装上
router.beforeEach((to) => {
  const userStore = useUserStore()
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})

export default router
