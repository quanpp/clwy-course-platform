import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// 后端地址只在这里写一次，dev / preview 共用
const API_TARGET = 'http://localhost:3002'

// /api 要 rewrite 去掉前缀（后端路由没有 /api）
// /covers 不能 rewrite，后端的静态目录就是 /covers
const proxy = {
  '/api': {
    target: API_TARGET,
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api/, ''),
  },
  '/covers': {
    target: API_TARGET,
    changeOrigin: true,
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy,
  },
  // npm run preview 跑的是构建产物，默认不继承 server.proxy，要显式给一份
  preview: {
    port: 4173,
    proxy,
  },
})
