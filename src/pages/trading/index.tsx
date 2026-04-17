import { View, Text, ScrollView, Input } from '@tarojs/components'
import { useState, useEffect, useCallback } from 'react'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { Network } from '@/network'
import FavoriteButton from '@/components/FavoriteButton'
import './index.scss'

type PostType = 'demand' | 'supply'
type PostStatus = 'pending' | 'in_progress' | 'completed'

type TradingPost = {
  id: number
  type: PostType
  herb_name: string
  quantity: number
  unit: string
  price?: number
  requirements?: string[]
  contact_person: string
  contact_phone: string
  contact_wechat?: string
  province?: string
  city?: string
  address?: string
  description?: string
  photos?: string[]
  status: PostStatus
  created_at: string
  updated_at: string
  specification?: string
  origin_province?: string
  origin_city?: string
  origin_county?: string
  origin_requirement?: string
  invoice_type?: string
  payment_type?: string
  package_type?: string
  company_name?: string  // 发布者公司名称
}

// 要求映射
const REQUIREMENT_LABELS: Record<string, string> = {
  gap: 'GAP药材',
  daodi: '道地药材',
  xianxian: '趁鲜资格',
  jicai: '集采品种',
  suyuan: '溯源码'
}

const TradingPage = () => {
  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 中药材采销信息发布与查询',
    path: '/pages/trading/index'
  }))

  // 配置分享到朋友圈
  useShareTimeline(() => ({
    title: '药通宝 - 中药材采销信息发布与查询',
    query: '',
    imageUrl: ''
  }))

  const [postType, setPostType] = useState<PostType>('supply')
  const [posts, setPosts] = useState<TradingPost[]>([])
  const [loading, setLoading] = useState(false)
  const [herbNameKeyword, setHerbNameKeyword] = useState('')
  const [contactPersonKeyword, setContactPersonKeyword] = useState('')
  // 统计数据（用于选项卡显示）
  const [counts, setCounts] = useState({ demand: 0, supply: 0 })

  // 加载列表
  const loadPosts = useCallback(async () => {
    setLoading(true)
    try {
      // 构建请求参数（只传递有值的参数，避免 undefined 被序列化为字符串 "undefined"）
      const requestData: Record<string, string> = { type: postType }
      if (herbNameKeyword?.trim()) {
        requestData.herb_name = herbNameKeyword.trim()
      }
      if (contactPersonKeyword?.trim()) {
        requestData.contact_person = contactPersonKeyword.trim()
      }
      
      // 使用v2版本API绕过Coze平台缓存
      const res = await Network.request({
        url: '/api/trading/posts-v2',
        method: 'GET',
        data: requestData
      })

      if (res.data && res.data.code === 200) {
        setPosts(res.data.data || [])
      } else {
        Taro.showToast({
          title: res.data?.msg || '加载失败',
          icon: 'none'
        })
      }
    } catch (error) {
      console.error('加载失败:', error)
      Taro.showToast({
        title: '加载失败，请稍后重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }, [postType, herbNameKeyword, contactPersonKeyword])

  // 加载统计数据
  const loadCounts = useCallback(async () => {
    try {
      const [demandRes, supplyRes] = await Promise.all([
        Network.request({
          url: '/api/trading/posts-v2',
          method: 'GET',
          data: { type: 'demand' },
          header: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        }),
        Network.request({
          url: '/api/trading/posts-v2',
          method: 'GET',
          data: { type: 'supply' },
          header: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0'
          }
        })
      ])
      
      setCounts({
        demand: demandRes.data?.data?.length || 0,
        supply: supplyRes.data?.data?.length || 0
      })
    } catch (error) {
      console.error('加载统计失败:', error)
    }
  }, [])

  // 切换 postType 时重新加载
  useEffect(() => {
    loadPosts()
    loadCounts()
  }, [loadPosts, loadCounts])

  // 跳转到发布页面
  const handlePublish = () => {
    // 检查登录状态
    const token = Taro.getStorageSync('token')
    if (!token) {
      Taro.showToast({
        title: '请先登录',
        icon: 'none'
      })
      setTimeout(() => {
        Taro.navigateTo({
          url: '/pages/login/index'
        })
      }, 1500)
      return
    }

    // 跳转到发布页面
    Taro.navigateTo({
      url: '/pages/profile/publish-trading/index'
    })
  }

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  }

  return (
    <ScrollView className="trading-page" scrollY showScrollbar={false}>
      {/* 顶部标题区 */}
      <View className="header-section">
        <View className="header-content">
          <Text className="header-title">中药材采销信息</Text>
          <Text className="header-subtitle">发布和查询中药材采购供应信息</Text>
        </View>
      </View>

      {/* 类型切换卡片 */}
      <View className="type-switcher">
        <View className="type-tabs">
          <View
            className={`type-tab demand ${postType === 'demand' ? 'active demand' : ''}`}
            onClick={() => setPostType('demand')}
          >
            <Text className="type-tab-icon">📦</Text>
            <Text className="type-tab-text">采购信息</Text>
            <View className="type-tab-count">
              <Text className="type-tab-count-num">{counts.demand}</Text>
              <Text className="type-tab-count-unit">条</Text>
            </View>
          </View>
          <View
            className={`type-tab supply ${postType === 'supply' ? 'active supply' : ''}`}
            onClick={() => setPostType('supply')}
          >
            <Text className="type-tab-icon">🌿</Text>
            <Text className="type-tab-text">供应信息</Text>
            <View className="type-tab-count">
              <Text className="type-tab-count-num">{counts.supply}</Text>
              <Text className="type-tab-count-unit">条</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 搜索区域 */}
      <View className="search-section">
        <View className="search-card">
          <View className="search-row">
            <View className="search-input-group">
              <Text className="search-input-label">药材名称</Text>
              <View className="search-input-box">
                <Input
                  className="search-input"
                  placeholder="请输入药材名称"
                  value={herbNameKeyword}
                  onInput={(e) => setHerbNameKeyword(e.detail.value)}
                />
              </View>
            </View>
            <View className="search-input-group">
              <Text className="search-input-label">发布单位</Text>
              <View className="search-input-box">
                <Input
                  className="search-input"
                  placeholder="请输入发布单位名称"
                  value={contactPersonKeyword}
                  onInput={(e) => setContactPersonKeyword(e.detail.value)}
                />
              </View>
            </View>
            <View className="search-button" onClick={loadPosts}>
              <Text className="search-button-icon">🔍</Text>
              <Text className="search-button-text">搜索</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 列表内容 */}
      {loading ? (
        <View className="loading-container">
          <View className="loading-spinner" />
          <Text className="loading-text">加载中...</Text>
        </View>
      ) : posts.length > 0 ? (
        <View className="posts-list">
          {posts.map((post) => (
            <View
              key={post.id}
              className="post-card"
              onClick={() => {
                Taro.navigateTo({
                  url: `/pages/trading/detail/index?id=${post.id}`
                })
              }}
            >
              {/* 头部：类型标签 + 药材名称 + 收藏 */}
              <View className="post-card-header">
                <View className="post-title-section">
                  <Text className={`post-type-badge ${post.type}`}>
                    {post.type === 'demand' ? '采购' : '供应'}
                  </Text>
                  <Text className="post-herb-name">{post.herb_name}</Text>
                </View>
                <View
                  className="favorite-btn-wrap"
                  onClick={(e) => e.stopPropagation()}
                >
                  <FavoriteButton
                    itemType="trading"
                    itemId={String(post.id)}
                    itemData={{
                      id: post.id,
                      type: post.type,
                      herbName: post.herb_name,
                      quantity: post.quantity,
                      unit: post.unit,
                      price: post.price,
                      contactPerson: post.contact_person,
                      province: post.province,
                      city: post.city,
                      description: post.description
                    }}
                    size="small"
                  />
                </View>
              </View>

              {/* 必填信息展示 */}
              <View className="post-required-info">
                {/* 规格和数量在同一行 */}
                <View className="required-row">
                  <View className="required-item">
                    <Text className="required-label">规格</Text>
                    <Text className="required-value">{post.specification || '-'}</Text>
                  </View>
                  <View className="required-item">
                    <Text className="required-label">数量</Text>
                    <Text className="required-value highlight">{post.quantity} {post.unit}</Text>
                  </View>
                </View>

                {/* 产地 - 仅供应信息显示，与说明/要求同行 */}
                {post.type === 'supply' && (
                  <View className="required-row">
                    <Text className="required-label">产地</Text>
                    <Text className="required-value">
                      {post.origin_province ? `${post.origin_province} ${post.origin_city || ''} ${post.origin_county || ''}` : '-'}
                    </Text>
                  </View>
                )}

                {/* 说明/要求 */}
                <View className="required-row">
                  <Text className="required-label">{post.type === 'supply' ? '说明' : '要求'}</Text>
                  {post.requirements && post.requirements.length > 0 ? (
                    <View className="required-tags">
                      {post.requirements.map((req, index) => (
                        <View key={index} className="requirement-tag">
                          <Text className="requirement-tag-text">
                            {REQUIREMENT_LABELS[req] || req}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text className="required-value">-</Text>
                  )}
                </View>
              </View>

              {/* 选填信息 */}
              <View className="post-optional-info">
                {/* 价格 */}
                {post.price ? (
                  <View className="optional-item">
                    <Text className="optional-label">价格</Text>
                    <Text className="optional-value price">¥{post.price}/{post.unit}</Text>
                  </View>
                ) : (
                  <View className="optional-item" />
                )}

                {/* 发布日期 - 始终靠右 */}
                <View className="optional-item date-item">
                  <Text className="optional-label">发布日期</Text>
                  <Text className="optional-value">{formatDate(post.created_at)}</Text>
                </View>
              </View>

              {/* 查看详情提示 + 公司名称 */}
              <View className="post-footer">
                {post.company_name && (
                  <Text className="company-name">{post.company_name}</Text>
                )}
                <Text className="hint-text">点击查看详情 ›</Text>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View className="empty-container">
          <Text className="empty-icon">📭</Text>
          <Text className="empty-text">暂无{postType === 'demand' ? '采购' : '供应'}信息</Text>
          <Text className="empty-hint">点击下方按钮发布第一条信息</Text>
        </View>
      )}

      {/* 底部发布按钮 */}
      <View className="publish-button-container">
        <View className="publish-button" onClick={handlePublish}>
          <Text className="block text-white font-bold text-[32rpx]">我要发布</Text>
        </View>
      </View>
    </ScrollView>
  )
}

export default TradingPage
