import http from './http'
import type { CategoryListData } from '../types'

// 前台分类列表，只有 id 和 name，用来做导航
export function getCategories() {
  return http.get<CategoryListData>('/categories')
}
