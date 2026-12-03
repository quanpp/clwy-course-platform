import http from './http'
import type { HomeData, CourseListData, CourseDetailData } from '../types'

// GET / → { recommendedCourses, likesCourses, introductoryCourses }
// 路径写 '/'，不带 /api —— baseURL 已经加过了
export function getHome() {
  return http.get<HomeData>('/')
}

// 查询参数用 type 不用 interface：
// Record<string, unknown> 要求索引签名，interface 没有隐式索引签名，会报错
export type CourseQuery = {
  categoryId: number
  currentPage?: number
  pageSize?: number
}

// GET /courses?categoryId=1&currentPage=2 → { courses, pagination }
export function getCourses(params: CourseQuery) {
  return http.get<CourseListData>('/courses', params)
}

// GET /courses/:id → { course }
export function getCourse(id: number) {
  return http.get<CourseDetailData>(`/courses/${id}`)
}
