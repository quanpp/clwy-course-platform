<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getHome } from '../api/course'
import CourseCard from '../components/CourseCard.vue'
import type { HomeData } from '../types'

const home = ref<HomeData | null>(null)
const loading = ref(true)
const error = ref('')

// 三块结构一样，用配置数组驱动，不复制三遍模板
// as const 让 key 成为字面量联合类型，home[s.key] 才能通过类型检查
const sections = [
  { key: 'recommendedCourses', title: '推荐课程' },
  { key: 'likesCourses', title: '热门课程' },
  { key: 'introductoryCourses', title: '入门课程' },
] as const

onMounted(async () => {
  try {
    const { data } = await getHome()
    home.value = data
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div v-if="loading" class="tip">加载中…</div>
  <div v-else-if="error" class="tip error">{{ error }}</div>

  <div v-else-if="home">
    <section v-for="s in sections" :key="s.key" class="section">
      <h2 class="title">{{ s.title }}</h2>
      <div class="grid">
        <CourseCard v-for="course in home[s.key]" :key="course.id" :course="course" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.section {
  margin-bottom: 40px;
}

.title {
  font-size: 20px;
  margin-bottom: 16px;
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
