<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const loginName = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function onSubmit() {
  error.value = ''
  if (!loginName.value || !password.value) {
    error.value = '账号和密码必须填写'
    return
  }

  loading.value = true
  try {
    await userStore.login(loginName.value, password.value)
    // 登录成功回到来源页，没有就回首页
    const redirect = route.query.redirect
    router.replace(typeof redirect === 'string' ? redirect : '/')
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page">
    <form class="card" @submit.prevent="onSubmit">
      <h1 class="title">登录</h1>
      <input v-model="loginName" class="input" placeholder="用户名或邮箱" autocomplete="username" />
      <input
        v-model="password"
        class="input"
        type="password"
        placeholder="密码"
        autocomplete="current-password"
      />
      <p v-if="error" class="error">{{ error }}</p>
      <button class="btn" :disabled="loading">{{ loading ? '登录中…' : '登录' }}</button>
      <RouterLink to="/register" class="link">还没有账号？去注册</RouterLink>
    </form>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #f5f7fa;
}

.card {
  width: 340px;
  padding: 32px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.title {
  font-size: 22px;
  text-align: center;
  margin-bottom: 8px;
}

.input {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  outline: none;
}

.input:focus {
  border-color: #1e80ff;
}

.btn {
  height: 40px;
  border: none;
  border-radius: 4px;
  background: #1e80ff;
  color: #fff;
  font-size: 15px;
  cursor: pointer;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  font-size: 13px;
  color: #e74c3c;
}

.link {
  font-size: 13px;
  color: #1e80ff;
  text-align: center;
  text-decoration: none;
}
</style>
