import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { Network } from '@/network'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

interface FavoriteItem {
  id: number
  itemType: string
  itemId: string
  itemData: any
  createdAt: string
}

const typeConfig: Record<string, { label: string; icon: string; color: string }> = {
  herb: { label: '道地药材', icon: '🌿', color: 'bg-green-100 text-green-700' },
  xianxian: { label: '趁鲜切制', icon: '🔪', color: 'bg-blue-100 text-blue-700' },
  gap: { label: 'GAP基地', icon: '🏛️', color: 'bg-purple-100 text-purple-700' },
  collection: { label: '饮片集采', icon: '💊', color: 'bg-orange-100 text-orange-700' },
  pharmacopoeia: { label: '药典标准', icon: '📖', color: 'bg-indigo-100 text-indigo-700' },
  trading: { label: '采销信息', icon: '📦', color: 'bg-red-100 text-red-700' },
  policy: { label: '政策法规', icon: '📚', color: 'bg-teal-100 text-teal-700' },
  tech: { label: '技术资料', icon: '📄', color: 'bg-slate-100 text-slate-700' },
  expert: { label: '专家授课', icon: '👨‍🏫', color: 'bg-cyan-100 text-cyan-700' },
  opinion: { label: '大V观点', icon: '📝', color: 'bg-amber-100 text-amber-700' },
  activity: { label: '展会活动', icon: '🎪', color: 'bg-pink-100 text-pink-700' },
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  // 添加分享功能
  usePageShare({
    title: '我的收藏 - 药通宝',
    path: '/pages/favorites/index'
  })

  useDidShow(() => {
    checkLogin()
  })

  const checkLogin = async () => {
    const token = Taro.getStorageSync('token')
    if (!token) {
      Taro.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false,
        success: () => {
          Taro.navigateBack()
        }
      })
      return
    }
    loadFavorites(token)
  }

  const loadFavorites = async (token: string) => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/favorites',
        method: 'GET',
        header: {
          'Authorization': token
        }
      })
      console.log('加载收藏结果:', res.data)
      if (res.data.code === 200) {
        setFavorites(res.data.data || [])
      } else {
        Taro.showToast({ title: res.data.msg || '加载失败', icon: 'none' })
      }
    } catch (error) {
      console.error('加载收藏失败:', error)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveFavorite = (id: number) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要取消收藏吗？',
      success: async (res) => {
        if (res.confirm) {
          const token = Taro.getStorageSync('token')
          try {
            const response = await Network.request({
              url: `/api/favorites/${id}`,
              method: 'DELETE',
              header: {
                'Authorization': token
              }
            })
            if (response.data.code === 200) {
              Taro.showToast({ title: '已取消收藏', icon: 'success' })
              setFavorites(favorites.filter(f => f.id !== id))
            } else {
              Taro.showToast({ title: response.data.msg || '操作失败', icon: 'none' })
            }
          } catch (error) {
            console.error('取消收藏失败:', error)
            Taro.showToast({ title: '操作失败', icon: 'none' })
          }
        }
      }
    })
  }

  // 点击收藏项跳转到对应页面
  const handleItemClick = (item: FavoriteItem) => {
    const { itemType, itemData } = item
    
    switch (itemType) {
      case 'herb':
        // 跳转到道地药材详情
        Taro.navigateTo({
          url: `/pages/query/index?tab=herb&herbName=${encodeURIComponent(itemData.name || itemData.herbName)}`
        })
        break
      case 'xianxian':
        // 跳转到趁鲜切制
        Taro.navigateTo({
          url: `/pages/query/index?tab=xianxian&companyName=${encodeURIComponent(itemData.companyName)}`
        })
        break
      case 'gap':
        // 跳转到GAP基地
        Taro.navigateTo({
          url: `/pages/query/index?tab=gap&gapId=${itemData.id}`
        })
        break
      case 'collection':
        // 跳转到饮片集采
        Taro.navigateTo({
          url: `/pages/query/index?tab=collection&varietyName=${encodeURIComponent(itemData.varietyName)}`
        })
        break
      case 'pharmacopoeia':
        // 跳转到药典
        Taro.navigateTo({
          url: `/pages/query/index?tab=pharmacopoeia&keyword=${encodeURIComponent(itemData.name || itemData.keyword)}`
        })
        break
      case 'trading':
        // 跳转到采销信息
        Taro.navigateTo({
          url: `/pages/query/index?tab=trading&tradingId=${itemData.id}`
        })
        break
      case 'policy':
        // 跳转到政策法规
        Taro.navigateTo({
          url: '/pages/knowledge/policy/index'
        })
        break
      case 'tech':
        // 跳转到技术资料
        Taro.navigateTo({
          url: '/pages/knowledge/tech/index'
        })
        break
      case 'expert':
        // 跳转到专家授课
        Taro.navigateTo({
          url: '/pages/knowledge/expert/index'
        })
        break
      case 'opinion':
        // 跳转到大V观点
        Taro.navigateTo({
          url: '/pages/knowledge/opinion/index'
        })
        break
      case 'activity':
        // 跳转到展会活动
        Taro.navigateTo({
          url: '/pages/knowledge/activity/index'
        })
        break
      default:
        Taro.showToast({ title: '暂不支持跳转', icon: 'none' })
    }
  }

  // 根据tab筛选
  const filteredFavorites = favorites.filter(item => {
    if (activeTab === 'all') return true
    return item.itemType === activeTab
  })

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  // 获取收藏项标题
  const getItemTitle = (item: FavoriteItem) => {
    const { itemType, itemData } = item
    switch (itemType) {
      case 'herb':
        return itemData.name || itemData.herbName || '道地药材'
      case 'xianxian':
        return itemData.companyName || '趁鲜切制企业'
      case 'gap':
        return itemData.baseName || itemData.companyName || 'GAP基地'
      case 'collection':
        return itemData.varietyName || '饮片集采'
      case 'pharmacopoeia':
        return itemData.name || itemData.keyword || '药典标准'
      case 'trading':
        return itemData.herbName || '采销信息'
      case 'policy':
        return itemData.name || '政策法规'
      case 'tech':
        return itemData.title || itemData.name || '技术资料'
      case 'expert':
        return itemData.title || '专家授课'
      case 'opinion':
        return itemData.title || '大V观点'
      case 'activity':
        return itemData.title || '展会活动'
      default:
        return '未知类型'
    }
  }

  // 获取收藏项描述
  const getItemDesc = (item: FavoriteItem) => {
    const { itemType, itemData } = item
    switch (itemType) {
      case 'herb':
        return itemData.origin || itemData.productionArea || ''
      case 'xianxian':
        return itemData.province ? `${itemData.province} ${itemData.city || ''}` : ''
      case 'gap':
        return itemData.address || ''
      case 'collection':
        return itemData.year ? `${itemData.year}年` : ''
      case 'pharmacopoeia':
        return '中国药典2025版'
      case 'trading':
        return itemData.type === 'supply' ? '供应' : '求购'
      case 'policy':
        return itemData.date || ''
      case 'tech':
        return itemData.fileType || ''
      case 'expert':
        return itemData.author || ''
      case 'opinion':
        return itemData.source || ''
      case 'activity':
        return ''
      default:
        return ''
    }
  }

  return (
    <View className="favorites-page">
      {/* 导航栏 */}
      <View className="header-section">
        <View className="header-content">
          <Text className="header-title">我的收藏</Text>
          <Text className="header-subtitle">查看您收藏的内容</Text>
        </View>
      </View>

      {/* Tab切换 */}
      <ScrollView scrollX className="tab-scroll">
        <View className="tab-container">
          <View
            className={`tab-item ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            <Text className="tab-text">全部</Text>
          </View>
          {Object.entries(typeConfig).map(([key, config]) => (
            <View
              key={key}
              className={`tab-item ${activeTab === key ? 'active' : ''}`}
              onClick={() => setActiveTab(key)}
            >
              <Text className="tab-text">{config.icon} {config.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* 内容区 */}
      <ScrollView scrollY className="content-container">
        {loading ? (
          <View className="loading-container">
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : filteredFavorites.length === 0 ? (
          <View className="empty-container">
            <Text className="empty-icon">⭐</Text>
            <Text className="empty-text">暂无收藏</Text>
            <Text className="empty-hint">在各查询结果页点击收藏按钮可添加收藏</Text>
          </View>
        ) : (
          <View className="favorites-list">
            {filteredFavorites.map(item => {
              const config = typeConfig[item.itemType] || { label: '未知', icon: '📄', color: 'bg-gray-100 text-gray-700' }
              
              return (
                <View key={item.id} className="favorite-card">
                  <View className="card-content" onClick={() => handleItemClick(item)}>
                    <View className="card-header">
                      <View className={`type-badge ${config.color}`}>
                        <Text className="type-icon">{config.icon}</Text>
                        <Text className="type-label">{config.label}</Text>
                      </View>
                      <Text className="time-text">{formatDate(item.createdAt)}</Text>
                    </View>
                    <Text className="card-title">{getItemTitle(item)}</Text>
                    {getItemDesc(item) && (
                      <Text className="card-desc">{getItemDesc(item)}</Text>
                    )}
                  </View>
                  <View className="card-actions">
                    <View 
                      className="action-btn delete-btn"
                      onClick={() => handleRemoveFavorite(item.id)}
                    >
                      <Text className="action-icon">🗑️</Text>
                    </View>
                  </View>
                </View>
              )
            })}
          </View>
        )}
      </ScrollView>
    </View>
  )
}
