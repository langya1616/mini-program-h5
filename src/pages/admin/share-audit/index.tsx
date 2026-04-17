import { View, Text, ScrollView, Textarea } from '@tarojs/components'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import './index.scss'

interface ShareItem {
  id: number
  type: 'file' | 'link'
  category: 'courseware' | 'tech'
  title: string
  description: string
  fileName?: string
  fileUrl?: string
  linkUrl?: string
  status: 'pending' | 'approved' | 'rejected'
  rejectReason?: string
  createdAt: string
  userName?: string
}

const STATUS_MAP = {
  pending: { text: '待审核', class: 'status-pending' },
  approved: { text: '已通过', class: 'status-approved' },
  rejected: { text: '已拒绝', class: 'status-rejected' }
}

const CATEGORY_MAP = {
  courseware: '专家授课-课件分享',
  tech: '技术资料'
}

export default function ShareAuditPage() {
  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 知识库分享审核',
    path: '/pages/admin/share-audit/index'
  }))

  useShareTimeline(() => ({
    title: '药通宝 - 知识库分享审核',
    query: '',
    imageUrl: ''
  }))

  const [shares, setShares] = useState<ShareItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'pending' | 'all'>('pending')
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectingId, setRejectingId] = useState<number | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    loadShares()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  const loadShares = async () => {
    setLoading(true)
    try {
      const token = Taro.getStorageSync('token')
      const res = await Network.request({
        url: `/api/knowledge/shares?status=${activeTab === 'pending' ? 'pending' : 'all'}`,
        method: 'GET',
        header: {
          'authorization': token
        }
      })

      console.log('分享列表:', res.data)

      if (res.data?.code === 200 && res.data.data) {
        setShares(res.data.data)
      }
    } catch (error) {
      console.error('加载分享列表失败:', error)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  // 通过审核
  const handleApprove = async (id: number) => {
    const confirm = await Taro.showModal({
      title: '确认通过',
      content: '确定通过此分享内容吗？通过后将在对应板块展示。'
    })

    if (!confirm.confirm) return

    try {
      const token = Taro.getStorageSync('token')
      const res = await Network.request({
        url: `/api/knowledge/shares/${id}/approve`,
        method: 'POST',
        header: {
          'authorization': token
        }
      })

      if (res.data?.code === 200) {
        Taro.showToast({ title: '已通过', icon: 'success' })
        loadShares()
      } else {
        Taro.showToast({ title: res.data?.msg || '操作失败', icon: 'none' })
      }
    } catch (error) {
      console.error('审核失败:', error)
      Taro.showToast({ title: '操作失败', icon: 'none' })
    }
  }

  // 打开拒绝弹窗
  const openRejectModal = (id: number) => {
    setRejectingId(id)
    setRejectReason('')
    setShowRejectModal(true)
  }

  // 确认拒绝
  const handleReject = async () => {
    if (!rejectReason.trim()) {
      Taro.showToast({ title: '请填写拒绝原因', icon: 'none' })
      return
    }

    try {
      const token = Taro.getStorageSync('token')
      const res = await Network.request({
        url: `/api/knowledge/shares/${rejectingId}/reject`,
        method: 'POST',
        data: { reason: rejectReason.trim() },
        header: {
          'authorization': token
        }
      })

      if (res.data?.code === 200) {
        Taro.showToast({ title: '已拒绝', icon: 'success' })
        setShowRejectModal(false)
        loadShares()
      } else {
        Taro.showToast({ title: res.data?.msg || '操作失败', icon: 'none' })
      }
    } catch (error) {
      console.error('拒绝失败:', error)
      Taro.showToast({ title: '操作失败', icon: 'none' })
    }
  }

  // 查看文件/链接
  const handleView = (item: ShareItem) => {
    if (item.type === 'file' && item.fileUrl) {
      Taro.navigateTo({
        url: `/pages/pdf-viewer/index?url=${encodeURIComponent(item.fileUrl)}&title=${encodeURIComponent(item.title)}`
      })
    } else if (item.type === 'link' && item.linkUrl) {
      Taro.navigateTo({
        url: `/pages/webview/index?url=${encodeURIComponent(item.linkUrl)}&title=${encodeURIComponent(item.title)}`
      })
    }
  }

  return (
    <View className="audit-page">
      <BackButton />
      
      {/* 顶部标题 */}
      <View className="header">
        <Text className="header-title">分享内容审核</Text>
      </View>

      {/* Tab 切换 */}
      <View className="tabs">
        <View 
          className={`tab-item ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          <Text className="tab-text">待审核</Text>
        </View>
        <View 
          className={`tab-item ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <Text className="tab-text">全部</Text>
        </View>
      </View>

      {/* 列表 */}
      <ScrollView className="share-list" scrollY>
        {loading ? (
          <View className="loading-state">
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : shares.length === 0 ? (
          <View className="empty-state">
            <Text className="empty-text">暂无{activeTab === 'pending' ? '待审核' : ''}内容</Text>
          </View>
        ) : (
          shares.map(item => (
            <View key={item.id} className="share-item">
              <View className="item-header">
                <View className="item-tags">
                  <Text className="tag tag-category">{CATEGORY_MAP[item.category]}</Text>
                  <Text className="tag tag-type">{item.type === 'file' ? '文件' : '链接'}</Text>
                </View>
                <View className={`status ${STATUS_MAP[item.status].class}`}>
                  <Text className="status-text">{STATUS_MAP[item.status].text}</Text>
                </View>
              </View>

              <View className="item-content">
                <Text className="item-title">{item.title}</Text>
                <Text className="item-desc">{item.description}</Text>
                
                {item.type === 'file' && item.fileName && (
                  <View className="item-file" onClick={() => handleView(item)}>
                    <Text className="file-icon">📄</Text>
                    <Text className="file-name">{item.fileName}</Text>
                    <Text className="file-view">查看</Text>
                  </View>
                )}

                {item.type === 'link' && item.linkUrl && (
                  <View className="item-link" onClick={() => handleView(item)}>
                    <Text className="link-icon">🔗</Text>
                    <Text className="link-url">{item.linkUrl}</Text>
                  </View>
                )}
              </View>

              <View className="item-footer">
                <Text className="item-time">{item.createdAt}</Text>
                {item.status === 'pending' && (
                  <View className="item-actions">
                    <View className="action-btn reject" onClick={() => openRejectModal(item.id)}>
                      <Text className="action-text">拒绝</Text>
                    </View>
                    <View className="action-btn approve" onClick={() => handleApprove(item.id)}>
                      <Text className="action-text">通过</Text>
                    </View>
                  </View>
                )}
                {item.status === 'rejected' && item.rejectReason && (
                  <Text className="reject-reason">拒绝原因：{item.rejectReason}</Text>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* 拒绝原因弹窗 */}
      {showRejectModal && (
        <View className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <View className="modal-content" onClick={(e) => e.stopPropagation()}>
            <View className="modal-header">
              <Text className="modal-title">拒绝原因</Text>
              <Text className="modal-close" onClick={() => setShowRejectModal(false)}>✕</Text>
            </View>
            <View className="modal-body">
              <View className="textarea-wrapper">
                <Textarea
                  className="textarea"
                  placeholder="请输入拒绝原因，将反馈给用户"
                  value={rejectReason}
                  onInput={(e) => setRejectReason(e.detail.value)}
                  maxlength={200}
                />
              </View>
            </View>
            <View className="modal-footer">
              <View className="modal-btn cancel" onClick={() => setShowRejectModal(false)}>
                <Text className="modal-btn-text">取消</Text>
              </View>
              <View className="modal-btn confirm" onClick={handleReject}>
                <Text className="modal-btn-text">确认拒绝</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}
