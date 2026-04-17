import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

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
  status: string
}

const categoryNames: Record<string, string> = {
  seed: '种子种苗',
  fertilizer: '肥料农药',
  machinery: '病虫草害',
  testing: '检验检测',
  service: '技术服务',
  tech: '土地厂房',
  equipment: '机械设备'
}

export default function ManageIndustryPage() {
  const [posts, setPosts] = useState<IndustryPost[]>([])
  const [loading, setLoading] = useState(true)

  // 添加分享功能
  usePageShare({
    title: '管理对接信息 - 药通宝',
    path: '/pages/industry/manage/index'
  })

  useEffect(() => {
    loadUserPosts()
  }, [])

  const loadUserPosts = async () => {
    try {
      setLoading(true)
      const token = Taro.getStorageSync('token')
      
      if (!token) {
        Taro.showToast({ title: '请先登录', icon: 'none' })
        setTimeout(() => Taro.navigateBack(), 1500)
        return
      }

      const res = await Network.request({
        url: '/api/industry/user/posts',
        method: 'GET',
        header: {
          'Authorization': token
        }
      })

      console.log('管理页面接口返回:', res.data)
      
      if (res.data?.code === 200) {
        // 过滤掉已删除的记录
        const validPosts = (res.data.data || []).filter((post: IndustryPost) => post.status !== 'deleted')
        setPosts(validPosts)
      } else {
        Taro.showToast({ title: res.data?.msg || '加载失败', icon: 'none' })
      }
    } catch (error) {
      console.error('加载用户对接信息失败:', error)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (post: IndustryPost) => {
    // 跳转到编辑页面，传递帖子ID
    Taro.navigateTo({ 
      url: `/pages/industry/publish/index?id=${post.id}&category=${post.category}&title=${encodeURIComponent(post.title)}&content=${encodeURIComponent(post.content)}&contactName=${encodeURIComponent(post.contactName)}&contactPhone=${post.contactPhone}&companyName=${encodeURIComponent(post.companyName || '')}&photoUrl=${encodeURIComponent(post.photoUrl || '')}`
    })
  }

  const handleDelete = (post: IndustryPost) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除"${post.title}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          try {
            const token = Taro.getStorageSync('token')
            const deleteRes = await Network.request({
              url: `/api/industry/posts/${post.id}`,
              method: 'DELETE',
              header: {
                'Authorization': token
              }
            })

            if (deleteRes.data?.code === 200) {
              Taro.showToast({ title: '删除成功', icon: 'success' })
              // 立即从列表中移除该记录
              setPosts(prev => prev.filter(p => p.id !== post.id))
            } else {
              Taro.showToast({ title: deleteRes.data?.msg || '删除失败', icon: 'none' })
            }
          } catch (error) {
            console.error('删除失败:', error)
            Taro.showToast({ title: '删除失败', icon: 'none' })
          }
        }
      }
    })
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  return (
    <View className="manage-page">
      <BackButton />
      
      {/* 头部 */}
      <View className="header-section">
        <Text className="header-title">管理对接信息</Text>
        <Text className="header-subtitle">修改或删除您发布的对接信息</Text>
      </View>

      {/* 列表 */}
      <View className="posts-container">
        {loading ? (
          <View className="loading-container">
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : posts.length === 0 ? (
          <View className="empty-container">
            <Text className="empty-icon">📋</Text>
            <Text className="empty-text">暂无发布的对接信息</Text>
          </View>
        ) : (
          posts.map(post => (
            <View key={post.id} className="post-item">
              <View className="post-header">
                <View className="post-category">
                  <Text className="category-tag">{categoryNames[post.category] || post.categoryName}</Text>
                </View>
                <Text className="post-date">{formatDate(post.createdAt)}</Text>
              </View>
              
              <Text className="post-title">{post.title}</Text>
              <Text className="post-content">{post.content}</Text>
              
              <View className="post-actions">
                <View className="action-btn edit-btn" onClick={() => handleEdit(post)}>
                  <Text className="action-text">修改</Text>
                </View>
                <View className="action-btn delete-btn" onClick={() => handleDelete(post)}>
                  <Text className="action-text">删除</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </View>

      <View className="bottom-spacer" />
    </View>
  )
}
