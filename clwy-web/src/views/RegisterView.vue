<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { register } from '../api/auth'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const email = ref('')
const username = ref('')
const password = ref('')
const nickname = ref('')
const loading = ref(false)
const error = ref('')

async function onSubmit() {
  error.value = ''
  if (!email.value || !username.value || !password.value) {
    error.value = '邮箱、用户名、密码必须填写'
    return
  }
  if (password.value.length < 6) {
    error.value = '密码至少 6 位'
    return
  }

  loading.value = true
  try {
    // nickname 空字符串要转成 undefined，不然会存一个空昵称进库
    await register({
      email: email.value,
      username: username.value,
      password: password.value,
      nickname: nickname.value || undefined,
    })
    // 注册接口只返回 user，不返回 token，所以再登一次
    await userStore.login(username.value, password.value)
    router.replace('/')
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
      <h1 class="title">注册</h1>
      <input v-model="email" class="input" type="email" placeholder="邮箱" />
      <input v-model="username" class="input" placeholder="用户名（2-20 字符）" />
      <input v-model="password" class="input" type="password" placeholder="密码（至少 6 位）" />
      <input v-model="nickname" class="input" placeholder="昵称（可选）" />
      <p v-if="error" class="error">{{ error }}</p>
      <button class="btn" :disabled="loading">{{ loading ? '注册中…' : '注册' }}</button>
      <RouterLink to="/login" class="link">已有账号？去登录</RouterLink>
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
