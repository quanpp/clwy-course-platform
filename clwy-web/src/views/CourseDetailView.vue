<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCourse } from '../api/course'
import { toggleLike } from '../api/like'
import type { CourseDetail } from '../types'
import { assetUrl } from '../utils/asset'

const route = useRoute()
const router = useRouter()

const course = ref<CourseDetail | null>(null)
const loading = ref(true)
const error = ref('')
const liking = ref(false)
const likeError = ref('')

const courseId = computed(() => Number(route.params.id))

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await getCourse(courseId.value)
    course.value = res.data.course
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

watch(courseId, load, { immediate: true })

async function onLike() {
  if (!course.value || liking.value) return

  // 没登录先去登录，登录完回到本页
  if (!localStorage.getItem('token')) {
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }

  liking.value = true
  likeError.value = ''
  try {
    await toggleLike(course.value.id)
    // 后端只返回"操作成功"，不返回最新状态，前端自己翻转
    course.value.isLiked = !course.value.isLiked
    course.value.likesCount += course.value.isLiked ? 1 : -1
  } catch (e) {
    likeError.value = (e as Error).message
  } finally {
    liking.value = false
  }
}
</script>

<template>
  <div v-if="loading" class="tip">加载中…</div>
  <div v-else-if="error" class="tip error">{{ error }}</div>

  <template v-else-if="course">
    <!-- 头部信息 -->
    <section class="hero">
      <img :src="assetUrl(course.image)" :alt="course.name" class="cover" />
      <div class="info">
        <h1 class="name">{{ course.name }}</h1>

        <div class="meta">
          <RouterLink :to="`/categories/${course.category.id}`" class="tag">
            {{ course.category.name }}
          </RouterLink>
          <span>{{ course.user.nickname || course.user.username }}</span>
          <span v-if="course.user.company">{{ course.user.company }}</span>
          <span>共 {{ course.chaptersCount }} 章</span>
        </div>

        <button class="like" :class="{ active: course.isLiked }" :disabled="liking" @click="onLike">
          ♥ {{ course.likesCount }}
        </button>
        <p v-if="likeError" class="like-error">{{ likeError }}</p>
      </div>
    </section>

    <!-- 简介 -->
    <section class="block">
      <h2 class="block-title">课程简介</h2>
      <div v-if="course.content" class="rich" v-html="course.content" />
      <p v-else class="empty">暂无简介</p>
    </section>

    <!-- 章节目录 -->
    <section class="block">
      <h2 class="block-title">章节目录</h2>
      <RouterLink
        v-for="(item, index) in course.chapters"
        :key="item.id"
        :to="`/courses/${course.id}/chapters/${item.id}`"
        class="chapter"
      >
        <span class="rank">{{ index + 1 }}</span>
        <span class="chapter-name">{{ item.name }}</span>
      </RouterLink>
      <p v-if="course.chapters.length === 0" class="empty">暂无章节</p>
    </section>
  </template>
</template>

<style scoped>
.hero {
  display: flex;
  gap: 24px;
  padding: 24px;
  background: #fff;
  border-radius: 8px;
}

.cover {
  flex: 0 0 320px;
  width: 320px;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 6px;
  background: #eee;
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.name {
  font-size: 24px;
  line-height: 1.4;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  font-size: 13px;
  color: #888;
}

.tag {
  padding: 2px 8px;
  border-radius: 3px;
  background: #eef4ff;
  color: #1e80ff;
  text-decoration: none;
}

.like {
  align-self: flex-start;
  margin-top: auto;
  padding: 8px 20px;
  border: 1px solid #ddd;
  border-radius: 20px;
  background: #fff;
  color: #666;
  cursor: pointer;
}

.like.active {
  border-color: #ff5a5f;
  color: #ff5a5f;
}

.like:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.like-error {
  margin-top: 8px;
  font-size: 12px;
  color: #e74c3c;
}

.block {
  margin-top: 24px;
  padding: 24px;
  background: #fff;
  border-radius: 8px;
}

.block-title {
  font-size: 18px;
  margin-bottom: 16px;
}

.rich {
  line-height: 1.9;
}

.chapter {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 4px;
  color: #333;
  text-decoration: none;
  border-bottom: 1px solid #f5f5f5;
}

.chapter:hover {
  background: #f7f9fc;
}

.rank {
  flex: 0 0 24px;
  height: 24px;
  line-height: 24px;
  text-align: center;
  border-radius: 50%;
  background: #f0f2f5;
  font-size: 12px;
  color: #888;
}

.empty {
  padding: 24px 0;
  text-align: center;
  color: #bbb;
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
