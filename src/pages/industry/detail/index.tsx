import { View, Text, Image, Input } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

declare const PROJECT_DOMAIN: string

interface PostDetail {
  id: number
  category: string
  categoryName: string
  title: string
  content: string
  companyName: string
  contactName: string
  contactPhone: string
  photoUrl: string
  createdAt: string
}

interface Comment {
  id: number
  content: string
  createdAt: string
  phone: string
  displayName: string
}

const categoryNames: Record<string, string> = {
  seed: '种子种苗',
  fertilizer: '肥料农药',
  machinery: '病虫草害',
  testing: '检验检测',
  service: '技术服务',
  tech: '土地厂房',
  equipment: '机械设备'
}

// 处理图片URL，将相对路径转换为完整URL
const getImageUrl = (url: string): string => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // H5 开发环境：相对路径由 Vite 代理
  // 小程序环境：需要完整 URL
  const env = Taro.getEnv() as string
  const isH5 = env === 'h5' || env === 'WEB'
  
  // H5 环境使用相对路径
  if (isH5) {
    return url
  }
  
  // 小程序环境拼接域名
  return `${PROJECT_DOMAIN}${url}`
}

// 格式化时间显示
const formatTime = (dateStr: string) => {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

export default function IndustryDetailPage() {
  const router = useRouter()
  const [post, setPost] = useState<PostDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [comments, setComments] = useState<Comment[]>([])
  const [commentInput, setCommentInput] = useState('')
  const [showCommentInput, setShowCommentInput] = useState(false)

  // 添加分享功能
  usePageShare({
    title: post ? `${post.title} - 药通宝产业链合作` : '产业链合作详情 - 药通宝',
    path: `/pages/industry/detail/index?id=${router.params.id || ''}`
  })

  useEffect(() => {
    const postId = router.params.id
    if (postId) {
      loadPostDetail(postId)
      loadComments(parseInt(postId))
    }
  }, [router.params.id])

  const loadPostDetail = async (id: string) => {
    try {
      setLoading(true)
      const res = await Network.request({
        url: `/api/industry/posts/${id}`,
        method: 'GET'
      })

      if (res.data?.code === 200 && res.data?.data) {
        setPost(res.data.data)
      } else {
        Taro.showToast({ title: '信息不存在', icon: 'none' })
        setTimeout(() => Taro.navigateBack(), 1500)
      }
    } catch (error) {
      console.error('加载详情失败:', error)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const loadComments = async (postId: number) => {
    try {
      const res = await Network.request({
        url: `/api/industry/posts/${postId}/comments`,
        method: 'GET'
      })
      if (res.data?.code === 200) {
        setComments(res.data.data || [])
      }
    } catch (error) {
      console.error('加载留言失败:', error)
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  }

  const handleCallPhone = () => {
    if (post?.contactPhone) {
      Taro.makePhoneCall({
        phoneNumber: post.contactPhone,
        fail: () => {
          Taro.showToast({ title: '拨打失败', icon: 'none' })
        }
      })
    }
  }

  const handleSubmitComment = async () => {
    if (!commentInput.trim()) {
      Taro.showToast({ title: '请输入留言内容', icon: 'none' })
      return
    }

    const token = Taro.getStorageSync('token')
    if (!token) {
      Taro.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    if (!post?.id) {
      Taro.showToast({ title: '数据加载中，请稍后重试', icon: 'none' })
      return
    }

    try {
      const res = await Network.request({
        url: `/api/industry/posts/${post.id}/comments`,
        method: 'POST',
        data: { content: commentInput.trim() },
        header: { Authorization: `Bearer ${token}` }
      })

      if (res.data?.code === 200) {
        Taro.showToast({ title: '留言成功', icon: 'success' })
        setCommentInput('')
        setShowCommentInput(false)
        loadComments(post.id)
      } else {
        Taro.showToast({ title: res.data?.msg || '留言失败', icon: 'none' })
      }
    } catch (error) {
      console.error('留言失败:', error)
      Taro.showToast({ title: '留言失败', icon: 'none' })
    }
  }

  if (loading) {
    return (
      <View className="detail-page">
        <BackButton />
        <View className="loading-container">
          <Text className="loading-text">加载中...</Text>
        </View>
      </View>
    )
  }

  if (!post) {
    return (
      <View className="detail-page">
        <BackButton />
        <View className="empty-container">
          <Text className="empty-text">信息不存在</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="detail-page">
      <BackButton />

      {/* 头部 */}
      <View className="header-section">
        <View className="category-tag">{post.categoryName || categoryNames[post.category]}</View>
        <Text className="post-date">{formatDate(post.createdAt)}</Text>
      </View>

      <View className="content-container">
        {/* 标题 */}
        <View className="detail-field">
          <Text className="field-label">标题 <Text className="required">*</Text></Text>
          <Text className="title-value">{post.title}</Text>
        </View>

        {/* 详细内容 */}
        <View className="detail-field">
          <Text className="field-label">详细内容 <Text className="required">*</Text></Text>
          <Text className="content-value">{post.content}</Text>
        </View>

        {/* 照片 */}
        {post.photoUrl && (
          <View className="detail-field">
            <Text className="field-label">照片</Text>
            <Image 
              className="detail-photo" 
              src={getImageUrl(post.photoUrl)} 
              mode="widthFix"
              onClick={() => {
                Taro.previewImage({
                  urls: [getImageUrl(post.photoUrl)]
                })
              }}
            />
          </View>
        )}

        {/* 公司信息 */}
        {post.companyName && (
          <View className="detail-field">
            <Text className="field-label">公司名称</Text>
            <Text className="field-value">{post.companyName}</Text>
          </View>
        )}

        {/* 联系人 */}
        <View className="detail-field">
          <Text className="field-label">联系人 <Text className="required">*</Text></Text>
          <Text className="field-value">{post.contactName}</Text>
        </View>

        {/* 联系电话 */}
        <View className="detail-field">
          <Text className="field-label">联系电话 <Text className="required">*</Text></Text>
          <View className="phone-row">
            <Text className="field-value phone-number">{post.contactPhone}</Text>
            <View className="phone-actions">
              <View className="action-btn call-btn" onClick={handleCallPhone}>
                <Text className="action-text">拨打</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 留言区域 */}
        <View className="comments-section">
          <View className="comments-header">
            <Text className="comments-title">留言 ({comments.length})</Text>
            <View 
              className="add-comment-btn"
              onClick={() => {
                const token = Taro.getStorageSync('token')
                if (!token) {
                  Taro.showToast({ title: '请先登录', icon: 'none' })
                  return
                }
                setShowCommentInput(!showCommentInput)
              }}
            >
              <Text className="add-comment-text">写留言</Text>
            </View>
          </View>

          {/* 留言输入框 */}
          {showCommentInput && (
            <View className="comment-input-area">
              <View className="comment-input-wrapper">
                <Input 
                  className="comment-input"
                  placeholder="请输入留言内容..."
                  value={commentInput}
                  onInput={(e) => setCommentInput(e.detail.value)}
                />
              </View>
              <View className="comment-submit-btn" onClick={handleSubmitComment}>
                <Text className="comment-submit-text">发送</Text>
              </View>
            </View>
          )}

          {/* 留言列表 */}
          {comments.length > 0 && (
            <View className="comments-list">
              {comments.map(comment => (
                <View key={comment.id} className="comment-item">
                  <View className="comment-user">
                    <Text className="comment-user-name">
                      {comment.displayName || (comment.phone ? `${comment.phone.slice(0, 3)}****${comment.phone.slice(-4)}` : '匿名用户')}
                    </Text>
                    <Text className="comment-time">{formatTime(comment.createdAt)}</Text>
                  </View>
                  <Text className="comment-content">{comment.content}</Text>
                </View>
              ))}
            </View>
          )}

          {comments.length === 0 && (
            <View className="no-comments">
              <Text className="no-comments-text">暂无留言，快来发表第一条留言吧</Text>
            </View>
          )}
        </View>
      </View>

      <View className="bottom-spacer" />
    </View>
  )
}
