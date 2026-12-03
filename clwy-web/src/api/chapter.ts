import http from './http'
import type { ChapterDetailData } from '../types'

// GET /chapters/:id → { chapter, chapters, prev, next }
// 前台接口，不需要登录
export function getChapter(id: number) {
  return http.get<ChapterDetailData>(`/chapters/${id}`)
}
