import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { useState, useEffect, useCallback } from 'react'
import { Network } from '@/network'
import FavoriteButton from '@/components/FavoriteButton'
import './index.scss'

interface Category {
  id: string
  name: string
  icon: string
  count: number
  available: boolean
}

interface IndustryPost {
  id: number
  category: string
  categoryName: string
  title: string
  content: string
  contactName: string
  contactPhone: string
  companyName: string
  photoUrl: string
  createdAt: string
}

// 产业链分类卡片数据
const industryCategoryCards = [
  { id: 'seed', name: '种子种苗', icon: '🌱' },
  { id: 'fertilizer', name: '肥料农药', icon: '🌾' },
  { id: 'machinery', name: '病虫草害', icon: '🚜' },
  { id: 'testing', name: '检验检测', icon: '🔬' },
  { id: 'service', name: '技术服务', icon: '🤝' },
  { id: 'tech', name: '土地厂房', icon: '🏭' },
  { id: 'equipment', name: '机械设备', icon: '⚙️' },
  { id: 'all', name: '全部', icon: '📋' }
]

const categoryNames: Record<string, string> = {
  seed: '种子种苗',
  fertilizer: '肥料农药',
  machinery: '病虫草害',
  testing: '检验检测',
  service: '技术服务',
  tech: '土地厂房',
  equipment: '机械设备',
  all: '全部'
}

