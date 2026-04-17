import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { Network } from '@/network'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

interface TradingPost {
  id: number
  type: string
  herb_name: string
  quantity: number
  unit: string
  price: number | null
  requirements?: string[]
  contact_person: string
  contact_phone: string
  contact_wechat: string | null
  province: string | null
  city: string | null
  address: string | null
  description: string | null
  status: string
  created_at: string
  updated_at: string
}

// 要求映射
const REQUIREMENT_LABELS: Record<string, string> = {
  gap: 'GAP药材',
  daodi: '道地药材',
  xianxian: '趁鲜资格',
  jicai: '集采品种',
  suyuan: '溯源码'
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: '待交易', className: 'status-pending' },
  in_progress: { label: '进行中', className: 'status-progress' },
  completed: { label: '已完成', className: 'status-completed' },
  cancelled: { label: '已取消', className: 'status-cancelled' },
}

export default function MyPosts() {
  const [posts, setPosts] = useState<TradingPost[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [userToken, setUserToken] = useState<string | null>(null)

  // 添加分享功能
  usePageShare({
    title: '我的发布 - 药通宝',
    path: '/pages/my-posts/index'
  })

  useDidShow(() => {
    checkLogin()
  })

  // 检查登录状态
  const checkLogin = async () => {
    try {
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
      setUserToken(token)
      loadPosts(token)
    } catch (error) {
      console.error('检查登录状态失败:', error)
      Taro.navigateBack()
    }
  }

  // 加载我的发布
  const loadPosts = async (token: string) => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/trading/my-posts',
        method: 'GET',
        header: {
          'Authorization': token
        }
      })
      console.log('加载我的发布结果:', res.data)
      if (res.data.code === 200) {
        setPosts(res.data.data || [])
      } else if (res.data.code === 401) {
        Taro.showModal({
          title: '提示',
          content: '登录已过期，请重新登录',
          showCancel: false,
          success: () => {
            Taro.removeStorageSync('token')
            Taro.removeStorageSync('user_info')
            Taro.navigateBack()
          }
        })
      } else {
        Taro.showToast({ title: res.data.msg || '加载失败', icon: 'none' })
      }
    } catch (error) {
      console.error('加载我的发布失败:', error)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  // 删除发布
  const handleDelete = (id: number) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这条信息吗？此操作无法撤销。',
      success: async (res) => {
        if (res.confirm) {
          try {
            const response = await Network.request({
              url: `/api/trading/posts/${id}`,
              method: 'DELETE',
              header: {
                'Authorization': userToken
              }
            })
            console.log('删除结果:', response.data)
            if (response.data.code === 200) {
              Taro.showToast({ title: '删除成功', icon: 'success' })
              setPosts(posts.filter(p => p.id !== id))
            } else {
              Taro.showToast({ title: response.data.msg || '删除失败', icon: 'none' })
            }
          } catch (error) {
            console.error('删除失败:', error)
            Taro.showToast({ title: '删除失败', icon: 'none' })
          }
        }
      }
    })
  }

  // 更新状态
  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      const res = await Network.request({
        url: `/api/trading/posts/${id}/status`,
        method: 'PUT',
        data: { status },
        header: {
          'Authorization': userToken
        }
      })
      console.log('更新状态结果:', res.data)
      if (res.data.code === 200) {
        Taro.showToast({ title: '状态更新成功', icon: 'success' })
        setPosts(posts.map(p => p.id === id ? { ...p, status } : p))
      } else {
        Taro.showToast({ title: res.data.msg || '更新失败', icon: 'none' })
      }
    } catch (error) {
      console.error('更新状态失败:', error)
      Taro.showToast({ title: '更新失败', icon: 'none' })
    }
  }

  // 编辑发布
  const handleEdit = (post: TradingPost) => {
    Taro.navigateTo({
      url: `/pages/profile/publish-trading/index?editId=${post.id}`
    })
  }

  // 根据tab筛选
  const filteredPosts = posts.filter(post => {
    if (activeTab === 'all') return true
    if (activeTab === 'supply') return post.type === 'supply'
    if (activeTab === 'demand') return post.type === 'demand'
    return true
  })

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  return (
    <View className="my-posts-page">
      {/* 导航栏 */}
      <View className="header-section">
        <View className="header-content">
          <Text className="header-title">我的发布</Text>
          <Text className="header-subtitle">管理您发布的采销信息</Text>
        </View>
      </View>

      {/* Tab切换 */}
      <View className="tab-container">
        {[
          { key: 'all', label: '全部' },
          { key: 'supply', label: '供应' },
          { key: 'demand', label: '求购' },
        ].map(tab => (
          <View
            key={tab.key}
            className={`tab-item ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            <Text className="tab-text">{tab.label}</Text>
          </View>
        ))}
      </View>

      {/* 内容区 */}
      <ScrollView scrollY className="content-container">
        {loading ? (
          <View className="loading-container">
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : filteredPosts.length === 0 ? (
          <View className="empty-container">
            <Text className="empty-icon">📦</Text>
            <Text className="empty-text">暂无发布记录</Text>
          </View>
        ) : (
          <View className="posts-list">
            {filteredPosts.map(post => {
              const statusInfo = statusConfig[post.status] || statusConfig.pending
              
              return (
                <View key={post.id} className="post-card">
                  {/* 顶部：类型和状态 */}
                  <View className="post-header">
                    <View className={`type-tag ${post.type === 'supply' ? 'supply' : 'demand'}`}>
                      <Text className="type-tag-text">
                        {post.type === 'supply' ? '供应' : '求购'}
                      </Text>
                    </View>
                    <View className={`status-tag ${statusInfo.className}`}>
                      <Text className="status-tag-text">{statusInfo.label}</Text>
                    </View>
                  </View>

                  {/* 药材信息 */}
                  <View className="post-info">
                    <Text className="herb-name">{post.herb_name}</Text>
                    <Text className="info-text">
                      数量：{post.quantity}{post.unit}
                      {post.price && ` · 单价：¥${post.price}/${post.unit}`}
                    </Text>
                  </View>

                  {/* 地区 */}
                  {(post.province || post.city) && (
                    <Text className="location-text">
                      📍 {post.province || ''}{post.city ? ` ${post.city}` : ''}
                    </Text>
                  )}

                  {/* 要求 */}
                  {post.requirements && post.requirements.length > 0 && (
                    <View className="requirements-info">
                      <Text className="requirements-label">要求：</Text>
                      <View className="requirements-tags">
                        {post.requirements.map((req, index) => (
                          <View key={index} className="requirement-tag">
                            <Text className="requirement-tag-text">
                              {REQUIREMENT_LABELS[req] || req}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* 备注说明 */}
                  {post.description && (
                    <View className="description-info">
                      <Text className="description-label">备注：</Text>
                      <Text className="description-text">{post.description}</Text>
                    </View>
                  )}

                  {/* 联系方式 */}
                  <View className="contact-info">
                    <Text className="contact-text">联系人：{post.contact_person}</Text>
                    <Text className="contact-text">电话：{post.contact_phone}</Text>
                  </View>

                  {/* 发布时间 */}
                  <Text className="time-text">
                    发布时间：{formatDate(post.created_at)}
                  </Text>

                  {/* 状态切换 */}
                  <View className="status-actions">
                    <View
                      className={`status-btn ${post.status === 'pending' ? 'active' : ''}`}
                      onClick={() => post.status !== 'pending' && handleUpdateStatus(post.id, 'pending')}
                    >
                      <Text className="status-btn-text">待交易</Text>
                    </View>
                    <View
                      className={`status-btn ${post.status === 'completed' ? 'active' : ''}`}
                      onClick={() => post.status !== 'completed' && handleUpdateStatus(post.id, 'completed')}
                    >
                      <Text className="status-btn-text">已完成</Text>
                    </View>
                  </View>

                  {/* 操作按钮 */}
                  <View className="action-buttons">
                    <View className="edit-btn" onClick={() => handleEdit(post)}>
                      <Text className="edit-btn-text">编辑</Text>
                    </View>
                    <View className="delete-btn" onClick={() => handleDelete(post.id)}>
                      <Text className="delete-btn-text">删除</Text>
                    </View>
                  </View>
                </View>
              )
            })}
          </View>
        )}
      </ScrollView>

      {/* 底部发布按钮 */}
      <View className="bottom-btn-container">
        <View 
          className="bottom-btn"
          onClick={() => Taro.navigateTo({ url: '/pages/profile/publish-trading/index' })}
        >
          <Text className="bottom-btn-text">发布新信息</Text>
        </View>
      </View>
    </View>
  )
}
