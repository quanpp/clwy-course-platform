<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { getCategories } from '../api/category'
import { useUserStore } from '../stores/user'
import type { Category } from '../types'

const router = useRouter()
const userStore = useUserStore()

const categories = ref<Category[]>([])

onMounted(async () => {
  // 刷新页面后把用户信息捞回来（token 还在，但 user 是空的）
  userStore.fetchMe()

  try {
    const { data } = await getCategories()
    categories.value = data.categories
  } catch {
    // 导航加载失败不阻塞页面，静默处理
  }
})

function onLogout() {
  userStore.logout()
  router.push('/')
}
</script>

<template>
  <header class="nav">
    <div class="navBar">
    <RouterLink to="/" class="logo">长乐未央</RouterLink>

    <nav class="links">
      <RouterLink to="/" class="home">首页</RouterLink>
      <RouterLink v-for="c in categories" :key="c.id" :to="`/categories/${c.id}`">
        {{ c.name }}
      </RouterLink>
    </nav>

    <div class="actions">
      <RouterLink to="/search">搜索</RouterLink>
      <template v-if="userStore.isLoggedIn">
        <RouterLink to="/me">
          {{ userStore.user?.nickname || userStore.user?.username || '我的' }}
        </RouterLink>
        <button class="logout" @click="onLogout">退出</button>
      </template>
      <RouterLink v-else to="/login">登录</RouterLink>
    </div>
    </div>
  </header>

  <main class="main">
    <RouterView />
  </main>

  <footer class="footer">© 2026 长乐未央 · 在线课程平台</footer>
</template>

<style scoped>
.nav {
  background: #fff;
  border-bottom: 1px solid #eee;
}

.navBar {
  display: flex;
  align-items: center;
  gap: 32px;
  height: 60px;
  padding: 0 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.logo {
  flex-shrink: 0;
  font-size: 20px;
  font-weight: 600;
  color: #333;
  text-decoration: none;
}

/* flex: 1 吃掉中间的剩余空间，把 .actions 顶到最右边 */
.links {
  margin-left: 40px;
  flex: 1;
  min-width: 0; /* 不加这行，overflow-x 不生效，整个导航会被撑宽 */
  display: flex;
  gap: 48px;
  overflow-x: auto;
  white-space: nowrap;
}

.actions {
  flex-shrink: 0;
  display: flex;
  gap: 20px;
}

.links a,
.actions a {
  color: #666;
  text-decoration: none;
}

/* 昵称可能很长，不限制会把导航挤变形 */
.actions a {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 首页必须用 exact-active：'/' 是所有路由的祖先，
   用 router-link-active 会让「首页」在任何页面都高亮 */
.links a.home.router-link-exact-active {
  color: #1e80ff;
}

.links a:not(.home).router-link-active {
  color: #1e80ff;
}

/* 按钮和链接视觉一致，不然 .actions 里会显得突兀 */
.logout {
  border: none;
  background: none;
  padding: 0;
  color: #666;
  font-size: inherit;
  cursor: pointer;
}

.main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  min-height: calc(100vh - 60px - 73px);
}

.footer {
  padding: 24px;
  text-align: center;
  color: #999;
  font-size: 14px;
  background: #fff;
  border-top: 1px solid #eee;
}
</style>
