// 数据库里存的是 http://localhost:3002/covers/xxx.svg 这种绝对地址，
// 写死了开发机的域名端口，上线必挂。
// 统一去掉「协议 + 主机」，变成 /covers/xxx.svg：
//   开发：Vite 代理 /covers → localhost:3002
//   生产：nginx 把 /covers 转发给后端
const ORIGIN = /^https?:\/\/[^/]+/

export function assetUrl(url: string | null | undefined) {
  if (!url) return ''
  return url.replace(ORIGIN, '')
}
