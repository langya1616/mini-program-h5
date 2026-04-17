import { useState, useEffect } from 'react'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { View, Text, Button, Checkbox, Input } from '@tarojs/components'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import './index.scss'

export default function LoginPage() {
  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 中药材产业综合服务平台',
    path: '/pages/index/index'
  }))

  useShareTimeline(() => ({
    title: '药通宝 - 中药材产业综合服务平台',
    query: '',
    imageUrl: ''
  }))

  const [loading, setLoading] = useState(false)
  const [isWeapp, setIsWeapp] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [phone, setPhone] = useState('')

  // 在组件内检测平台
  useEffect(() => {
    const env = Taro.getEnv()
    console.log('[login] 当前环境:', env)
    setIsWeapp(env === Taro.ENV_TYPE.WEAPP)
  }, [])

  const openAgreement = (type: 'user' | 'privacy') => {
    Taro.navigateTo({
      url: `/pages/agreement/index?type=${type}`
    })
  }

  /**
   * 微信小程序：手机号快速验证登录
   * 流程：
   * 1. 用户点击按钮，微信弹出手机号授权
   * 2. 获取手机号 code 和登录 code
   * 3. 发送到后端验证
   * 4. 如果 openid 已绑定手机号，直接登录
   * 5. 如果未绑定，验证手机号后绑定并登录
   */
  const handleGetPhoneNumber = async (e: any) => {
    console.log('[login] getPhoneNumber 事件:', e.detail)

    if (!agreed) {
      Taro.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      })
      return
    }

    // 用户拒绝授权
    if (e.detail.errMsg !== 'getPhoneNumber:ok') {
      Taro.showToast({
        title: '您拒绝了授权',
        icon: 'none'
      })
      return
    }

    try {
      setLoading(true)

      // 获取微信登录 code
      const loginRes = await Taro.login()
      console.log('[login] 微信登录code:', loginRes.code)

      if (!loginRes.code) {
        Taro.showToast({ title: '登录失败，请重试', icon: 'none' })
        return
      }

      // 手机号 code
      const phoneCode = e.detail.code
      console.log('[login] 手机号code:', phoneCode)

      if (!phoneCode) {
        Taro.showToast({ title: '获取手机号失败，请重试', icon: 'none' })
        return
      }

      // 发送到后端
      const res = await Network.request({
        url: '/api/user/phone-login',
        method: 'POST',
        data: {
          loginCode: loginRes.code,
          phoneCode: phoneCode
        }
      })

      console.log('[login] 手机号登录响应:', res.data)

      if (res.data?.code === 200 && res.data?.data?.token) {
        // 保存token
        Taro.setStorageSync('token', res.data.data.token)

        // 保存用户信息
        if (res.data.data.user) {
          Taro.setStorageSync('userInfo', res.data.data.user)
        }

        Taro.showToast({
          title: res.data.data.isNewUser ? '注册成功' : '登录成功',
          icon: 'success'
        })

        // 延迟跳转到个人中心
        setTimeout(() => {
          Taro.switchTab({
            url: '/pages/profile/index'
          })
        }, 1500)
      } else {
        Taro.showToast({
          title: res.data?.msg || '登录失败',
          icon: 'none'
        })
      }
    } catch (error) {
      console.error('[login] 手机号登录失败:', error)
      Taro.showToast({
        title: '登录失败，请重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  // H5端手机号登录
  const handleH5Login = async () => {
    if (!agreed) {
      Taro.showToast({
        title: '请先同意用户协议和隐私政策',
        icon: 'none'
      })
      return
    }

    // 验证手机号
    if (!phone || phone.length !== 11) {
      Taro.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }

    try {
      setLoading(true)

      const res = await Network.request({
        url: '/api/user/h5-login',
        method: 'POST',
        data: { phone }
      })

      console.log('[login] H5登录响应:', res.data)

      if (res.data?.code === 200 && res.data?.data?.token) {
        Taro.setStorageSync('token', res.data.data.token)
        if (res.data.data.user) {
          Taro.setStorageSync('userInfo', res.data.data.user)
        }

        // 判断是否是管理员
        const isAdmin = res.data.data.user?.role === 'admin'
        Taro.showToast({ 
          title: isAdmin ? '管理员登录成功' : '登录成功', 
          icon: 'success' 
        })

        setTimeout(() => {
          Taro.switchTab({ url: '/pages/profile/index' })
        }, 1500)
      } else {
        Taro.showToast({ title: res.data?.msg || '登录失败', icon: 'none' })
      }
    } catch (error) {
      console.error('[login] H5登录失败:', error)
      Taro.showToast({ title: '登录失败，请重试', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  // 快速登录管理员账号
  const handleAdminLogin = async () => {
    setPhone('18071101232')
    setAgreed(true)
  }

  return (
    <View className="login-page">
      {/* 返回按钮 */}
      <BackButton />

      <View className="header">
        <Text className="block header-title">欢迎登录</Text>
        <Text className="block header-subtitle">药通宝</Text>
      </View>

      <View className="form-container">
        {isWeapp ? (
          <>
            {/* 微信小程序：手机号快速验证登录 */}
            <Button
              className={`login-btn ${loading ? 'loading' : ''}`}
              openType="getPhoneNumber"
              onGetPhoneNumber={handleGetPhoneNumber}
              disabled={loading}
            >
              <Text className="block text-white text-base font-medium">
                {loading ? '登录中...' : '手机号快捷登录'}
              </Text>
            </Button>

            <View className="login-tip">
              <Text className="tip-text">首次登录需授权手机号，后续登录将自动识别</Text>
            </View>
          </>
        ) : (
          <>
            {/* H5端：手机号登录 */}
            <View className="h5-login-tip">
              <Text className="tip-title">H5预览环境</Text>
              <Text className="tip-desc">输入手机号登录测试</Text>
            </View>

            {/* 手机号输入框 */}
            <View className="input-wrapper">
              <Input
                className="input"
                type="number"
                placeholder="请输入手机号"
                value={phone}
                onInput={(e) => setPhone(e.detail.value)}
                maxlength={11}
              />
            </View>

            <Button
              className={`login-btn ${loading ? 'loading' : ''}`}
              onClick={handleH5Login}
              disabled={loading}
            >
              <Text className="block text-white text-base font-medium">
                {loading ? '登录中...' : '登录'}
              </Text>
            </Button>

            {/* 快捷登录管理员 */}
            <View className="admin-login-tip">
              <Text className="admin-link" onClick={handleAdminLogin}>
                快捷登录管理员账号
              </Text>
            </View>
          </>
        )}

        {/* 协议勾选 */}
        <View className="agreement-section">
          <View className="agreement-checkbox" onClick={() => setAgreed(!agreed)}>
            <Checkbox
              checked={agreed}
              value="agreement"
              color="#16a34a"
              className="checkbox"
            />
            <Text className="agreement-text">
              我已阅读并同意
              <Text className="link" onClick={(e) => { e.stopPropagation(); openAgreement('user'); }}>《用户协议》</Text>
              和
              <Text className="link" onClick={(e) => { e.stopPropagation(); openAgreement('privacy'); }}>《隐私政策》</Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}
