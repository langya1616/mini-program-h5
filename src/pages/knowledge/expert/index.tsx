import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import FavoriteButton from '@/components/FavoriteButton'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const wx: any

// 分类配置
const CATEGORIES = [
  { id: 'courseware', name: '课件分享', icon: 'FileText', color: 'from-blue-500 to-blue-600' },
  { id: 'expert', name: '专家授课', icon: 'GraduationCap', color: 'from-purple-500 to-purple-600' },
  { id: 'blogger', name: '博主视频', icon: 'PlayCircle', color: 'from-orange-500 to-orange-600' }
]

// 内容类型
interface CourseItem {
  id: number
  category: string
  title: string
  cover: string
  author: string
  views: number
  description?: string
  content?: string
  video_url?: string
  file_url?: string
  created_at: string
}

interface StatsMap {
  [itemId: string]: { views: number; downloads: number }
}

const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP
const isH5 = Taro.getEnv() === Taro.ENV_TYPE.WEB

// 图标组件
const FileTextIcon = () => (
  <View className="icon-wrapper icon-pdf">
    <View className="icon-folded" />
    <View className="icon-lines">
      <View className="icon-line" />
      <View className="icon-line" />
      <View className="icon-line short" />
    </View>
  </View>
)

const PlayCircleIcon = () => (
  <View className="icon-wrapper icon-video">
    <View className="icon-circle" />
    <View className="icon-play-triangle" />
  </View>
)

const GraduationCapIcon = () => (
  <View className="icon-wrapper icon-expert">
    <View className="icon-cap-top" />
    <View className="icon-cap-body" />
  </View>
)

