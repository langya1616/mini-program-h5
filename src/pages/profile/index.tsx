import { useState } from 'react'
import Taro, { useShareAppMessage, useShareTimeline, useDidShow } from '@tarojs/taro'
import { View, Text, Image } from '@tarojs/components'
import { Network } from '@/network'
import { chooseAndCompressImages } from '@/utils/imageCompress'
import './index.scss'

interface UserInfo {
  id: number
  phone: string
  role: string
  display_name?: string
  avatar_url?: string
  company_name?: string
  user_type?: string
  bio?: string
}

export default function ProfilePage() {
  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 全国道地药材查询小程序',
    path: '/pages/index/index'
  }))

  // 配置分享到朋友圈
  useShareTimeline(() => ({
    title: '药通宝 - 全国道地药材查询小程序',
    query: '',
    imageUrl: ''
  }))

  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  // 每次页面显示时检查登录状态
  useDidShow(() => {
    loadUserInfo()
  })

  const loadUserInfo = async () => {
    const token = Taro.getStorageSync('token')

    if (!token) {
      // 未登录，跳转到登录页
      setLoading(false)
      return
    }

    try {
      const res = await Network.request({
        url: '/api/user/info',
        header: {
          'Authorization': token
        }
      })

      console.log('获取用户信息:', res.data)

      if (res.data?.data) {
        setUserInfo(res.data.data)
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 上传头像（自动压缩至1MB以内）
  const handleUploadAvatar = async () => {
    if (uploading) return

    try {
      setUploading(true)
      
      // 使用压缩工具选择并压缩图片
      const results = await chooseAndCompressImages({
        count: 1,
        compressConfig: {
          maxSize: 1 * 1024 * 1024 // 压缩至1MB以内
        }
      })
      
      if (results.length === 0) {
        setUploading(false)
        return
      }
      
      const { tempFilePath, size, originalSize, compressed } = results[0]
      console.log(`[handleUploadAvatar] 原始大小: ${(originalSize / 1024 / 1024).toFixed(2)}MB, 压缩后: ${(size / 1024 / 1024).toFixed(2)}MB, 已压缩: ${compressed}`)
      
      Taro.showLoading({ title: '上传中...' })

      const token = Taro.getStorageSync('token')
      
      const uploadRes = await Network.uploadFile({
        url: '/api/user/avatar',
        filePath: tempFilePath,
        name: 'file',
        header: {
          'Authorization': token
        }
      })

      console.log('上传头像响应:', uploadRes)

      if (uploadRes.data) {
        const data = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data
        
        if (data.code === 200 && data.data?.avatarUrl) {
          // 更新本地用户信息
          setUserInfo(prev => prev ? { ...prev, avatar_url: data.data.avatarUrl } : prev)
          Taro.showToast({ title: '上传成功', icon: 'success' })
        } else {
          Taro.showToast({ title: data.msg || '上传失败', icon: 'none' })
        }
      }
    } catch (error) {
      console.error('上传头像失败:', error)
      const errorMessage = error instanceof Error ? error.message : '上传失败'
      Taro.showToast({ title: errorMessage, icon: 'none' })
    } finally {
      setUploading(false)
      Taro.hideLoading()
    }
  }

  const handleCompleteInfo = () => {
    Taro.navigateTo({
      url: '/pages/profile/complete/index'
    })
  }

  const handleMyPosts = () => {
    Taro.navigateTo({
      url: '/pages/my-posts/index'
    })
  }

  const handleMyQuotes = () => {
    Taro.navigateTo({
      url: '/pages/my-quotes/index'
    })
  }

  const handleMyFavorites = () => {
    Taro.navigateTo({
      url: '/pages/favorites/index'
    })
  }

  const handleSuggestionSubmit = () => {
    Taro.navigateTo({
      url: '/pages/suggestions/submit/index'
    })
  }

  const handleSuggestionList = () => {
    Taro.navigateTo({
      url: '/pages/suggestions/list/index'
    })
  }

  const handleAdminContentManage = () => {
    Taro.navigateTo({
      url: '/pages/admin/content-manage/index'
    })
  }

  const handleLogin = () => {
    Taro.navigateTo({
      url: '/pages/login/index'
    })
  }

  const handleLogout = () => {
    Taro.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.removeStorageSync('token')
          setUserInfo(null)
        }
      }
    })
  }

  const handleDeleteAccount = () => {
    Taro.showModal({
      title: '注销账号',
      content: '确定要注销账号吗？注销后将清除您的所有数据，包括手机号绑定、发布的采销信息、收藏等，此操作不可恢复。',
      confirmText: '确认注销',
      confirmColor: '#ff4d4f',
      success: async (res) => {
        if (res.confirm) {
          try {
            Taro.showLoading({ title: '注销中...' })
            const token = Taro.getStorageSync('token')
            
            const response = await Network.request({
              url: '/api/user/account',
              method: 'DELETE',
              header: {
                'Authorization': token
              }
            })

            console.log('注销账号响应:', response.data)

            if (response.data?.code === 200) {
              // 清除本地数据
              Taro.removeStorageSync('token')
              setUserInfo(null)
              
              Taro.hideLoading()
              Taro.showToast({
                title: '账号已注销',
                icon: 'success'
              })
              
              // 返回上一页面
              setTimeout(() => {
                Taro.navigateBack()
              }, 1500)
            } else {
              Taro.hideLoading()
              Taro.showToast({
                title: response.data?.msg || '注销失败',
                icon: 'none'
              })
            }
          } catch (error) {
            console.error('注销账号失败:', error)
            Taro.hideLoading()
            Taro.showToast({
              title: '注销失败，请重试',
              icon: 'none'
            })
          }
        }
      }
    })
  }

  if (loading) {
    return (
      <View className="profile-page">
        <View className="loading-container">
          <Text className="block text-gray-500">加载中...</Text>
        </View>
      </View>
    )
  }

  // 未登录状态
  if (!userInfo) {
    return (
      <View className="profile-page">
        {/* 未登录提示 */}
        <View className="not-logged-in">
          <View className="avatar-placeholder">
            <Text className="block text-6xl text-gray-300">👤</Text>
          </View>
          <View className="login-tip">
            <Text className="block text-gray-700 text-lg">未登录</Text>
            <Text className="block text-gray-500 text-sm mt-2">
              登录后享受更多功能
            </Text>
          </View>
          <View className="login-btn" onClick={handleLogin}>
            <Text className="block text-white text-base font-medium">立即登录</Text>
          </View>
        </View>
      </View>
    )
  }

  // 已登录状态

  return (
    <View className="profile-page">
      {/* 用户信息卡片 */}
      <View className="user-card">
        <View className="user-info">
          <View className="avatar" onClick={handleUploadAvatar}>
            {userInfo.avatar_url ? (
              <Image
                src={userInfo.avatar_url}
                className="avatar-image"
                mode="aspectFill"
              />
            ) : (
              <View className="avatar-placeholder">
                <Text className="avatar-text">
                  {userInfo.display_name?.charAt(0) || '👤'}
                </Text>
                <View className="avatar-add-icon">
                  <Text className="add-icon-text">+</Text>
                </View>
              </View>
            )}
            {uploading && (
              <View className="avatar-loading">
                <Text className="loading-text">上传中</Text>
              </View>
            )}
          </View>
          <View className="user-details">
            <View className="name-row">
              <Text className="user-name">
                {userInfo.display_name || userInfo.phone}
              </Text>
              {userInfo.company_name && (
                <Text className="user-company">
                  {userInfo.company_name}
                </Text>
              )}
            </View>
            <View className="phone-row">
              <Text className="user-phone">
                {userInfo.phone}
              </Text>
              {userInfo.user_type && (
                <View className="user-type-badge">
                  <Text className="user-type-text">
                    {userInfo.user_type}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* 功能菜单 */}
      <View className="menu-section">
        <View className="menu-item" onClick={handleCompleteInfo}>
          <View className="menu-icon">
            <Text className="block text-2xl">✏️</Text>
          </View>
          <View className="menu-content">
            <Text className="block text-gray-800 text-base">完善信息</Text>
            <Text className="block text-gray-500 text-xs mt-1">
              完善个人资料和企业信息
            </Text>
          </View>
          <View className="menu-arrow">
            <Text className="block text-gray-400 text-xl">›</Text>
          </View>
        </View>

        <View className="menu-item" onClick={handleMyPosts}>
          <View className="menu-icon">
            <Text className="block text-2xl">📋</Text>
          </View>
          <View className="menu-content">
            <Text className="block text-gray-800 text-base">我的发布</Text>
            <Text className="block text-gray-500 text-xs mt-1">
              管理已发布的采销信息
            </Text>
          </View>
          <View className="menu-arrow">
            <Text className="block text-gray-400 text-xl">›</Text>
          </View>
        </View>

        <View className="menu-item" onClick={handleMyQuotes}>
          <View className="menu-icon">
            <Text className="block text-2xl">💰</Text>
          </View>
          <View className="menu-content">
            <Text className="block text-gray-800 text-base">报价/询价</Text>
            <Text className="block text-gray-500 text-xs mt-1">
              查看发出和收到的报价与询价信息
            </Text>
          </View>
          <View className="menu-arrow">
            <Text className="block text-gray-400 text-xl">›</Text>
          </View>
        </View>

        <View className="menu-item" onClick={handleMyFavorites}>
          <View className="menu-icon">
            <Text className="block text-2xl">⭐</Text>
          </View>
          <View className="menu-content">
            <Text className="block text-gray-800 text-base">我的收藏</Text>
            <Text className="block text-gray-500 text-xs mt-1">
              查看收藏的药材和资讯信息
            </Text>
          </View>
          <View className="menu-arrow">
            <Text className="block text-gray-400 text-xl">›</Text>
          </View>
        </View>

        <View className="menu-item" onClick={handleSuggestionSubmit}>
          <View className="menu-icon">
            <Text className="block text-2xl">💡</Text>
          </View>
          <View className="menu-content">
            <Text className="block text-gray-800 text-base">共建共享</Text>
            <Text className="block text-gray-500 text-xs mt-1">
              感谢您的建言献策、期待与您的合作...
            </Text>
          </View>
          <View className="menu-arrow">
            <Text className="block text-gray-400 text-xl">›</Text>
          </View>
        </View>

        {userInfo.role === 'admin' && (
          <>
            <View className="menu-item" onClick={handleSuggestionList}>
              <View className="menu-icon">
                <Text className="block text-2xl">📬</Text>
              </View>
              <View className="menu-content">
                <Text className="block text-gray-800 text-base">留言管理</Text>
                <Text className="block text-gray-500 text-xs mt-1">
                  查看用户提交的留言
                </Text>
              </View>
              <View className="menu-arrow">
                <Text className="block text-gray-400 text-xl">›</Text>
              </View>
            </View>

            <View className="menu-item" onClick={handleAdminContentManage}>
              <View className="menu-icon">
                <Text className="block text-2xl">🗂️</Text>
              </View>
              <View className="menu-content">
                <Text className="block text-gray-800 text-base">内容管理</Text>
                <Text className="block text-gray-500 text-xs mt-1">
                  管理所有已发布的信息、删除权限
                </Text>
              </View>
              <View className="menu-arrow">
                <Text className="block text-gray-400 text-xl">›</Text>
              </View>
            </View>
          </>
        )}
      </View>

      {/* 退出登录 */}
      <View className="logout-section">
        <View className="logout-btn" onClick={handleLogout}>
          <Text className="block text-red-500 text-base">退出登录</Text>
        </View>
        
        {/* 注销账号 */}
        <View className="delete-account-btn" onClick={handleDeleteAccount}>
          <Text className="block text-gray-400 text-sm">注销账号</Text>
        </View>
      </View>
    </View>
  )
}
