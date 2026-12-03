// 后端统一响应格式：{ status, message, data }
export interface ApiResponse<T> {
  status: boolean
  message: string
  data: T
}

export interface Category {
  id: number
  name: string
}

// 课程里带的讲师信息，字段比完整的 User 少
export interface UserBrief {
  id: number
  username: string
  nickname: string | null
  avatar: string | null
  company?: string | null
}

// 注意：首页/列表接口不返回 content，所以这里没有 content 字段
// isLiked 是后端 attachIsLiked 现算的，表里没有
export interface Course {
  id: number
  name: string
  image: string
  recommended: number
  introductory: number
  likesCount: number
  chaptersCount: number
  createdAt: string
  updatedAt: string
  category: Category
  user: UserBrief
  isLiked: boolean
}

// 详情页的章节目录，只有目录信息，没有正文和视频
export interface Chapter {
  id: number
  name: string
  rank: number
}

export interface Pagination {
  total: number
  currentPage: number
  pageSize: number
}

// 首页三块数据
export interface HomeData {
  recommendedCourses: Course[]
  likesCourses: Course[]
  introductoryCourses: Course[]
}

// 分类列表接口返回
export interface CategoryListData {
  categories: Category[]
}

// 课程列表接口返回（带分页信息）
export interface CourseListData {
  courses: Course[]
  pagination: Pagination
}

// 章节详情：比目录多了正文、视频、所属课程
// content / video 可能为 null（演示数据就没填）
export interface ChapterDetail {
  id: number
  name: string
  content: string | null
  video: string | null
  rank: number
  courseId: number
  course: {
    id: number
    name: string
    user: UserBrief
  }
}

// 章节详情接口返回
export interface ChapterDetailData {
  chapter: ChapterDetail
  chapters: Chapter[]
  prev: Chapter | null
  next: Chapter | null
}

// 详情页的 Course：比列表页多了正文、外键、章节目录
export interface CourseDetail extends Course {
  content: string | null
  categoryId: number
  userId: number
  chapters: Chapter[]
}

export interface CourseDetailData {
  course: CourseDetail
}

// 完整用户信息（GET /users/me 返回）
// 比 UserBrief 多了邮箱、性别、简介、角色
export interface User extends UserBrief {
  email: string
  sex: number
  introduce: string | null
  role: number
  createdAt: string
  updatedAt: string
}

// 登录只返回 token，不返回用户信息
export interface LoginData {
  token: string
}

export interface UserData {
  user: User
}
