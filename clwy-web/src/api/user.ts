import http from './http'
import type { UserData } from '../types'

// GET /users/me → { user }   需要 token
// 刷新页面后靠它恢复登录态（token 还在，但 user 是空的）
export function getMe() {
  return http.get<UserData>('/users/me')
}

// PUT /users/info → { user }   需要 token
// 只能改这五个，传 email / role / id 会被后端白名单丢掉
export type InfoBody = {
  nickname?: string
  company?: string
  introduce?: string
  avatar?: string
  sex?: number
}

export function updateInfo(body: InfoBody) {
  return http.put<UserData>('/users/info', body)
}

// PUT /users/account → { user }   需要 token
// oldPassword 必填，用来验证「改密码的人真的是本人」
// 三个可选字段都不传，就只验一次原密码，什么都不改
// 「确认新密码」不在这里——后端没这个字段，纯前端防手滑
export type AccountBody = {
  oldPassword: string
  email?: string
  username?: string
  password?: string
}

export function updateAccount(body: AccountBody) {
  return http.put<UserData>('/users/account', body)
}
