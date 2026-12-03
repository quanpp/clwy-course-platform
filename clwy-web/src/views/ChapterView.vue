<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getChapter } from '../api/chapter'
import type { ChapterDetailData } from '../types'

const route = useRoute()

const data = ref<ChapterDetailData | null>(null)
const loading = ref(true)
const error = ref('')

const chapterId = computed(() => Number(route.params.id))

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await getChapter(chapterId.value)
    data.value = res.data
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

// 章节 id 变了就重新请求（同一组件被复用，不能只靠 onMounted）
watch(chapterId, load, { immediate: true })
</script>

<template>
  <div v-if="loading" class="tip">加载中…</div>
  <div v-else-if="error" class="tip error">{{ error }}</div>

  <div v-else-if="data" class="layout">
    <!-- 左侧目录 -->
    <aside class="side">
      <h3 class="course-name">{{ data.chapter.course.name }}</h3>
      <RouterLink
        v-for="item in data.chapters"
        :key="item.id"
        :to="`/courses/${data.chapter.course.id}/chapters/${item.id}`"
        class="chapter-link"
        :class="{ active: item.id === data.chapter.id }"
      >
        {{ item.name }}
      </RouterLink>
    </aside>

    <!-- 右侧内容 -->
    <article class="content">
      <h2 class="chapter-title">{{ data.chapter.name }}</h2>

      <video v-if="data.chapter.video" :src="data.chapter.video" controls class="video" />

      <!-- content 是后端存的富文本，这里直接渲染 -->
      <div v-if="data.chapter.content" class="rich" v-html="data.chapter.content" />
      <p v-else class="empty">本章暂无正文内容</p>

      <!-- 上一章 / 下一章：后端已经算好，前端只判断 null -->
      <nav class="pager">
        <RouterLink
          v-if="data.prev"
          :to="`/courses/${data.chapter.course.id}/chapters/${data.prev.id}`"
          class="btn"
        >
          ← 上一章：{{ data.prev.name }}
        </RouterLink>
        <span v-else class="btn disabled">← 上一章</span>

        <RouterLink
          v-if="data.next"
          :to="`/courses/${data.chapter.course.id}/chapters/${data.next.id}`"
          class="btn"
        >
          下一章：{{ data.next.name }} →
        </RouterLink>
        <span v-else class="btn disabled">下一章 →</span>
      </nav>
    </article>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.side {
  flex: 0 0 240px;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
}

.course-name {
  font-size: 15px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.chapter-link {
  display: block;
  padding: 8px 10px;
  border-radius: 4px;
  color: #555;
  text-decoration: none;
  font-size: 13px;
  line-height: 1.5;
}

.chapter-link:hover {
  background: #f5f7fa;
}

.chapter-link.active {
  background: #eef4ff;
  color: #1e80ff;
}

.content {
  flex: 1;
  min-width: 0;
  background: #fff;
  border-radius: 8px;
  padding: 24px;
}

.chapter-title {
  font-size: 20px;
  margin-bottom: 20px;
}

.video {
  width: 100%;
  border-radius: 6px;
  margin-bottom: 20px;
  background: #000;
}

.rich {
  line-height: 1.9;
  color: #333;
}

.empty {
  padding: 40px 0;
  text-align: center;
  color: #bbb;
}

.pager {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  color: #555;
  text-decoration: none;
}

.btn:hover {
  border-color: #1e80ff;
  color: #1e80ff;
}

.btn.disabled {
  color: #ccc;
  border-color: #eee;
  cursor: not-allowed;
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