export default function KnowledgePage() {
  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 产业综合服务平台',
    path: '/pages/knowledge/index'
  }))

  // 配置分享到朋友圈
  useShareTimeline(() => ({
    title: '药通宝 - 中药材产业综合服务平台',
    query: '',
    imageUrl: ''
  }))

  // 从本地存储读取上次的 Tab 状态，默认为 knowledge
  const savedTab = Taro.getStorageSync('knowledge_active_tab') || 'knowledge'
  
  // 顶部 Tab 状态
  const [activeTab, setActiveTab] = useState<'knowledge' | 'industry'>(savedTab)
  
  // 知识库状态
  const [updateDate, setUpdateDate] = useState<string>('')
  const [categories, setCategories] = useState<Category[]>([
    { id: 'policy', name: '政策法规', icon: '📚', count: 32, available: true },
    { id: 'expert', name: '专家授课', icon: '👨‍🏫', count: 0, available: true },
    { id: 'opinion', name: '大V观点', icon: '📝', count: 0, available: true },
    { id: 'activity', name: '展会活动', icon: '🎪', count: 0, available: true },
    { id: 'tech', name: '技术资料', icon: '📄', count: 0, available: true }
  ])

  // 产业链状态
  const [activeIndustryCategory, setActiveIndustryCategory] = useState('all')
  const [industryPosts, setIndustryPosts] = useState<IndustryPost[]>([])
  const [industryLoading, setIndustryLoading] = useState(false)
  const [industryCategoryStats, setIndustryCategoryStats] = useState<Record<string, number>>({})

  const loadCategoryCounts = async () => {
    try {
      const res = await Network.request({
        url: '/api/knowledge/category-counts',
        method: 'GET'
      })

      if (res.data?.data) {
        setCategories(prev => prev.map(cat => ({
          ...cat,
          count: res.data.data[cat.id] || cat.count
        })))
      }
    } catch (error) {
      console.error('获取分类数量失败:', error)
    }
  }

  const loadUpdateDate = async () => {
    try {
      const res = await Network.request({
        url: '/api/knowledge/update-date',
        method: 'GET'
      })

      if (res.data?.data?.updateDate) {
        setUpdateDate(res.data.data.updateDate)
      }
    } catch (error) {
      console.error('获取更新日期失败:', error)
      setUpdateDate('2025年3月15日')
    }
  }

  const loadIndustryPosts = useCallback(async () => {
    try {
      setIndustryLoading(true)
      const url = activeIndustryCategory === 'all' 
        ? '/api/industry/posts'
        : `/api/industry/posts?category=${activeIndustryCategory}`
      
      const res = await Network.request({
        url,
        method: 'GET'
      })

      if (res.data?.code === 200) {
        setIndustryPosts(res.data.data || [])
      }
    } catch (error) {
      console.error('获取产业链信息失败:', error)
      setIndustryPosts([])
    } finally {
      setIndustryLoading(false)
    }
  }, [activeIndustryCategory])

  const loadIndustryCategoryStats = async () => {
    try {
      const res = await Network.request({
        url: '/api/industry/stats',
        method: 'GET'
      })

      if (res.data?.code === 200 && res.data?.data) {
        setIndustryCategoryStats(res.data.data)
      }
    } catch (error) {
      console.error('获取产业链分类统计失败:', error)
    }
  }

  useEffect(() => {
    loadCategoryCounts()
    loadUpdateDate()
    loadIndustryCategoryStats()
  }, [])

  useEffect(() => {
    if (activeTab === 'industry') {
      loadIndustryPosts()
    }
  }, [activeTab, loadIndustryPosts])

  const handleCategoryClick = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId)
    
    if (!category?.available) {
      Taro.showToast({ title: '该分类正在建设中', icon: 'none' })
      return
    }

    const routes: Record<string, string> = {
      policy: '/pages/knowledge/policy/index',
      expert: '/pages/knowledge/expert/index',
      opinion: '/pages/knowledge/opinion/index',
      activity: '/pages/knowledge/activity/index',
      tech: '/pages/knowledge/tech/index'
    }

    if (routes[categoryId]) {
      Taro.navigateTo({ url: routes[categoryId] })
    }
  }

  const handleIndustryCategoryClick = (categoryId: string) => {
    setActiveIndustryCategory(categoryId)
  }

  const handlePublish = () => {
    const token = Taro.getStorageSync('token')
    if (!token) {
      Taro.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => {
        Taro.navigateTo({ url: '/pages/login/index' })
      }, 1500)
      return
    }
    Taro.navigateTo({ url: '/pages/industry/publish/index' })
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  }

  return (
    <View className="knowledge-page">
      {/* 顶部 Tab 切换 - 参照采销页面样式 */}
      <View className="tab-switcher">
        <View className="tab-container">
          <View 
            className={`tab-item knowledge ${activeTab === 'knowledge' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('knowledge')
              Taro.setStorageSync('knowledge_active_tab', 'knowledge')
            }}
          >
            <Text className="tab-icon">📚</Text>
            <Text className="tab-label">知识库</Text>
          </View>
          <View 
            className={`tab-item industry ${activeTab === 'industry' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('industry')
              Taro.setStorageSync('knowledge_active_tab', 'industry')
            }}
          >
            <Text className="tab-icon">🏭</Text>
            <Text className="tab-label">产业链</Text>
          </View>
        </View>
      </View>

      {/* 知识库内容 */}
      {activeTab === 'knowledge' && (
        <ScrollView className="page-content" scrollY showScrollbar={false}>
          {/* 标题栏 */}
          <View className="header-section knowledge-header">
            <Text className="header-title">知识库</Text>
            <Text className="header-subtitle">中药材行业专业知识平台</Text>
          </View>

          {/* 分类列表 */}
          <View className="category-grid">
            {categories.map((category) => (
              <View 
                key={category.id} 
                className={`category-card ${category.available ? '' : 'disabled'}`} 
                onClick={() => handleCategoryClick(category.id)}
              >
                <View className="card-icon">
                  <Text>{category.icon}</Text>
                </View>
                <Text className="card-name">{category.name}</Text>
                {category.count > 0 && (
                  <Text className="card-count">{category.count} 篇</Text>
                )}
              </View>
            ))}
          </View>

          {/* 更新日期 */}
          {updateDate && (
            <View className="update-date">
              <Text className="update-text">最近更新：{updateDate}</Text>
            </View>
          )}

          {/* 分享共建按钮 */}
          <View className="share-build-section">
            <View className="share-build-btn" onClick={() => {
              const token = Taro.getStorageSync('token')
              if (!token) {
                Taro.showToast({ title: '请先登录', icon: 'none' })
                setTimeout(() => Taro.navigateTo({ url: '/pages/login/index' }), 1500)
                return
              }
              Taro.navigateTo({ url: '/pages/knowledge/share/index' })
            }}
            >
              <Text className="share-build-icon">📤</Text>
              <Text className="share-build-text">分享共建</Text>
            </View>
          </View>

          <View className="bottom-spacer" />
        </ScrollView>
      )}

      {/* 产业链内容 */}
      {activeTab === 'industry' && (
        <ScrollView className="page-content" scrollY showScrollbar={false}>
          {/* 标题栏 */}
          <View className="header-section industry-header">
            <Text className="header-title">产业链</Text>
            <Text className="header-subtitle">产业资源合作对接平台</Text>
          </View>

          {/* 分类卡片 */}
          <View className="category-grid industry-grid">
            {industryCategoryCards.map((category) => (
              <View 
                key={category.id}
                className={`category-card industry-card ${activeIndustryCategory === category.id ? 'selected' : ''}`}
                onClick={() => handleIndustryCategoryClick(category.id)}
              >
                <View className="card-icon">
                  <Text>{category.icon}</Text>
                </View>
                <Text className="card-name">{category.name}</Text>
                {industryCategoryStats[category.id] > 0 && (
                  <Text className="card-count">{industryCategoryStats[category.id]} 条</Text>
                )}
              </View>
            ))}
          </View>

          {/* 发布和管理按钮 */}
          <View className="publish-section">
            <View className="publish-btn" onClick={handlePublish}>
              <Text className="publish-icon">✏️</Text>
              <Text className="publish-text">发布对接信息</Text>
            </View>
            <View className="publish-btn manage-btn" onClick={() => Taro.navigateTo({ url: '/pages/industry/manage/index' })}>
              <Text className="publish-icon">📋</Text>
              <Text className="publish-text">管理对接信息</Text>
            </View>
          </View>

          {/* 对接信息列表 */}
          <View className="posts-section">
            <View className="section-header">
              <Text className="section-title">
                {activeIndustryCategory === 'all' ? '最新对接' : categoryNames[activeIndustryCategory]}
              </Text>
              {industryPosts.length > 0 && (
                <Text className="section-count">共 {industryPosts.length} 条</Text>
              )}
            </View>

            {industryLoading ? (
              <View className="loading-container">
                <Text className="loading-text">加载中...</Text>
              </View>
            ) : industryPosts.length === 0 ? (
              <View className="empty-container">
                <Text className="empty-icon">📋</Text>
                <Text className="empty-text">暂无对接信息</Text>
                <Text className="empty-subtext">点击上方按钮发布您的对接需求</Text>
              </View>
            ) : (
              <View className="posts-list">
                {industryPosts.map(post => (
                  <View 
                    key={post.id} 
                    className="post-card"
                    onClick={() => Taro.navigateTo({ url: `/pages/industry/detail/index?id=${post.id}` })}
                  >
                    {/* 顶部：分类 + 日期 + 收藏 */}
                    <View className="post-header">
                      <View className="post-category">
                        <Text className="category-tag">{categoryNames[post.category] || post.categoryName}</Text>
                      </View>
                      <View className="post-header-right">
                        <Text className="post-date">{formatDate(post.createdAt)}</Text>
                        <View className="favorite-wrapper" onClick={(e) => e.stopPropagation()}>
                          <FavoriteButton 
                            itemType="industry" 
                            itemId={String(post.id)}
                            itemData={{
                              title: post.title,
                              category: post.category,
                              categoryName: post.categoryName,
                              contactName: post.contactName,
                              contactPhone: post.contactPhone
                            }}
                            size="small"
                          />
                        </View>
                      </View>
                    </View>
                    
                    {/* 标题 */}
                    <Text className="post-title">{post.title}</Text>
                    
                    {/* 公司信息 */}
                    {post.companyName && (
                      <View className="post-company">
                        <Text className="company-icon">🏢</Text>
                        <Text className="company-name">{post.companyName}</Text>
                      </View>
                    )}
                    
                    {/* 内容摘要 */}
                    <Text className="post-content">{post.content}</Text>
                    
                    {/* 底部信息 */}
                    <View className="post-footer">
                      <View className="contact-info">
                        <Text className="contact-icon">👤</Text>
                        <Text className="contact-name">{post.contactName}</Text>
                      </View>
                      <Text className="click-hint">查看详情 ›</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View className="bottom-spacer" />
        </ScrollView>
      )}
    </View>
  )
}
