<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { searchCourses } from '../api/search'
import CourseCard from '../components/CourseCard.vue'
import Pagination from '../components/Pagination.vue'
import type { Course } from '../types'

const route = useRoute()
const router = useRouter()

// 输入框自己一份状态：用户打字时不请求，点按钮才提交
const keyword = ref(typeof route.query.name === 'string' ? route.query.name : '')

const courses = ref<Course[]>([])
const pagination = ref({ total: 0, currentPage: 1, pageSize: 10 })
const loading = ref(true)
const error = ref('')

// 真正参与请求的是 URL 里的 name，不是输入框的值
const name = computed(() => (typeof route.query.name === 'string' ? route.query.name : ''))
const page = computed(() => Number(route.query.page) || 1)
// 和 CategoryView / ProfileView 保持一致：URL 参数名是 pageSize（大小写敏感）
const pageSize = computed(() => {
  const n = Number(route.query.pageSize)
  return n > 0 && n <= 50 ? n : 10
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await searchCourses({
      name: name.value,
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

watch([name, page, pageSize], load, { immediate: true })

function onSearch() {
  // 换关键词必须回第 1 页，否则可能停在一个不存在的页码上
  // 空字符串转 undefined，vue-router 会把这个参数从 URL 里去掉
  router.push({ query: { name: keyword.value.trim() || undefined } })
}

function changePage(next: number) {
  router.push({ query: { ...route.query, page: next } })
}
</script>

<template>
  <form class="searchbar" @submit.prevent="onSearch">
    <input v-model="keyword" class="input" placeholder="搜索课程名称" />
    <button class="btn">搜索</button>
  </form>

  <p class="count">
    <template v-if="name">「{{ name }}」共找到 {{ pagination.total }} 门课程</template>
    <template v-else>全部课程 {{ pagination.total }} 门</template>
  </p>

  <div v-if="loading" class="tip">加载中…</div>
  <div v-else-if="error" class="tip error">{{ error }}</div>
  <div v-else-if="courses.length === 0" class="tip">没有找到相关课程</div>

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
.searchbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.input {
  flex: 1;
  max-width: 420px;
  height: 40px;
  padding: 0 14px;
  border: 1px solid #dcdfe6;
  border-radius: 20px;
  outline: none;
}

.input:focus {
  border-color: #1e80ff;
}

.btn {
  height: 40px;
  padding: 0 24px;
  border: none;
  border-radius: 20px;
  background: #1e80ff;
  color: #fff;
  cursor: pointer;
}

.count {
  margin-bottom: 16px;
  font-size: 13px;
  color: #888;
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
