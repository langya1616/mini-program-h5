import { useState, useEffect } from 'react'
import Taro from '@tarojs/taro'
import { View, Text } from '@tarojs/components'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

interface UserInfo {
  role: string
}

export default function UpgradePage() {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(false)

  // 添加分享功能
  usePageShare({
    title: '会员升级 - 药通宝',
    path: '/pages/profile/upgrade/index'
  })

  useEffect(() => {
    loadUserInfo()
  }, [])

  const loadUserInfo = async () => {
    const token = Taro.getStorageSync('token')

    if (!token) {
      Taro.showToast({
        title: '请先登录',
        icon: 'none'
      })
      setTimeout(() => {
        Taro.navigateBack()
      }, 1500)
      return
    }

    try {
      const res = await Network.request({
        url: '/api/user/info',
        header: {
          'Authorization': token
        }
      })

      if (res.data?.data) {
        setUserInfo(res.data.data)
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }

  const handleUpgrade = async () => {
    try {
      setLoading(true)
      const token = Taro.getStorageSync('token')

      await Network.request({
        url: '/api/user/upgrade',
        method: 'POST',
        header: {
          'Authorization': token
        }
      })

      Taro.showToast({
        title: '升级成功',
        icon: 'success'
      })

      // 重新加载用户信息
      setTimeout(() => {
        loadUserInfo()
      }, 1500)
    } catch (error) {
      console.error('升级失败:', error)
      Taro.showToast({
        title: '升级失败，请重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = () => {
    // 微信支付逻辑（后续集成）
    Taro.showModal({
      title: '提示',
      content: '微信支付功能正在开发中\n\n测试模式：点击确定直接升级为会员',
      success: (res) => {
        if (res.confirm) {
          handleUpgrade()
        }
      }
    })
  }

  if (!userInfo) {
    return (
      <View className="upgrade-page">
        <View className="loading-container">
          <Text className="block text-gray-500">加载中...</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="upgrade-page">
      {/* 返回按钮 */}
      <BackButton />
      
      <View className="header">
        <Text className="block text-3xl font-bold text-gray-800">升级会员</Text>
      </View>

      {/* 会员特权 */}
      <View className="features-card">
        <View className="feature-title">
          <Text className="block text-xl font-bold text-gray-800">会员特权</Text>
        </View>
        <View className="feature-list">
          <View className="feature-item">
            <View className="feature-icon">🚀</View>
            <View className="flex-1">
              <Text className="block text-gray-800 text-base font-medium">
                快速响应
              </Text>
              <Text className="block text-gray-500 text-xs mt-1">
                优先处理您的查询请求
              </Text>
            </View>
          </View>
          <View className="feature-item">
            <View className="feature-icon">📊</View>
            <View className="flex-1">
              <Text className="block text-gray-800 text-base font-medium">
                数据导出
              </Text>
              <Text className="block text-gray-500 text-xs mt-1">
                支持导出查询结果
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* 价格信息 */}
      <View className="price-card">
        <View className="price-info">
          <Text className="block text-gray-500 text-sm">会员价格</Text>
          <View className="price-wrapper">
            <Text className="price-symbol">¥</Text>
            <Text className="price-value">29.9</Text>
            <Text className="price-unit">/年</Text>
          </View>
        </View>
        <View className="price-tags">
          <View className="tag">
            <Text className="block text-white text-xs">超值优惠</Text>
          </View>
          <View className="tag">
            <Text className="block text-white text-xs">立即生效</Text>
          </View>
        </View>
      </View>

      {/* 升级按钮 */}
      {userInfo.role === 'member' ? (
        <View className="already-member">
          <Text className="block text-green-600 text-base font-medium">
            ✓ 您已经是会员
          </Text>
        </View>
      ) : (
        <button
          className={`upgrade-btn ${loading ? 'loading' : ''}`}
          onClick={handlePayment}
          disabled={loading}
        >
          <Text className="block text-white text-base font-medium">
            {loading ? '处理中...' : '立即升级'}
          </Text>
        </button>
      )}

      {/* 提示 */}
      <View className="tips">
        <Text className="block text-gray-500 text-xs text-center">
          升级后立即生效，有效期一年
        </Text>
      </View>
    </View>
  )
}
