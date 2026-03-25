/** 与旧站 getImagePath 一致：contextPath + '/' + imageName */
export function getImagePath(imageName) {
  if (!imageName) return ''
  const rawPath = imageName.startsWith('/') ? imageName.slice(1) : imageName
  const path = rawPath
  if (/^https?:\/\//i.test(path)) return path
  const base = import.meta.env.BASE_URL || '/'
  const normalizedBase = base.endsWith('/') ? base : `${base}/`
  return `${normalizedBase}${path}`
}
