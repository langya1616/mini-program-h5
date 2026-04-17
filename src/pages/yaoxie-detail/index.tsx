import { useState, useEffect } from 'react'
import Taro, { useRouter } from '@tarojs/taro'
import { View, Text, ScrollView, Image } from '@tarojs/components'
import './index.scss'

interface YaoxieDetail {
  id: number
  name: string
  pinyin: string
  category: string
  part: string
  function: string
  usage: string
  notice: string
  applicablePeople?: string
  imageUrl?: string
  batchName?: string
  publishDate?: string
  publisher?: string
}

export default function YaoxieDetailPage() {
  const router = useRouter()
  const [detail, setDetail] = useState<YaoxieDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const dataStr = decodeURIComponent(router.params.data || '{}')
      const data = JSON.parse(dataStr)
      setDetail(data)
    } catch (error) {
      console.error('解析参数失败:', error)
      Taro.showToast({ title: '参数错误', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }, [router.params])

  if (loading) {
    return (
      <View className="detail-page">
        <View className="loading-container">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    )
  }

  if (!detail) {
    return (
      <View className="detail-page">
        <View className="error-container">
          <Text className="error-icon">❌</Text>
          <Text className="error-text">数据加载失败</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="detail-page">
      <ScrollView scrollY className="detail-scroll">
        {/* 顶部标题区 */}
        <View className="detail-header">
          <Text className="detail-name">{detail.name}</Text>
          {detail.pinyin && (
            <Text className="detail-pinyin">{detail.pinyin}</Text>
          )}
        </View>

        {/* 成品图片 */}
        {detail.imageUrl && (
          <View className="detail-image-container">
            <Image
              className="detail-image"
              src={detail.imageUrl}
              mode="aspectFill"
              lazyLoad
            />
          </View>
        )}

        {/* 批次信息卡片 */}
        {(detail.batchName || detail.publishDate || detail.publisher) && (
          <View className="info-card batch-info">
            <View className="info-card-header">
              <Text className="info-card-title">📜 发布信息</Text>
            </View>
            <View className="info-card-body">
              {detail.batchName && (
                <View className="info-row">
                  <Text className="info-label">批次名称</Text>
                  <Text className="info-value">{detail.batchName}</Text>
                </View>
              )}
              {detail.publishDate && (
                <View className="info-row">
                  <Text className="info-label">发布时间</Text>
                  <Text className="info-value">{detail.publishDate}</Text>
                </View>
              )}
              {detail.publisher && (
                <View className="info-row">
                  <Text className="info-label">发布单位</Text>
                  <Text className="info-value">{detail.publisher}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* 基本信息 */}
        <View className="info-card basic-info">
          <View className="info-card-header">
            <Text className="info-card-title">🌿 基本信息</Text>
          </View>
          <View className="info-card-body">
            {detail.category && (
              <View className="info-row">
                <Text className="info-label">分类</Text>
                <View className="info-tag">
                  <Text className="info-tag-text">{detail.category}</Text>
                </View>
              </View>
            )}
            {detail.part && (
              <View className="info-row">
                <Text className="info-label">药用部位</Text>
                <Text className="info-value">{detail.part}</Text>
              </View>
            )}
          </View>
        </View>

        {/* 功效说明 */}
        {detail.function && (
          <View className="info-card function-card">
            <View className="info-card-header">
              <Text className="info-card-title">💊 功效作用</Text>
            </View>
            <View className="info-card-body">
              <Text className="info-description">{detail.function}</Text>
            </View>
          </View>
        )}

        {/* 食用方法 */}
        {detail.usage && (
          <View className="info-card usage-card">
            <View className="info-card-header">
              <Text className="info-card-title">🍳 食用方法</Text>
            </View>
            <View className="info-card-body">
              <Text className="info-description">{detail.usage}</Text>
            </View>
          </View>
        )}

        {/* 适用人群 */}
        {detail.applicablePeople && (
          <View className="info-card people-card">
            <View className="info-card-header">
              <Text className="info-card-title">👥 适用人群</Text>
            </View>
            <View className="info-card-body">
              <Text className="info-description">{detail.applicablePeople}</Text>
            </View>
          </View>
        )}

        {/* 注意事项 */}
        {detail.notice && (
          <View className="info-card notice-card">
            <View className="info-card-header">
              <Text className="info-card-title">⚠️ 注意事项</Text>
            </View>
            <View className="info-card-body">
              <Text className="info-description notice-text">{detail.notice}</Text>
            </View>
          </View>
        )}

        {/* 底部空白 */}
        <View className="bottom-spacer" />
      </ScrollView>
    </View>
  )
}
