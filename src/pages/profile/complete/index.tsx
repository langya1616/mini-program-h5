import { useState, useEffect } from 'react'
import Taro from '@tarojs/taro'
import { View, Text, Input, Textarea, Picker } from '@tarojs/components'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

interface UserProfile {
  displayName?: string
  companyName?: string
  userType?: string
  phone?: string
  bio?: string
}

// 用户类型选项
const userTypeOptions = [
  '中药材种植/加工',
  '饮片企业',
  '成药企业',
  '贸易商',
  '科研院所',
  '高校',
  '行政部门',
  '检测机构',
  '技术服务方',
  '农资供应商',
  '农机设备商',
  '农服中心',
  '产业平台商'
]

export default function CompleteInfoPage() {
  const [formData, setFormData] = useState<UserProfile>({
    displayName: '',
    companyName: '',
    userType: '',
    phone: '',
    bio: ''
  })
  const [loading, setLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)

  // 添加分享功能
  usePageShare({
    title: '完善资料 - 药通宝',
    path: '/pages/profile/complete/index'
  })

  // 页面加载时获取用户资料
  useEffect(() => {
    loadUserProfile()
  }, [])

  const loadUserProfile = async () => {
    try {
      const token = Taro.getStorageSync('token')
      if (!token) {
        Taro.showToast({ title: '请先登录', icon: 'none' })
        Taro.navigateBack()
        return
      }

      const res = await Network.request({
        url: '/api/user/info',
        header: {
          'Authorization': token
        }
      })

      console.log('获取用户资料:', res.data)

      if (res.data?.data) {
        const user = res.data.data
        setFormData({
          displayName: user.display_name || '',
          companyName: user.company_name || '',
          userType: user.user_type || '',
          phone: user.phone || '',
          bio: user.bio || ''
        })
      }
    } catch (error) {
      console.error('获取用户资料失败:', error)
    } finally {
      setPageLoading(false)
    }
  }

  const handleUpdateProfile = async () => {
    if (!formData.displayName?.trim()) {
      Taro.showToast({
        title: '请输入昵称',
        icon: 'none'
      })
      return
    }

    if (!formData.companyName?.trim()) {
      Taro.showToast({
        title: '请输入公司名称',
        icon: 'none'
      })
      return
    }

    if (!formData.userType?.trim()) {
      Taro.showToast({
        title: '请选择用户类型',
        icon: 'none'
      })
      return
    }

    if (!formData.phone?.trim()) {
      Taro.showToast({
        title: '请输入联系电话',
        icon: 'none'
      })
      return
    }

    // 验证手机号格式
    const phoneReg = /^1[3-9]\d{9}$/
    if (!phoneReg.test(formData.phone.trim())) {
      Taro.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }

    try {
      setLoading(true)
      const token = Taro.getStorageSync('token')

      const res = await Network.request({
        url: '/api/user/profile',
        method: 'PUT',
        data: formData,
        header: {
          'Authorization': token
        }
      })

      console.log('更新用户资料响应:', res.data)

      if (res.data?.code === 200) {
        Taro.showToast({
          title: '保存成功',
          icon: 'success'
        })
        setTimeout(() => {
          Taro.navigateBack()
        }, 1500)
      } else {
        Taro.showToast({
          title: res.data?.msg || '保存失败',
          icon: 'none'
        })
      }
    } catch (error) {
      console.error('更新资料失败:', error)
      Taro.showToast({
        title: '保存失败，请重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  if (pageLoading) {
    return (
      <View className="complete-page">
        <View className="loading-container">
          <Text className="block text-gray-500">加载中...</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="complete-page">
      {/* 返回按钮 */}
      <BackButton />

      {/* 导航栏 */}
      <View className="header-section">
        <View className="header-content">
          <Text className="header-title">完善信息</Text>
          <Text className="header-subtitle">完善您的个人资料</Text>
        </View>
      </View>

      <View className="form-container">
        {/* 昵称 */}
        <View className="form-group">
          <Text className="block text-gray-700 text-sm font-medium mb-2">
            昵称 <Text className="text-red-500">*</Text>
          </Text>
          <View className="input-wrapper">
            <Input
              className="input"
              placeholder="请输入昵称"
              value={formData.displayName}
              onInput={(e: any) => setFormData({ ...formData, displayName: e.detail.value })}
            />
          </View>
        </View>

        {/* 公司名称 */}
        <View className="form-group">
          <Text className="block text-gray-700 text-sm font-medium mb-2">
            公司名称 <Text className="text-red-500">*</Text>
          </Text>
          <View className="input-wrapper">
            <Input
              className="input"
              placeholder="请输入公司名称"
              value={formData.companyName}
              onInput={(e: any) => setFormData({ ...formData, companyName: e.detail.value })}
            />
          </View>
        </View>

        {/* 用户类型 */}
        <View className="form-group">
          <Text className="block text-gray-700 text-sm font-medium mb-2">
            用户类型 <Text className="text-red-500">*</Text>
          </Text>
          <Picker
            mode="selector"
            range={userTypeOptions}
            value={userTypeOptions.indexOf(formData.userType || '')}
            onChange={(e: any) => setFormData({ ...formData, userType: userTypeOptions[e.detail.value] })}
          >
            <View className="input-wrapper picker-wrapper">
              <Text className={`picker-text ${formData.userType ? 'text-gray-900' : 'text-gray-400'}`}>
                {formData.userType || '请选择用户类型'}
              </Text>
              <Text className="picker-arrow">▼</Text>
            </View>
          </Picker>
        </View>

        {/* 联系电话 */}
        <View className="form-group">
          <Text className="block text-gray-700 text-sm font-medium mb-2">
            联系电话 <Text className="text-red-500">*</Text>
          </Text>
          <View className="input-wrapper">
            <Input
              className="input"
              type="number"
              placeholder="请输入联系电话"
              value={formData.phone}
              maxlength={11}
              onInput={(e: any) => setFormData({ ...formData, phone: e.detail.value })}
            />
          </View>
        </View>

        {/* 个人简介 */}
        <View className="form-group">
          <Text className="block text-gray-700 text-sm font-medium mb-2">个人简介</Text>
          <View className="textarea-wrapper">
            <Textarea
              className="textarea"
              placeholder="介绍一下自己（选填）"
              value={formData.bio}
              onInput={(e: any) => setFormData({ ...formData, bio: e.detail.value })}
              maxlength={200}
            />
          </View>
        </View>

        {/* 提交按钮 */}
        <View
          className={`submit-btn ${loading ? 'loading' : ''}`}
          onClick={handleUpdateProfile}
        >
          <Text className="block text-white text-base font-medium">
            {loading ? '保存中...' : '保存'}
          </Text>
        </View>
      </View>

      {/* 提示 */}
      <View className="tips">
        <Text className="block text-gray-500 text-xs text-center">
          完善信息后，您可以更好地使用本系统
        </Text>
      </View>
    </View>
  )
}
