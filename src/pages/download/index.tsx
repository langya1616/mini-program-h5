import { useState } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Download, Circle, RefreshCw } from 'lucide-react-taro'
import { Network } from '@/network'
import './index.scss'

export default function DownloadPage() {
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'downloading' | 'success' | 'error'>('idle')
  const [progress, setProgress] = useState(0)

  const handleDownload = async () => {
    setDownloadStatus('downloading')
    setProgress(0)

    try {
      // 模拟下载进度
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(interval)
            return 90
          }
          return prev + 10
        })
      }, 100)

      // 使用 Network 下载文件
      const downloadTask = await Network.downloadFile({
        url: 'http://115.191.1.173:8765/yaoxieba-dist.tar.gz',
      })

      if (downloadTask.statusCode === 200) {
        clearInterval(interval)
        setProgress(100)
        setDownloadStatus('success')
        Taro.showToast({
          title: '下载成功',
          icon: 'success'
        })
      } else {
        clearInterval(interval)
        setDownloadStatus('error')
        console.error('下载失败:', downloadTask)
        Taro.showToast({
          title: '下载失败',
          icon: 'none'
        })
      }

    } catch (error) {
      setDownloadStatus('error')
      console.error('下载异常:', error)
      Taro.showToast({
        title: '下载异常',
        icon: 'none'
      })
    }
  }

  const openExternalLink = () => {
    // 如果小程序无法下载，提供外部链接
    Taro.showModal({
      title: '提示',
      content: '请复制链接到浏览器中下载',
      confirmText: '复制链接',
      success: (res) => {
        if (res.confirm) {
          Taro.setClipboardData({
            data: 'http://115.191.1.173:8765/yaoxieba-dist.tar.gz',
            success: () => {
              Taro.showToast({
                title: '已复制到剪贴板',
                icon: 'success'
              })
            }
          })
        }
      }
    })
  }

  return (
    <View className="download-page">
      <View className="header">
        <Download className="icon" size={64} />
        <Text className="title">智链本草小程序</Text>
        <Text className="version">版本 1.0.11（修复版）</Text>
      </View>

      <View className="info-card">
        <View className="info-item">
          <Text className="label">文件名称：</Text>
          <Text className="value">yaoxieba-dist.tar.gz</Text>
        </View>
        <View className="info-item">
          <Text className="label">文件大小：</Text>
          <Text className="value">0.24 MB</Text>
        </View>
        <View className="info-item">
          <Text className="label">发布时间：</Text>
          <Text className="value">2026-04-11</Text>
        </View>
      </View>

      <View className="update-log">
        <Text className="log-title">更新内容</Text>
        <Text className="log-item">🐛 修复动态导入模块失败错误</Text>
        <Text className="log-item">✅ 创建缺失的 FavoriteButton 组件</Text>
        <Text className="log-item">🎯 修复饮片集采搜索按钮颜色</Text>
        <Text className="log-item">🎨 修复食药同源搜索结果显示</Text>
        <Text className="log-item">🔍 优化食药同源搜索功能</Text>
        <Text className="log-item">📊 修复行情页面数据不一致</Text>
      </View>

      <View className="actions">
        {downloadStatus === 'idle' && (
          <>
            <Button className="download-btn" onClick={handleDownload}>
              <Download size={20} />
              下载部署包
            </Button>
            <Button className="external-btn" onClick={openExternalLink}>
              外部链接下载
            </Button>
          </>
        )}

        {downloadStatus === 'downloading' && (
          <View className="progress-container">
            <RefreshCw size={32} className="animate-spin" />
            <Text className="progress-text">下载中... {progress}%</Text>
          </View>
        )}

        {downloadStatus === 'success' && (
          <View className="success-container">
            <Circle size={48} color="#22c55e" strokeWidth={3} />
            <Text className="success-text">下载成功！</Text>
          </View>
        )}

        {downloadStatus === 'error' && (
          <View className="error-container">
            <Text className="error-text">下载失败，请重试</Text>
            <Button className="retry-btn" onClick={handleDownload}>
              重新下载
            </Button>
          </View>
        )}
      </View>

      <View className="instructions">
        <Text className="instructions-title">部署步骤</Text>
        <Text className="step">1. 下载部署包文件</Text>
        <Text className="step">2. 解压 tar.gz 包得到 dist 目录</Text>
        <Text className="step">3. 打开微信开发者工具</Text>
        <Text className="step">4. 导入 dist 目录（AppID: wx5ce2828e2a25a41d）</Text>
        <Text className="step">5. 上传代码并提交审核</Text>
      </View>
    </View>
  )
}
