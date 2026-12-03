import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { login as loginApi } from '../api/auth'
import { getMe } from '../api/user'
import type { User } from '../types'

export const useUserStore = defineStore('user', () => {
  // 初始值从 localStorage 读，刷新不掉
  const token = ref(localStorage.getItem('token') || '')
  const user = ref<User | null>(null)

  const isLoggedIn = computed(() => !!token.value)

  async function login(loginName: string, password: string) {
    const { data } = await loginApi({ login: loginName, password })
    // 两处必须同时更新：ref 给组件读，localStorage 给刷新后恢复
    token.value = data.token
    localStorage.setItem('token', data.token)
    // 换账号时必须先清掉旧用户，否则下面 fetchMe 会因为「已有 user」直接返回
    user.value = null
    await fetchMe()
  }

  async function fetchMe() {
    // 没 token 不用查；已经有 user 也不重复请求
    if (!token.value || user.value) return
    try {
      const { data } = await getMe()
      user.value = data.user
    } catch {
      // token 过期或无效，直接清掉
      logout()
    }
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
  }

  // 改完资料后端会返回最新的 user，用它替换 store 里的旧值
  // 不替换的话，页面变了但导航栏还是旧昵称
  function setUser(value: User) {
    user.value = value
  }

  return { token, user, isLoggedIn, login, fetchMe, logout, setUser }
})
