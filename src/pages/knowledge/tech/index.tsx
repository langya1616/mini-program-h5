import { useState, useEffect } from 'react'
import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro, { getEnv, ENV_TYPE } from '@tarojs/taro'
import { Network } from '@/network'
import FavoriteButton from '@/components/FavoriteButton'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

interface TechDocument {
  id: string
  title: string
  description: string
  fileUrl: string
  fileName: string
  fileSize: string
  fileType: 'pdf' | 'doc' | 'docx' | 'xls' | 'xlsx' | 'ppt' | 'pptx'
  downloadCount: number
  views: number
  createdAt: string
}

interface StatsMap {
  [itemId: string]: { views: number; downloads: number }
}

// 判断是否为H5环境
const isH5 = () => getEnv() === ENV_TYPE.WEB

export default function TechDocumentsPage() {
  const [documents, setDocuments] = useState<TechDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [activeType, setActiveType] = useState<string>('all')
  const [searchKeyword, setSearchKeyword] = useState<string>('')
  const [statsMap, setStatsMap] = useState<StatsMap>({})

  // 添加分享功能
  usePageShare({
    title: '技术资料 - 药通宝',
    path: '/pages/knowledge/tech/index'
  })

  // 文件类型筛选
  const fileTypes = [
    { key: 'all', label: '全部' },
    { key: 'pdf', label: 'PDF' },
    { key: 'doc', label: '文档' },
    { key: 'xls', label: '表格' },
    { key: 'ppt', label: '演示' }
  ]

  const loadDocuments = async () => {
    try {
      setLoading(true)
      const res = await Network.request({
        url: '/api/knowledge/tech-documents',
        method: 'GET'
      })

      console.log('[tech] 完整响应:', res)
      console.log('[tech] res.statusCode:', res.statusCode)
      console.log('[tech] res.data:', res.data)

      // 处理不同的响应格式
      let docsData: any[] = []

      if (res.data) {
        if (Array.isArray(res.data)) {
          docsData = res.data
        } else if (res.data.data && Array.isArray(res.data.data)) {
          docsData = res.data.data
        } else if (res.data.list && Array.isArray(res.data.list)) {
          docsData = res.data.list
        }
      }

      console.log('[tech] 解析后的数据:', docsData)

      if (docsData.length > 0) {
        // 转换后端数据格式为前端格式
        const docs = docsData.map((item: any) => ({
          id: String(item.id),
          title: item.title,
          description: item.description || '',
          fileUrl: item.fileUrl || item.file_url || '',
          fileName: item.fileName || item.file_name || item.title,
          fileSize: item.fileSize || item.file_size || '未知',
          fileType: (item.fileType || item.file_type || 'pdf').toLowerCase() as TechDocument['fileType'],
          downloadCount: item.downloadCount || item.download_count || 0,
          views: item.views || 0,
          createdAt: item.createdAt || item.created_at || ''
        }))
        setDocuments(docs)

        // 加载统计数据
        loadStats(docs.map(d => d.id))
      } else {
        console.warn('[tech] 未获取到技术资料数据')
        setDocuments([])
      }
    } catch (error) {
      console.error('[tech] 获取技术资料失败:', error)
      // 出错时显示空数组，不显示示例数据
      setDocuments([])
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async (itemIds: string[]) => {
    try {
      const res = await Network.request({
        url: '/api/knowledge/stats/batch',
        method: 'POST',
        data: { category: 'tech', itemIds }
      })
      if (res.data?.code === 200 && res.data?.data) {
        setStatsMap(res.data.data)
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }

  useEffect(() => {
    loadDocuments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 按类型和关键词筛选
  const filteredDocuments = documents
    .filter(doc => {
      const typeMatch = activeType === 'all' || 
        (activeType === 'doc' && (doc.fileType === 'doc' || doc.fileType === 'docx')) ||
        (activeType === 'xls' && (doc.fileType === 'xls' || doc.fileType === 'xlsx')) ||
        (activeType === 'ppt' && (doc.fileType === 'ppt' || doc.fileType === 'pptx')) ||
        doc.fileType === activeType
      const keywordMatch = searchKeyword === '' || 
        doc.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        doc.description.toLowerCase().includes(searchKeyword.toLowerCase())
      return typeMatch && keywordMatch
    })

  // 生成文件URL
  const getFileUrl = (doc: TechDocument): string => {
    if (doc.fileUrl) return doc.fileUrl
    return `/api/files/${encodeURIComponent(doc.fileName)}`
  }

  // 预览文件（在线打开）
  const handlePreview = async (doc: TechDocument) => {
    // 增加观看次数
    try {
      await Network.request({
        url: `/api/knowledge/stats/tech/${doc.id}/view`,
        method: 'POST'
      })
      setStatsMap(prev => ({
        ...prev,
        [doc.id]: {
          views: (prev[doc.id]?.views || 0) + 1,
          downloads: prev[doc.id]?.downloads || 0
        }
      }))
    } catch (error) {
      console.error('更新观看次数失败:', error)
    }

    const fileUrl = getFileUrl(doc)
    console.log('[tech] opening file:', fileUrl)
    
    // H5端直接在新窗口打开
    if (isH5()) {
      window.open(fileUrl, '_blank')
    } else {
      // 小程序端下载后打开
      openDocument(doc, fileUrl)
    }
  }

  // 下载文件
  const handleDownload = async (doc: TechDocument) => {
    // 增加下载次数
    try {
      await Network.request({
        url: `/api/knowledge/stats/tech/${doc.id}/download`,
        method: 'POST'
      })
      setStatsMap(prev => ({
        ...prev,
        [doc.id]: {
          views: prev[doc.id]?.views || 0,
          downloads: (prev[doc.id]?.downloads || 0) + 1
        }
      }))
    } catch (error) {
      console.error('更新下载次数失败:', error)
    }

    const fileUrl = getFileUrl(doc)
    console.log('[tech] downloading file:', fileUrl)

    if (isH5()) {
      // H5端直接打开下载链接
      const link = document.createElement('a')
      link.href = fileUrl
      link.download = doc.fileName
      link.target = '_blank'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      // 小程序端下载文件
      Taro.showLoading({ title: '下载中...' })
      try {
        const downloadRes = await Network.downloadFile({
          url: fileUrl
        })

        // 检查下载结果
        if (!downloadRes.tempFilePath || downloadRes.statusCode >= 400) {
          Taro.hideLoading()
          console.error('[tech] download failed, statusCode:', downloadRes.statusCode)

          // 根据状态码显示不同的提示
          let message = '文件不存在或已下架'
          if (downloadRes.statusCode === 404) {
            message = '文件暂不可用，正在上传中，请稍后再试'
          } else if (downloadRes.statusCode === 0 || !downloadRes.statusCode) {
            message = '网络连接失败，请检查网络后重试'
          }

          Taro.showToast({ title: message, icon: 'none', duration: 3000 })
          return
        }

        Taro.hideLoading()

        // 保存到本地
        const savedPath = await Taro.saveFile({
          tempFilePath: downloadRes.tempFilePath
        })
        Taro.showToast({ title: '下载成功', icon: 'success' })
        console.log('[tech] file saved:', savedPath)
      } catch (err) {
        Taro.hideLoading()
        console.error('下载文件失败:', err)

        // 根据错误类型显示不同的提示
        let message = '下载失败，请重试'
        if (err instanceof Error) {
          if (err.message.includes('404')) {
            message = '文件暂不可用，正在上传中，请稍后再试'
          } else if (err.message.includes('网络') || err.message.includes('timeout')) {
            message = '网络连接失败，请检查网络后重试'
          }
        }

        Taro.showToast({ title: message, icon: 'none', duration: 3000 })
      }
    }
  }

  // 打开文档（小程序端）
  const openDocument = async (doc: TechDocument, fileUrl: string) => {
    Taro.showLoading({ title: '下载中...' })
    
    try {
      const downloadRes = await Network.downloadFile({
        url: fileUrl
      })
      
      // 检查下载结果
      if (!downloadRes.tempFilePath || downloadRes.statusCode >= 400) {
        Taro.hideLoading()
        console.error('[tech] preview download failed, statusCode:', downloadRes.statusCode)
        Taro.showToast({ title: '文件不存在或已下架', icon: 'none' })
        return
      }
      
      Taro.hideLoading()
      
      // 打开文档
      Taro.openDocument({
        filePath: downloadRes.tempFilePath,
        fileType: doc.fileType === 'pdf' ? 'pdf' : 'docx',
        success: () => {
          console.log('打开文档成功')
        },
        fail: (err) => {
          console.error('打开文档失败:', err)
          Taro.showModal({
            title: '提示',
            content: `文件已下载，文件名：${doc.fileName}`,
            showCancel: false
          })
        }
      })
    } catch (err) {
      Taro.hideLoading()
      console.error('下载文件失败:', err)
      Taro.showToast({ title: '下载失败，请重试', icon: 'none' })
    }
  }

  // 获取文件图标
  const getFileIcon = (fileType: string) => {
    const type = fileType.toLowerCase()
    if (type === 'pdf') return '📄'
    if (type.includes('doc')) return '📝'
    if (type.includes('xls')) return '📊'
    if (type.includes('ppt')) return '📽'
    return '📎'
  }

  // 格式化文件大小显示
  const formatFileSize = (size: string) => {
    return size.toUpperCase()
  }

  // 格式化数字显示
  const formatCount = (count: number): string => {
    if (count >= 10000) {
      return `${(count / 10000).toFixed(1)}万`
    }
    return count.toString()
  }

  if (loading) {
    return (
      <View className="tech-page">
        <BackButton />
        <View className="bg-gradient-to-r from-teal-600 to-green-500 px-4 py-6">
          <Text className="block text-white text-xl font-bold text-center">
            技术资料
          </Text>
          <Text className="block text-cyan-100 text-sm text-center mt-1">
            专业技术文档下载
          </Text>
        </View>
        <View className="loading-container">
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="tech-page">
      {/* 返回按钮 */}
      <BackButton />
      
      {/* 顶部标题区域 */}
      <View className="bg-gradient-to-r from-teal-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-xl font-bold text-center">
          技术资料
        </Text>
        <Text className="block text-teal-100 text-sm text-center mt-1">
          专业技术文档下载
        </Text>
      </View>

      {/* 搜索栏 */}
      <View className="search-bar">
        <Text className="search-icon">🔍</Text>
        <Input
          className="search-input"
          type="text"
          placeholder="搜索技术资料..."
          value={searchKeyword}
          onInput={(e) => setSearchKeyword(e.detail.value)}
        />
        {searchKeyword && (
          <Text className="clear-icon" onClick={() => setSearchKeyword('')}>✕</Text>
        )}
      </View>

      {/* 类型筛选 */}
      <View className="type-filter">
        {fileTypes.map(type => (
          <View
            key={type.key}
            className={`type-item ${activeType === type.key ? 'active' : ''}`}
            onClick={() => setActiveType(type.key)}
          >
            <Text className="type-text">{type.label}</Text>
          </View>
        ))}
      </View>

      {/* 文件列表 */}
      <ScrollView scrollY className="file-list">
        <View className="file-count">
          <Text className="folder-icon">📁</Text>
          <Text className="count-text">共 {filteredDocuments.length} 个文件</Text>
        </View>

        {filteredDocuments.map(doc => {
          const stats = statsMap[doc.id] || { views: 0, downloads: 0 }
          return (
            <View 
              key={doc.id} 
              className="file-card"
            >
              <View className="file-card-content" onClick={() => handlePreview(doc)}>
                <View className="file-icon">
                  <Text className="file-icon-text">{getFileIcon(doc.fileType)}</Text>
                </View>
                
                <View className="file-info">
                  <Text className="file-name">{doc.title}</Text>
                  {doc.description && (
                    <Text className="file-desc">{doc.description}</Text>
                  )}
                  <View className="file-meta">
                    <Text className="file-date">{doc.createdAt}</Text>
                    <Text className="file-type">{formatFileSize(doc.fileSize)}</Text>
                    <Text className="file-stats">👁 {formatCount(stats.views)}  ⬇ {formatCount(stats.downloads)}</Text>
                  </View>
                </View>
              </View>
              
              <View className="file-actions">
                <View 
                  className="action-btn download-btn"
                  onClick={(e) => { e.stopPropagation(); handleDownload(doc); }}
                >
                  <Text className="action-btn-text">下载</Text>
                </View>
                <FavoriteButton
                  itemType="tech"
                  itemId={doc.id}
                  itemData={{ id: doc.id, title: doc.title, fileType: doc.fileType, fileName: doc.fileName }}
                  size="small"
                />
              </View>
            </View>
          )
        })}

        {/* 空状态 */}
        {filteredDocuments.length === 0 && (
          <View className="empty-state">
            <Text className="empty-icon">📂</Text>
            <Text className="empty-text">暂无技术资料</Text>
            <Text className="empty-subtext">请稍后查看或联系管理员上传</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}
