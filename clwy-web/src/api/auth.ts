import http from './http'
import type { LoginData, UserData } from '../types'

// 参数对象用 type 不用 interface（笔记第 15 条：interface 没有隐式索引签名）
export type LoginBody = {
  login: string // 用户名或邮箱，二选一
  password: string
}

// POST /auth/login → { token }
export function login(body: LoginBody) {
  return http.post<LoginData>('/auth/login', body)
}

export type RegisterBody = {
  email: string
  username: string
  password: string
  nickname?: string
}

// POST /auth/register → { user }
export function register(body: RegisterBody) {
  return http.post<UserData>('/auth/register', body)
}
