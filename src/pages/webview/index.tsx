import { View, WebView, Text } from '@tarojs/components'
import Taro, { useRouter, useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import './index.scss'

export default function WebviewPage() {
  const router = useRouter()
  const [url, setUrl] = useState<string>('')
  const [error, setError] = useState<string>('')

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

  useEffect(() => {
    console.log('[webview] router.params:', router.params)
    
    if (router.params.url) {
      try {
        const decodedUrl = decodeURIComponent(router.params.url)
        console.log('[webview] decoded url:', decodedUrl)
        
        // 验证URL格式
        if (!decodedUrl.startsWith('http://') && !decodedUrl.startsWith('https://')) {
          setError('无效的链接格式')
          return
        }
        
        setUrl(decodedUrl)
      } catch (err) {
        console.error('[webview] decode url error:', err)
        setError('链接解析失败')
      }
    } else {
      setError('缺少链接地址')
    }
    
    if (router.params.title) {
      try {
        const decodedTitle = decodeURIComponent(router.params.title)
        console.log('[webview] decoded title:', decodedTitle)
        Taro.setNavigationBarTitle({ title: decodedTitle })
      } catch (err) {
        console.error('[webview] decode title error:', err)
      }
    }
  }, [router.params])

  // 错误状态
  if (error) {
    return (
      <View className="webview-page error-page">
        <View className="error-content">
          <Text className="error-icon">⚠️</Text>
          <Text className="error-text">{error}</Text>
          <View 
            className="back-btn"
            onClick={() => Taro.navigateBack()}
          >
            <Text className="back-btn-text">返回</Text>
          </View>
        </View>
      </View>
    )
  }

  // 加载中
  if (!url) {
    return (
      <View className="webview-page loading-page">
        <View className="loading-spinner" />
        <Text className="loading-text">加载中...</Text>
      </View>
    )
  }

  return (
    <View className="webview-page">
      <WebView 
        src={url} 
        onMessage={(e) => {
          console.log('[webview] message:', e.detail)
        }}
        onLoad={() => {
          console.log('[webview] loaded:', url)
        }}
        onError={(e) => {
          console.error('[webview] error:', e.detail)
          setError('页面加载失败，请检查网络或稍后重试')
        }}
      />
    </View>
  )
}
