import { View, Text } from '@tarojs/components'
import Taro, { useRouter, useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import './index.scss'

export default function PdfViewer() {
  const router = useRouter()
  const [pdfUrl, setPdfUrl] = useState<string>('')
  const [title, setTitle] = useState<string>('文档预览')
  const [isLoading, setIsLoading] = useState<boolean>(true)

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
    if (router.params.url) {
      setPdfUrl(decodeURIComponent(router.params.url))
    }
    if (router.params.title) {
      setTitle(decodeURIComponent(router.params.title))
    }
  }, [router.params])

  // 返回上一页
  const handleBack = () => {
    Taro.navigateBack()
  }

  // 在新窗口打开（下载或浏览器原生预览）
  const handleOpenInNew = () => {
    if (pdfUrl) {
      window.open(pdfUrl, '_blank')
    }
  }

  // iframe加载完成
  const handleIframeLoad = () => {
    setIsLoading(false)
  }

  // 使用微软Office Online Viewer预览PDF（国内访问稳定）
  // 或者使用浏览器内置PDF查看器
  const viewerUrl = pdfUrl 
    ? `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(pdfUrl)}`
    : ''

  return (
    <View className="pdf-viewer-page">
      {/* 顶部导航栏 */}
      <View className="viewer-header">
        <View className="back-btn" onClick={handleBack}>
          <Text className="back-icon">‹</Text>
        </View>
        <Text className="viewer-title">{title}</Text>
        <View className="open-btn" onClick={handleOpenInNew}>
          <Text className="open-text">打开</Text>
        </View>
      </View>

      {/* 加载状态 */}
      {isLoading && (
        <View className="loading-container">
          <Text className="loading-text">正在加载文档...</Text>
        </View>
      )}

      {/* PDF内容区域 */}
      <View className="pdf-container">
        {viewerUrl && (
          <View className="pdf-wrapper">
            {/* 使用微软Office Online Viewer预览PDF */}
            <iframe 
              src={viewerUrl}
              className="pdf-iframe"
              title={title}
              frameBorder="0"
              onLoad={handleIframeLoad}
            />
          </View>
        )}
      </View>
    </View>
  )
}
