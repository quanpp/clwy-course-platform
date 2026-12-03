import http from './http'
import type { CourseListData } from '../types'

// POST /likes → data 是空对象   需要 token
// 同一个接口：没赞过就点赞，赞过就取消
// 后端只返回操作结果，不返回最新状态，前端自己翻转
// T 填 unknown：明确表示「我不读这个返回值」
export function toggleLike(courseId: number) {
  return http.post<unknown>('/likes', { courseId })
}

// GET /likes?currentPage=1 → { courses, pagination }   需要 token
// 返回形状和 /courses、/search 完全一样，所以共用 CourseListData
export type LikeQuery = {
  currentPage?: number
  pageSize?: number
}

export function getMyLikes(params: LikeQuery) {
  return http.get<CourseListData>('/likes', params)
}