export default function ExpertPage() {
  const [activeCategory, setActiveCategory] = useState('courseware')
  const [dataMap, setDataMap] = useState<Record<string, CourseItem[]>>({
    courseware: [],
    expert: [],
    blogger: []
  })
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({ courseware: 0, expert: 0, blogger: 0 })
  const [statsMap, setStatsMap] = useState<StatsMap>({})

  // 添加分享功能
  usePageShare({
    title: '专家授课 - 药通宝',
    path: '/pages/knowledge/expert/index'
  })

  // 加载分类数据
  const loadCategoryData = async (category: string, forceReload = false) => {
    if (dataMap[category].length > 0 && !forceReload) return
    
    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/expert-courses',
        data: { category, limit: 20 }
      })
      console.log('[expert] load data:', res.data)
      if (res.data?.list) {
        setDataMap(prev => ({
          ...prev,
          [category]: res.data.list
        }))
        // 加载统计数据
        loadItemStats(category, res.data.list.map((item: CourseItem) => String(item.id)))
      }
    } catch (err) {
      console.error('[expert] load error:', err)
    } finally {
      setLoading(false)
    }
  }

  // 加载统计数据
  const loadItemStats = async (_category: string, itemIds: string[]) => {
    try {
      const res = await Network.request({
        url: '/api/knowledge/stats/batch',
        method: 'POST',
        data: { category: 'expert', itemIds }
      })
      if (res.data?.code === 200 && res.data?.data) {
        setStatsMap(prev => ({
          ...prev,
          ...res.data.data
        }))
      }
    } catch (err) {
      console.error('[expert] stats error:', err)
    }
  }

  // 加载分类统计数据
  const loadCategoryStats = async () => {
    try {
      const res = await Network.request({
        url: '/api/expert-courses/stats'
      })
      console.log('[expert] load stats:', res.data)
      if (res.data) {
        setStats(res.data)
      }
    } catch (err) {
      console.error('[expert] stats error:', err)
    }
  }

  useEffect(() => {
    loadCategoryData('courseware', true)
    loadCategoryStats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 切换分类
  const handleCategoryChange = (categoryId: string) => {
    setActiveCategory(categoryId)
    loadCategoryData(categoryId, true)
  }

  // 判断是否为视频文件直链
  const isVideoFile = (url: string) => {
    const videoExts = ['.mp4', '.m3u8', '.webm', '.ogg', '.mov']
    const lowerUrl = url.toLowerCase()
    return videoExts.some(ext => lowerUrl.includes(ext)) || 
           url.includes('vod') || 
           url.includes('video')
  }

  // 点击内容项
  const handleItemClick = async (item: CourseItem) => {
    console.log('[expert] click item:', item)
    
    // 增加观看次数
    try {
      await Network.request({
        url: `/api/knowledge/stats/expert/${item.id}/view`,
        method: 'POST'
      })
      setStatsMap(prev => ({
        ...prev,
        [String(item.id)]: {
          views: (prev[String(item.id)]?.views || 0) + 1,
          downloads: prev[String(item.id)]?.downloads || 0
        }
      }))
    } catch (error) {
      console.error('更新观看次数失败:', error)
    }
    
    // PDF课件
    if (item.file_url) {
      console.log('[expert] opening PDF:', item.file_url)
      if (isWeapp) {
        Taro.showLoading({ title: '加载中...' })
        try {
          const downloadRes = await Network.downloadFile({
            url: item.file_url
          })
          Taro.hideLoading()
          
          Taro.openDocument({
            filePath: downloadRes.tempFilePath,
            fileType: 'pdf',
            success: () => {
              console.log('打开文档成功')
            },
            fail: (err) => {
              console.error('打开文档失败:', err)
              Taro.showToast({ title: '打开失败', icon: 'none' })
            }
          })
        } catch (err) {
          Taro.hideLoading()
          console.error('下载文件失败:', err)
          Taro.showToast({ title: '加载失败', icon: 'none' })
        }
      } else {
        window.open(item.file_url, '_blank')
      }
      return
    }
    
    // 视频链接
    if (item.video_url) {
      console.log('[expert] opening video:', item.video_url)
      let videoUrl = item.video_url
      
      // 判断是否为视频号ID（以 sph 开头）
      if (videoUrl.startsWith('sph')) {
        // 使用微信视频号 API 打开视频号主页
        const finderUserName = videoUrl
        console.log('[expert] opening channels profile:', finderUserName)
        
        if (isWeapp) {
          // 打开视频号主页
          try {
            // 使用 wx.openChannelsUserProfile 打开视频号主页
            wx.openChannelsUserProfile({
              finderUserName: finderUserName,
              success: () => {
                console.log('[expert] channels profile opened successfully')
              },
              fail: (err: any) => {
                console.error('[expert] open channels profile failed:', err)
                // 如果失败，尝试使用 openChannelsActivity
                wx.openChannelsActivity({
                  finderUserName: finderUserName,
                  success: () => {
                    console.log('[expert] channels activity opened successfully')
                  },
                  fail: (err2: any) => {
                    console.error('[expert] open channels activity failed:', err2)
                    Taro.showModal({
                      title: '打开失败',
                      content: `无法打开视频号(${finderUserName})，请确保视频号ID正确。`,
                      showCancel: false
                    })
                  }
                })
              }
            })
          } catch (e) {
            console.error('[expert] wx.openChannelsUserProfile error:', e)
            Taro.showToast({ title: '当前环境不支持', icon: 'none' })
          }
        } else {
          Taro.showToast({ title: '请在小程序中打开', icon: 'none' })
        }
        return
      }
      
      // 处理不同格式的视频链接
      if (videoUrl.startsWith('export/')) {
        videoUrl = `https://mp.weixin.qq.com/${videoUrl}`
      }
      
      // 视频直链 - 跳转到视频播放页直接播放
      if (isVideoFile(videoUrl)) {
        Taro.navigateTo({
          url: `/pages/video-player/index?url=${encodeURIComponent(videoUrl)}&title=${encodeURIComponent(item.title)}`
        })
        return
      }
      
      // 微信公众号文章等链接 - 使用 webview 打开
      Taro.navigateTo({
        url: `/pages/webview/index?url=${encodeURIComponent(videoUrl)}&title=${encodeURIComponent(item.title)}`
      })
      return
    }
    
    // 有内容的跳转详情页
    if (item.content) {
      Taro.navigateTo({
        url: `/pages/knowledge/expert/detail?id=${item.id}`
      })
    } else {
      Taro.showToast({
        title: '内容即将上线',
        icon: 'none'
      })
    }
  }

  // 下载文件
  const handleDownload = async (item: CourseItem) => {
    if (!item.file_url) {
      Taro.showToast({ title: '暂无文件可下载', icon: 'none' })
      return
    }

    console.log('[expert] downloading file:', item.file_url)

    // 增加下载次数
    try {
      await Network.request({
        url: `/api/knowledge/stats/expert/${item.id}/download`,
        method: 'POST'
      })
      setStatsMap(prev => ({
        ...prev,
        [String(item.id)]: {
          views: prev[String(item.id)]?.views || 0,
          downloads: (prev[String(item.id)]?.downloads || 0) + 1
        }
      }))
    } catch (error) {
      console.error('更新下载次数失败:', error)
    }

    if (isH5) {
      const link = document.createElement('a')
      link.href = item.file_url
      link.download = item.title + '.pdf'
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      Taro.showLoading({ title: '下载中...' })
      try {
        const downloadRes = await Network.downloadFile({
          url: item.file_url
        })
        Taro.hideLoading()

        console.log('[expert] download result:', downloadRes)

        if (downloadRes.statusCode === 200 && downloadRes.tempFilePath) {
          const savedPath = await Taro.saveFile({
            tempFilePath: downloadRes.tempFilePath
          })
          Taro.showToast({ title: '下载成功', icon: 'success' })
          console.log('[expert] file saved:', savedPath)
        } else {
          throw new Error(`下载失败: HTTP ${downloadRes.statusCode}`)
        }
      } catch (err: any) {
        Taro.hideLoading()
        console.error('[expert] 下载文件失败:', err)

        // 根据错误类型显示不同的提示
        let message = '文件暂不可用，请稍后再试'
        if (err.message.includes('404')) {
          message = '文件暂不可用，正在上传中，请稍后再试'
        } else if (err.message.includes('网络') || err.message.includes('timeout')) {
          message = '网络连接失败，请检查网络后重试'
        }

        Taro.showToast({
          title: message,
          icon: 'none',
          duration: 3000
        })
      }
    }
  }

  // 格式化日期
  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  // 格式化观看数
  const formatViews = (views: number) => {
    if (!views) return '0'
    if (views >= 10000) {
      return `${(views / 10000).toFixed(1)}万`
    }
    return views.toString()
  }

  const currentData = dataMap[activeCategory] || []
  const currentCategory = CATEGORIES.find(c => c.id === activeCategory) || CATEGORIES[0]

  // 获取图标
  const getIcon = (categoryId: string, item?: CourseItem) => {
    if (categoryId === 'courseware' || item?.file_url) {
      return <FileTextIcon />
    }
    if (categoryId === 'blogger' || item?.video_url) {
      return <PlayCircleIcon />
    }
    return <GraduationCapIcon />
  }

  // 获取类型标签
  const getTypeTag = (item: CourseItem) => {
    if (item.file_url) {
      return <View className="type-tag tag-pdf"><Text className="tag-text">PDF</Text></View>
    }
    if (item.video_url) {
      return <View className="type-tag tag-video"><Text className="tag-text">视频</Text></View>
    }
    return null
  }

  return (
    <View className="expert-page">
      {/* 返回按钮 */}
      <BackButton />
      
      {/* 顶部标题区 */}
      <View className="bg-gradient-to-r from-teal-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-xl font-bold text-center">
          专家授课
        </Text>
        <Text className="block text-white/85 text-sm text-center mt-1">
          专业内容 · 权威解读
        </Text>
      </View>

      {/* 分类切换 */}
      <View className="category-tabs">
        {CATEGORIES.map(category => (
          <View
            key={category.id}
            className={`tab-item ${activeCategory === category.id ? 'active' : ''}`}
            onClick={() => handleCategoryChange(category.id)}
          >
            <View className={`tab-icon-wrapper ${activeCategory === category.id ? 'active' : ''}`}>
              {getIcon(category.id)}
            </View>
            <Text className="tab-name">{category.name}</Text>
            {stats[category.id] > 0 && (
              <Text className="tab-count">{stats[category.id]}</Text>
            )}
          </View>
        ))}
      </View>

      {/* 内容列表 */}
      <ScrollView className="content-container" scrollY>
        {loading ? (
          <View className="loading-state">
            <View className="loading-spinner" />
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : currentData.length === 0 ? (
          <View className="empty-state">
            <View className="empty-icon-wrapper">
              {getIcon(activeCategory)}
            </View>
            <Text className="empty-text">暂无{currentCategory.name}内容</Text>
            <Text className="empty-hint">精彩内容即将上线</Text>
          </View>
        ) : (
          <View className="content-list">
            {currentData.map((item) => {
              const itemStats = statsMap[String(item.id)] || { views: item.views || 0, downloads: 0 }
              return (
                <View
                  key={item.id}
                  className="content-card"
                >
                  <View className="card-content-wrapper" onClick={() => handleItemClick(item)}>
                    <View className="card-left">
                      <View className="card-icon-wrapper">
                        {getIcon(activeCategory, item)}
                      </View>
                      {getTypeTag(item)}
                    </View>
                    
                    <View className="card-right">
                      <Text className="card-title">{item.title}</Text>
                      {item.description && activeCategory !== 'blogger' && (
                        <Text className="card-desc">{item.description}</Text>
                      )}
                      <View className="card-meta">
                        {item.author && (
                          <>
                            <Text className="meta-author">{item.author}</Text>
                            <Text className="meta-divider">·</Text>
                          </>
                        )}
                        <Text className="meta-views">👁 {formatViews(itemStats.views)}</Text>
                        {item.file_url && (
                          <Text className="meta-downloads">⬇ {formatViews(itemStats.downloads)}</Text>
                        )}
                        <Text className="meta-divider">·</Text>
                        <Text className="meta-date">{formatDate(item.created_at)}</Text>
                      </View>
                    </View>

                    <View className="card-arrow">
                      <View className="arrow-icon" />
                    </View>
                  </View>
                  
                  <View className="card-actions">
                    {item.file_url && (
                      <View 
                        className="action-btn download-btn"
                        onClick={(e) => { e.stopPropagation(); handleDownload(item); }}
                      >
                        <Text className="action-btn-text">下载</Text>
                      </View>
                    )}
                    <FavoriteButton
                      itemType="expert"
                      itemId={String(item.id)}
                      itemData={{
                        id: item.id,
                        title: item.title,
                        author: item.author,
                        category: item.category,
                        description: item.description,
                        videoUrl: item.video_url,
                        fileUrl: item.file_url
                      }}
                      size="small"
                    />
                  </View>
                </View>
              )
            })}
          </View>
        )}

        <View className="bottom-tip">
          <View className="tip-line" />
          <Text className="tip-text">更多内容持续更新中</Text>
          <View className="tip-line" />
        </View>

        <View className="bottom-spacer" />
      </ScrollView>
    </View>
  )
}
