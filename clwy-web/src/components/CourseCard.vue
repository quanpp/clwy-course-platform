<script setup lang="ts">
import type { Course } from '../types'
import { assetUrl } from '../utils/asset'

defineProps<{ course: Course }>()
</script>

<template>
  <RouterLink :to="`/courses/${course.id}`" class="card">
    <img :src="assetUrl(course.image)" :alt="course.name" class="cover" loading="lazy" />
    <div class="body">
      <h3 class="name">{{ course.name }}</h3>
      <div class="meta">
        <span class="tag">{{ course.category?.name }}</span>
        <!-- 用 ?. 兜底：任何接口漏返回 user 时，不能让整张卡片崩掉 -->
        <span class="teacher">{{ course.user?.nickname || course.user?.username || '未知讲师' }}</span>
        <span class="likes">♥ {{ course.likesCount }}</span>
      </div>
    </div>
  </RouterLink>
</template>

<style scoped>
.card {
  display: block;
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
  transition: box-shadow 0.2s;
}

.card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.cover {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  display: block;
  background: #eee;
}

.body {
  padding: 12px;
}

.name {
  font-size: 15px;
  line-height: 1.4;
  height: 42px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  font-size: 12px;
  color: #999;
}

.tag {
  padding: 1px 6px;
  border-radius: 3px;
  background: #eef4ff;
  color: #1e80ff;
}

.teacher {
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
