import { useShareAppMessage, useShareTimeline } from '@tarojs/taro'

/**
 * 通用分享配置 Hook
 * 为页面添加"转发给朋友"和"分享到朋友圈"功能
 */
export const usePageShare = (options?: {
  title?: string
  path?: string
  imageUrl?: string
}) => {
  const defaultTitle = '药通宝 - 中药材产业综合服务平台'
  const defaultPath = '/pages/index/index'

  // 转发给朋友
  useShareAppMessage(() => ({
    title: options?.title || defaultTitle,
    path: options?.path || defaultPath,
    imageUrl: options?.imageUrl || ''
  }))

  // 分享到朋友圈
  useShareTimeline(() => ({
    title: options?.title || defaultTitle,
    query: '',
    imageUrl: options?.imageUrl || ''
  }))
}
