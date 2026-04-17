import { useState } from 'react'
import Taro, { useDidShow } from '@tarojs/taro'
import { View, Text } from '@tarojs/components'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

interface Suggestion {
  id: number
  content: string
  link: string | null
  created_at: string
  is_read: boolean
  phone: string
  display_name: string | null
  company_name: string | null
}

export default function SuggestionsListPage() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const pageSize = 20

  // 添加分享功能
  usePageShare({
    title: '留言列表 - 药通宝',
    path: '/pages/suggestions/list/index'
  })

  useDidShow(() => {
    loadSuggestions()
  })

  const loadSuggestions = async (pageNum: number = 1) => {
    try {
      setLoading(true)
      const token = Taro.getStorageSync('token')

      const res = await Network.request({
        url: '/api/suggestions',
        data: { page: pageNum, pageSize },
        header: {
          'Authorization': token
        }
      })

      console.log('获取留言列表响应:', res.data)

      if (res.data?.code === 200 && res.data?.data) {
        setSuggestions(res.data.data.list || [])
        setTotal(res.data.data.total || 0)
      } else if (res.data?.code === 403) {
        Taro.showToast({ title: '无权限查看', icon: 'none' })
        setTimeout(() => {
          Taro.navigateBack()
        }, 1500)
      } else {
        Taro.showToast({ title: res.data?.msg || '获取失败', icon: 'none' })
      }
    } catch (error) {
      console.error('获取留言列表失败:', error)
      Taro.showToast({ title: '获取失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsRead = async (id: number) => {
    try {
      const token = Taro.getStorageSync('token')

      const res = await Network.request({
        url: `/api/suggestions/${id}/read`,
        method: 'PUT',
        header: {
          'Authorization': token
        }
      })

      if (res.data?.code === 200) {
        // 更新本地状态
        setSuggestions(prev =>
          prev.map(item =>
            item.id === id ? { ...item, is_read: true } : item
          )
        )
        Taro.showToast({ title: '已标记为已读', icon: 'success' })
      }
    } catch (error) {
      console.error('标记已读失败:', error)
    }
  }

  const handleDelete = async (id: number) => {
    const confirm = await Taro.showModal({
      title: '确认删除',
      content: '确定要删除这条留言吗？'
    })

    if (!confirm.confirm) return

    try {
      const token = Taro.getStorageSync('token')

      const res = await Network.request({
        url: `/api/suggestions/${id}`,
        method: 'DELETE',
        header: {
          'Authorization': token
        }
      })

      if (res.data?.code === 200) {
        // 从列表中移除
        setSuggestions(prev => prev.filter(item => item.id !== id))
        setTotal(prev => prev - 1)
        Taro.showToast({ title: '删除成功', icon: 'success' })
      } else {
        Taro.showToast({ title: res.data?.msg || '删除失败', icon: 'none' })
      }
    } catch (error) {
      console.error('删除留言失败:', error)
      Taro.showToast({ title: '删除失败', icon: 'none' })
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${month}-${day} ${hours}:${minutes}`
  }

  if (loading && suggestions.length === 0) {
    return (
      <View className="suggestions-list-page">
        <View className="loading-container">
          <Text className="block text-gray-500">加载中...</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="suggestions-list-page">
      {/* 返回按钮 */}
      <BackButton />

      {/* 导航栏 */}
      <View className="header-section">
        <View className="header-content">
          <Text className="header-title">共建共享</Text>
          <Text className="header-subtitle">查看用户反馈与建议</Text>
        </View>
      </View>

      {suggestions.length === 0 ? (
        <View className="empty-container">
          <Text className="block text-gray-400">暂无留言</Text>
        </View>
      ) : (
        <>
          <View className="total-bar">
            <Text className="block text-gray-500 text-sm">共 {total} 条留言</Text>
          </View>

          {suggestions.map((item) => (
            <View key={item.id} className={`suggestion-card ${item.is_read ? 'read' : 'unread'}`}>
              <View className="card-header">
                <View className="user-info">
                  <Text className="user-name">
                    {item.display_name || item.phone}
                  </Text>
                  {item.company_name && (
                    <Text className="company-name">{item.company_name}</Text>
                  )}
                </View>
                <Text className="time-text">{formatDate(item.created_at)}</Text>
              </View>

              <View className="card-content">
                <Text className="block text-gray-800 text-base">{item.content}</Text>
              </View>

              {item.link && (
                <View className="card-link">
                  <Text className="link-text">链接：{item.link}</Text>
                </View>
              )}

              <View className="card-footer">
                {!item.is_read && (
                  <View
                    className="mark-read-btn"
                    onClick={() => handleMarkAsRead(item.id)}
                  >
                    <Text className="block text-green-600 text-sm">标记为已读</Text>
                  </View>
                )}
                <View
                  className="delete-btn"
                  onClick={() => handleDelete(item.id)}
                >
                  <Text className="block text-red-500 text-sm">删除</Text>
                </View>
              </View>

              {!item.is_read && <View className="unread-dot" />}
            </View>
          ))}
        </>
      )}
    </View>
  )
}
