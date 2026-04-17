import { View, Text, ScrollView, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import FavoriteButton from '@/components/FavoriteButton'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

// 获取完整URL
const getFullUrl = (url: string): string => {
  // 如果没有图片，使用默认的展会活动图片
  if (!url || url === '') {
    return 'https://via.placeholder.com/800x400/FFA500/FFFFFF?text=中药材产业发展大会&font=roboto'
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // 小程序端需要完整域名
  if (typeof PROJECT_DOMAIN !== 'undefined') {
    return `${PROJECT_DOMAIN}${url}`
  }
  return url
}

const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP

interface Activity {
  id: number
  title: string
  imageUrl: string
  linkUrl: string
}

interface StatsMap {
  [itemId: string]: { views: number; downloads: number }
}

export default function ActivityPage() {
  const [loading, setLoading] = useState(true)
  const [activities, setActivities] = useState<Activity[]>([])
  const [statsMap, setStatsMap] = useState<StatsMap>({})

  // 添加分享功能
  usePageShare({
    title: '展会活动 - 药通宝',
    path: '/pages/knowledge/activity/index'
  })

  const loadActivities = async () => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/activities',
        method: 'GET'
      })

      console.log('[activity] 完整响应:', res)
      console.log('[activity] res.statusCode:', res.statusCode)
      console.log('[activity] res.data:', res.data)

      // 处理不同的响应格式
      let activitiesData: Activity[] = []

      if (res.data) {
        if (Array.isArray(res.data)) {
          activitiesData = res.data
        } else if (res.data.data && Array.isArray(res.data.data)) {
          activitiesData = res.data.data
        } else if (res.data.list && Array.isArray(res.data.list)) {
          activitiesData = res.data.list
        }
      }

      console.log('[activity] 解析后的活动数据:', activitiesData)

      if (activitiesData.length > 0) {
        setActivities(activitiesData)
        // 加载统计数据
        loadStats(activitiesData.map((a: Activity) => String(a.id)))
      } else {
        console.warn('[activity] 未获取到活动数据')
      }
    } catch (error) {
      console.error('[activity] 获取活动列表失败:', error)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async (itemIds: string[]) => {
    try {
      const res = await Network.request({
        url: '/api/knowledge/stats/batch',
        method: 'POST',
        data: { category: 'activity', itemIds }
      })
      if (res.data?.code === 200 && res.data?.data) {
        setStatsMap(res.data.data)
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }

  useEffect(() => {
    loadActivities()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleActivityClick = async (activity: Activity) => {
    // 增加观看次数
    try {
      await Network.request({
        url: `/api/knowledge/stats/activity/${activity.id}/view`,
        method: 'POST'
      })
      setStatsMap(prev => ({
        ...prev,
        [String(activity.id)]: {
          views: (prev[String(activity.id)]?.views || 0) + 1,
          downloads: prev[String(activity.id)]?.downloads || 0
        }
      }))
    } catch (error) {
      console.error('更新观看次数失败:', error)
    }

    if (isWeapp) {
      Taro.navigateTo({
        url: `/pages/webview/index?url=${encodeURIComponent(activity.linkUrl)}&title=${encodeURIComponent(activity.title)}`
      })
    } else {
      window.open(activity.linkUrl, '_blank')
    }
  }

  // 格式化数字显示
  const formatCount = (count: number): string => {
    if (count >= 10000) {
      return `${(count / 10000).toFixed(1)}万`
    }
    return count.toString()
  }

  return (
    <View className="activity-page">
      {/* 返回按钮 */}
      <BackButton />
      
      {/* 顶部标题区域 */}
      <View className="bg-gradient-to-r from-teal-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-xl font-bold text-center">
          展会活动
        </Text>
        <Text className="block text-purple-100 text-sm text-center mt-1">
          行业盛会   精彩纷呈
        </Text>
      </View>

      {/* 活动列表 */}
      <ScrollView className="activity-container" scrollY>
        {loading ? (
          <View className="loading-state">
            <View className="loading-spinner" />
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : activities.length === 0 ? (
          <View className="empty-state">
            <View className="empty-icon-wrapper">
              <Text className="empty-icon">🎪</Text>
            </View>
            <Text className="empty-title">暂无活动</Text>
            <Text className="empty-hint">敬请期待更多精彩展会活动</Text>
          </View>
        ) : (
          <View className="activity-list">
            {[...activities].reverse().map((activity, index) => {
              const stats = statsMap[String(activity.id)] || { views: 0, downloads: 0 }
              return (
                <View 
                  key={activity.id} 
                  className="activity-card"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <View className="activity-card-content">
                    <View className="activity-image-wrapper" onClick={() => handleActivityClick(activity)}>
                      <Image
                        className="activity-image"
                        src={getFullUrl(activity.imageUrl)}
                        mode="widthFix"
                        style="width:100%;height:auto;"
                        lazyLoad
                      />
                      <View className="activity-stats-overlay">
                        <Text className="activity-stats-text">👁 {formatCount(stats.views)}</Text>
                      </View>
                      <View className="activity-favorite-btn" onClick={(e) => e.stopPropagation()}>
                        <FavoriteButton
                          itemType="activity"
                          itemId={String(activity.id)}
                          itemData={{
                            id: activity.id,
                            title: activity.title,
                            imageUrl: activity.imageUrl,
                            linkUrl: activity.linkUrl
                          }}
                          size="small"
                        />
                      </View>
                    </View>
                    <View className="activity-title-bar" onClick={() => handleActivityClick(activity)}>
                      <Text className="activity-title-text">{activity.title}</Text>
                    </View>
                  </View>
                </View>
              )
            })}
          </View>
        )}

        <View className="bottom-spacer" />
      </ScrollView>
    </View>
  )
}
