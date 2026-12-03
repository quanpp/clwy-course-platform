import http from './http'
import type { CourseListData } from '../types'

// GET /search?name=vue&currentPage=2 → { courses, pagination }
// 不带 name 就返回全部课程，不会报错
// 返回形状和 /courses、/likes 一样，共用 CourseListData
export type SearchQuery = {
  name?: string
  currentPage?: number
  pageSize?: number
}

export function searchCourses(params: SearchQuery) {
  return http.get<CourseListData>('/search', params)
}
