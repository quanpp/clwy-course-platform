// src/api/index.ts 是项目统一的请求工具封装，负责统一 基地址baseURL、超时时间、请求拦截器、响应拦截器等

import axios from 'axios'
import type { ApiResponse } from '../types'

const instance = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// 每次请求自动带上 token（没登录就没有，公开接口照常）
instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.set('token', token)
  return config
})

instance.interceptors.response.use(
  (res) => res,
  (err) => {
    // 401 = token 无效或过期。
    // 必须加「本来就有 token」这个条件：登录失败也是 401，
    // 不加判断会变成「登录失败 → 跳登录页 → 再失败」的死循环。
    //
    // 改密码时「原密码错误」后端也返回 401，但那是业务校验失败，
    // 不该把用户踢下线，所以这个接口单独排除，交给页面显示错误。
    const isPasswordCheck = err.config?.url?.includes('/users/account')

    if (err.response?.status === 401 && localStorage.getItem('token') && !isPasswordCheck) {
      localStorage.removeItem('token')
      // 用 window.location 而不是 router：避免 http → router → store → api → http 的循环依赖
      const current = window.location.pathname + window.location.search
      window.location.href = `/login?redirect=${encodeURIComponent(current)}`
    }

    // 后端的表单校验错误长这样：
    // { status: false, message: '请求参数错误。', errors: ['用户名已存在，请更换。'] }
    // 真正有用的文案在 errors[0]，message 只是笼统的分类，所以要优先取 errors
    const data = err.response?.data
    const message = data?.errors?.[0] || data?.message || '网络异常，请稍后再试'
    return Promise.reject(new Error(message))
  },
)

// 只在这里处理「后端包了一层 data」的事，业务代码不用再写 res.data.data
const http = {
  get<T>(url: string, params?: Record<string, unknown>) {
    return instance.get<ApiResponse<T>>(url, { params }).then((res) => res.data)
  },
  post<T>(url: string, data?: unknown) {
    return instance.post<ApiResponse<T>>(url, data).then((res) => res.data)
  },
  put<T>(url: string, data?: unknown) {
    return instance.put<ApiResponse<T>>(url, data).then((res) => res.data)
  },
  delete<T>(url: string) {
    return instance.delete<ApiResponse<T>>(url).then((res) => res.data)
  },
}

export default http
