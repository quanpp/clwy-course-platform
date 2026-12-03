<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCourses } from '../api/course'
import CourseCard from '../components/CourseCard.vue'
import Pagination from '../components/Pagination.vue'
import type { Course } from '../types'

const route = useRoute()
const router = useRouter()

const courses = ref<Course[]>([])
// 不写类型注解，让 TS 自己推断
// 省掉 Pagination 别名（组件已经叫 Pagination，重名会报错）
const pagination = ref({ total: 0, currentPage: 1, pageSize: 10 })
const loading = ref(true)
const error = ref('')

// 分类 id 来自路由参数，page / pageSize 来自 query
const categoryId = computed(() => Number(route.params.id))
const page = computed(() => Number(route.query.page) || 1)

// pageSize 允许从 URL 覆盖，但限死 1-50
// 不加限制的话 ?pageSize=99999 会让后端一次查几十万条
const pageSize = computed(() => {
  const n = Number(route.query.pageSize)
  return n > 0 && n <= 50 ? n : 10
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await getCourses({
      categoryId: categoryId.value,
      currentPage: page.value,
      pageSize: pageSize.value,
    })
    courses.value = data.courses
    pagination.value = data.pagination
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

// immediate: true 让首次进入也执行，替代 onMounted
// 同时监听 id / page / pageSize：换分类、翻页、改每页条数都重新请求
watch([categoryId, page, pageSize], load, { immediate: true })

// 翻页只改 URL，watch 会接着触发请求
function changePage(next: number) {
  // 展开现有 query 再覆盖 page，否则 pageSize 会被清掉
  router.push({ query: { ...route.query, page: next } })
}
</script>

<template>
  <h2 class="title">课程列表</h2>

  <div v-if="loading" class="tip">加载中…</div>
  <div v-else-if="error" class="tip error">{{ error }}</div>
  <div v-else-if="courses.length === 0" class="tip">该分类下还没有课程</div>

  <template v-else>
    <div class="grid">
      <CourseCard v-for="course in courses" :key="course.id" :course="course" />
    </div>
    <Pagination
      :total="pagination.total"
      :current-page="pagination.currentPage"
      :page-size="pagination.pageSize"
      @change="changePage"
    />
  </template>
</template>

<style scoped>
.title {
  font-size: 20px;
  margin-bottom: 20px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

.tip {
  padding: 60px 0;
  text-align: center;
  color: #999;
}

.error {
  color: #e74c3c;
}
</style>
