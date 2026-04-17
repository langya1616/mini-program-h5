import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import FavoriteButton from '@/components/FavoriteButton'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP

// 随机图标列表（中药材/自然/医药相关）
const RANDOM_ICONS = [
  '🌿', '🍃', '🌱', '🌾', '💊', '📜', '🏔️', '🍀', '🌵', '🎋',
  '🌲', '🌳', '🍁', '🍂', '🌷', '🌺', '🌸', '🌼', '🌻', '🔬',
  '🧪', '💉', '🩺', '📖', '📚', '✨', '⭐', '🌟', '💫', '🔥'
]

// 根据文章ID生成稳定的随机图标
const getIconForArticle = (articleId: number): string => {
  return RANDOM_ICONS[articleId % RANDOM_ICONS.length]
}

interface Article {
  id: number
  source: string
  title: string
  url: string
  publishDate: string
  author?: string
}

interface StatsMap {
  [itemId: string]: { views: number; downloads: number }
}

export default function OpinionPage() {
  const [loading, setLoading] = useState(true)
  const [articles, setArticles] = useState<Article[]>([])
  const [statsMap, setStatsMap] = useState<StatsMap>({})

  // 添加分享功能
  usePageShare({
    title: '大V观点 - 药通宝',
    path: '/pages/knowledge/opinion/index'
  })

  const loadArticles = async () => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/expert-articles',
        method: 'GET'
      })

      console.log('[opinion] 完整响应:', res)
      console.log('[opinion] res.statusCode:', res.statusCode)
      console.log('[opinion] res.data:', res.data)
      console.log('[opinion] res.header:', res.header)

      // 处理不同的响应格式
      let articlesData: Article[] = []

      // 检查 res.data 是否存在
      if (res.data) {
        if (Array.isArray(res.data)) {
          // 直接返回数组
          articlesData = res.data
        } else if (res.data.data && Array.isArray(res.data.data)) {
          // 标准格式：{ code: 200, msg: "success", data: [...] }
          articlesData = res.data.data
        } else if (res.data.list && Array.isArray(res.data.list)) {
          // 另一种格式：{ list: [...], total: ... }
          articlesData = res.data.list
        }
      }

      console.log('[opinion] 解析后的文章数据:', articlesData)

      if (articlesData.length > 0) {
        setArticles(articlesData)
        // 加载统计数据
        loadStats(articlesData.map((a: Article) => String(a.id)))
      } else {
        console.warn('[opinion] 未获取到文章数据')
      }
    } catch (error) {
      console.error('[opinion] 获取文章列表失败:', error)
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
        data: { category: 'opinion', itemIds }
      })
      if (res.data?.code === 200 && res.data?.data) {
        setStatsMap(res.data.data)
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }

  useEffect(() => {
    loadArticles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleArticleClick = async (article: Article) => {
    // 增加观看次数
    try {
      await Network.request({
        url: `/api/knowledge/stats/opinion/${article.id}/view`,
        method: 'POST'
      })
      setStatsMap(prev => ({
        ...prev,
        [String(article.id)]: {
          views: (prev[String(article.id)]?.views || 0) + 1,
          downloads: prev[String(article.id)]?.downloads || 0
        }
      }))
    } catch (error) {
      console.error('更新观看次数失败:', error)
    }

    if (isWeapp) {
      // 小程序端：跳转到webview页面打开链接
      Taro.navigateTo({
        url: `/pages/webview/index?url=${encodeURIComponent(article.url)}&title=${encodeURIComponent(article.title)}`
      })
    } else {
      // H5端：直接打开新窗口
      window.open(article.url, '_blank')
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
    <View className="opinion-page">
      {/* 返回按钮 */}
      <BackButton />
      
      {/* 顶部标题 */}
      <View className="bg-gradient-to-r from-teal-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-xl font-bold text-center">
          大V观点
        </Text>
        <Text className="block text-teal-100 text-sm text-center mt-1">
          与大咖为伍   与卓越同行
        </Text>
      </View>

      {/* 文章列表 */}
      <ScrollView className="article-container" scrollY>
        {loading ? (
          <View className="loading-state">
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : articles.length === 0 ? (
          <View className="empty-state">
            <Text className="empty-icon">📝</Text>
            <Text className="empty-text">暂无文章</Text>
            <Text className="empty-hint">管理员可通过后台添加文章</Text>
          </View>
        ) : (
          <View className="article-list">
            {articles.map((article) => {
              const stats = statsMap[String(article.id)] || { views: 0, downloads: 0 }
              return (
                <View 
                  key={article.id} 
                  className="article-item"
                >
                  <View className="article-content" onClick={() => handleArticleClick(article)}>
                    <Text className="article-icon">{getIconForArticle(article.id)}</Text>
                    <View className="article-info">
                      <Text className="article-title">{article.title}</Text>
                      <View className="article-meta">
                        <Text className="article-source">{article.source}</Text>
                        <Text className="article-stats">👁 {formatCount(stats.views)}</Text>
                      </View>
                    </View>
                  </View>
                  <View className="article-action">
                    <FavoriteButton
                      itemType="opinion"
                      itemId={String(article.id)}
                      itemData={{
                        id: article.id,
                        title: article.title,
                        source: article.source,
                        url: article.url,
                        author: article.author,
                        publishDate: article.publishDate
                      }}
                      size="small"
                    />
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
