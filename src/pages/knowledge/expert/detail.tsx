import { View, Text, ScrollView, Video } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import { usePageShare } from '@/hooks/usePageShare'
import './detail.scss'

interface CourseDetail {
  id: number
  category: string
  title: string
  cover: string
  author: string
  views: number
  description: string
  content: string
  video_url: string
  created_at: string
}

export default function ExpertDetailPage() {
  const router = useRouter()
  const [detail, setDetail] = useState<CourseDetail | null>(null)
  const [loading, setLoading] = useState(true)

  // 添加分享功能
  usePageShare({
    title: detail ? `${detail.title} - 药通宝` : '专家授课详情 - 药通宝',
    path: `/pages/knowledge/expert/detail?id=${router.params.id || ''}`
  })

  useEffect(() => {
    const id = router.params.id
    if (id) {
      loadDetail(parseInt(id))
    }
  }, [router.params.id])

  const loadDetail = async (id: number) => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: `/api/expert-courses/${id}`
      })
      console.log('[expert detail] load:', res.data)
      if (res.data) {
        setDetail(res.data)
      }
    } catch (err) {
      console.error('[expert detail] error:', err)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const getCategoryInfo = (category: string) => {
    const map: Record<string, { name: string; color: string; bgColor: string }> = {
      courseware: { name: '课件分享', color: '#3b82f6', bgColor: 'rgba(59, 130, 246, 0.1)' },
      expert: { name: '专家授课', color: '#8b5cf6', bgColor: 'rgba(139, 92, 246, 0.1)' },
      blogger: { name: '博主视频', color: '#f97316', bgColor: 'rgba(249, 115, 22, 0.1)' }
    }
    return map[category] || { name: category, color: '#64748b', bgColor: 'rgba(100, 116, 139, 0.1)' }
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  }

  if (loading) {
    return (
      <View className="detail-page loading-page">
        <View className="loading-content">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    )
  }

  if (!detail) {
    return (
      <View className="detail-page empty-page">
        <View className="empty-content">
          <View className="empty-icon">📄</View>
          <Text className="empty-text">内容不存在</Text>
          <Text className="empty-hint">该内容可能已被删除</Text>
        </View>
      </View>
    )
  }

  const categoryInfo = getCategoryInfo(detail.category)
  const isVideo = !!detail.video_url

  return (
    <ScrollView className="detail-page" scrollY>
      {/* 顶部装饰条 */}
      <View className="header-bar" style={{ background: 'linear-gradient(135deg, #0d9488 0%, #22c55e 100%)' }} />

      {/* 标题区 */}
      <View className="detail-header">
        <View className="category-badge" style={{ backgroundColor: categoryInfo.bgColor }}>
          <Text className="category-text" style={{ color: categoryInfo.color }}>{categoryInfo.name}</Text>
        </View>
        
        <Text className="detail-title">{detail.title}</Text>
        
        <View className="meta-row">
          {detail.author && (
            <View className="meta-item">
              <View className="meta-icon author-icon" />
              <Text className="meta-label">{detail.author}</Text>
            </View>
          )}
          <View className="meta-item">
            <View className="meta-icon eye-icon" />
            <Text className="meta-label">{detail.views || 0} 观看</Text>
          </View>
          <View className="meta-item">
            <View className="meta-icon clock-icon" />
            <Text className="meta-label">{formatDate(detail.created_at)}</Text>
          </View>
        </View>
      </View>

      {/* 视频区域 */}
      {isVideo && (
        <View className="video-section">
          <Video
            className="detail-video"
            src={detail.video_url}
            controls
            showFullscreenBtn
            showPlayBtn
            showCenterPlayBtn
            objectFit="cover"
          />
        </View>
      )}

      {/* 简介 */}
      {detail.description && (
        <View className="content-section">
          <View className="section-header">
            <View className="section-indicator" style={{ backgroundColor: categoryInfo.color }} />
            <Text className="section-title">简介</Text>
          </View>
          <Text className="section-text">{detail.description}</Text>
        </View>
      )}

      {/* 正文内容 */}
      {detail.content && (
        <View className="content-section">
          <View className="section-header">
            <View className="section-indicator" style={{ backgroundColor: categoryInfo.color }} />
            <Text className="section-title">内容详情</Text>
          </View>
          <Text className="section-text content-body">{detail.content}</Text>
        </View>
      )}

      {/* 底部提示 */}
      <View className="bottom-section">
        <View className="divider-line" />
        <Text className="bottom-text">— 内容结束 —</Text>
        <View className="divider-line" />
      </View>

      <View className="bottom-spacer" />
    </ScrollView>
  )
}
