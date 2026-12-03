<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  total: number
  currentPage: number
  pageSize: number
}>()

const emit = defineEmits<{ change: [page: number] }>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

function go(page: number) {
  if (page < 1 || page > totalPages.value || page === props.currentPage) return
  emit('change', page)
}
</script>

<template>
  <div v-if="totalPages > 1" class="pager">
    <button :disabled="currentPage === 1" @click="go(currentPage - 1)">上一页</button>
    <span class="info">{{ currentPage }} / {{ totalPages }}</span>
    <button :disabled="currentPage === totalPages" @click="go(currentPage + 1)">下一页</button>
  </div>
</template>

<style scoped>
.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
}

button {
  padding: 6px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}

button:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.info {
  color: #666;
  font-size: 13px;
}
</style>
