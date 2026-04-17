import { View, Video, Text } from '@tarojs/components'
import Taro, { useRouter, useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import './index.scss'

export default function VideoPlayerPage() {
  const router = useRouter()
  const [videoUrl, setVideoUrl] = useState<string>('')
  const [title, setTitle] = useState<string>('视频播放')
  const [videoType, setVideoType] = useState<'direct' | 'channels' | 'article' | 'unknown'>('unknown')

  // 配置分享功能
  useShareAppMessage(() => ({
    title: `药通宝 - ${title}`,
    path: '/pages/index/index'
  }))

  useShareTimeline(() => ({
    title: `药通宝 - ${title}`,
    query: '',
    imageUrl: ''
  }))

  useEffect(() => {
    console.log('[video-player] params:', router.params)
    
    if (router.params.url) {
      try {
        const decodedUrl = decodeURIComponent(router.params.url)
        console.log('[video-player] video url:', decodedUrl)
        setVideoUrl(decodedUrl)
        
        // 判断视频类型
        const type = getVideoType(decodedUrl)
        setVideoType(type)
        console.log('[video-player] video type:', type)
      } catch (err) {
        console.error('[video-player] decode error:', err)
        Taro.showToast({ title: '视频地址解析失败', icon: 'none' })
      }
    }
    
    if (router.params.title) {
      try {
        const decodedTitle = decodeURIComponent(router.params.title)
        setTitle(decodedTitle)
        Taro.setNavigationBarTitle({ title: decodedTitle })
      } catch (err) {
        console.error('[video-player] title decode error:', err)
      }
    }
  }, [router.params])

  // 判断视频类型
  const getVideoType = (url: string): 'direct' | 'channels' | 'article' | 'unknown' => {
    // 视频号 export 格式
    if (url.startsWith('export/')) {
      return 'channels'
    }
    // 微信公众号文章
    if (url.includes('mp.weixin.qq.com')) {
      return 'article'
    }
    // 视频直链
    const videoExts = ['.mp4', '.m3u8', '.webm', '.ogg', '.mov']
    const lowerUrl = url.toLowerCase()
    if (videoExts.some(ext => lowerUrl.includes(ext))) {
      return 'direct'
    }
    return 'unknown'
  }

  // 复制链接
  const copyLink = () => {
    Taro.setClipboardData({
      data: videoUrl,
      success: () => {
        Taro.showToast({ title: '链接已复制', icon: 'success' })
      }
    })
  }

  // 打开微信视频号
  const openInWechat = () => {
    // 微信视频号链接需要构建完整URL
    const fullUrl = videoUrl.startsWith('export/') 
      ? `https://mp.weixin.qq.com/${videoUrl}`
      : videoUrl
    
    Taro.setClipboardData({
      data: fullUrl,
      success: () => {
        Taro.showModal({
          title: '链接已复制',
          content: '请在微信聊天中粘贴并发送，点击链接即可观看视频。',
          showCancel: false,
          confirmText: '我知道了'
        })
      }
    })
  }

  // 渲染视频直链播放器
  if (videoType === 'direct') {
    return (
      <View className="video-player-page">
        <Video
          className="video-player"
          src={videoUrl}
          controls
          showFullscreenBtn
          showPlayBtn
          showCenterPlayBtn
          enableProgressGesture
          objectFit="contain"
          title={title}
          onError={() => {
            Taro.showToast({ title: '视频加载失败', icon: 'none' })
          }}
        />
      </View>
    )
  }

  // 渲染微信视频号提示
  if (videoType === 'channels') {
    return (
      <View className="video-player-page tip-page">
        <View className="tip-content">
          <Text className="tip-icon">📺</Text>
          <Text className="tip-title">{title}</Text>
          <Text className="tip-desc">微信视频号视频</Text>
          <Text className="tip-hint">点击下方按钮复制链接，在微信聊天中粘贴发送后即可观看</Text>
          <View className="tip-actions">
            <View className="action-btn primary" onClick={openInWechat}>
              <Text className="action-btn-text">复制链接去观看</Text>
            </View>
          </View>
        </View>
      </View>
    )
  }

  // 渲染微信公众号文章提示
  if (videoType === 'article') {
    return (
      <View className="video-player-page tip-page">
        <View className="tip-content">
          <Text className="tip-icon">📄</Text>
          <Text className="tip-title">{title}</Text>
          <Text className="tip-desc">微信公众号文章</Text>
          <Text className="tip-hint">点击下方按钮复制链接，在微信聊天中粘贴发送后即可观看</Text>
          <View className="tip-actions">
            <View className="action-btn primary" onClick={copyLink}>
              <Text className="action-btn-text">复制链接去观看</Text>
            </View>
          </View>
        </View>
      </View>
    )
  }

  // 未知类型
  return (
    <View className="video-player-page tip-page">
      <View className="tip-content">
        <Text className="tip-icon">❓</Text>
        <Text className="tip-title">{title}</Text>
        <Text className="tip-desc">不支持的链接格式</Text>
        <Text className="tip-hint">{videoUrl}</Text>
        <View className="tip-actions">
          <View className="action-btn" onClick={copyLink}>
            <Text className="action-btn-text">复制链接</Text>
          </View>
        </View>
      </View>
    </View>
  )
}
