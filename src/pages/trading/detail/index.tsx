import { View, Text, ScrollView, Image } from '@tarojs/components'
import { useState, useEffect } from 'react'
import Taro, { useRouter } from '@tarojs/taro'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

// 获取完整图片 URL - 处理相对路径
const getFullImageUrl = (url: string): string => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }

  // H5 环境 - 直接返回相对路径, Vite proxy 会处理
  const env = Taro.getEnv() as string
  const isH5 = env === 'h5' || env === 'WEB'
  if (isH5) {
    return url
  }

  // 小程序环境 - 使用 PROJECT_DOMAIN
  const domain = typeof PROJECT_DOMAIN !== 'undefined' ? PROJECT_DOMAIN : ''

  if (!domain) {
    return url
  }

  return `${domain}${url}`
}

// 要求映射
const REQUIREMENT_LABELS: Record<string, string> = {
  gap: 'GAP药材',
  daodi: '道地药材',
  xianxian: '趁鲜资格',
  jicai: '集采品种',
  suyuan: '溯源码'
}

type PostType = 'demand' | 'supply'
type PostStatus = 'pending' | 'in_progress' | 'completed'

type TradingPost = {
  id: number
  type: PostType
  herb_name: string
  quantity: number
  unit: string
  price?: number
  requirements?: string[]
  contact_person: string
  contact_phone: string
  contact_wechat?: string
  province?: string
  city?: string
  address?: string
  description?: string
  photos?: string[]
  status: PostStatus
  created_at: string
  updated_at: string
  specification?: string
  origin_province?: string
  origin_city?: string
  origin_county?: string
  origin_requirement?: string
  invoice_type?: string
  payment_type?: string
  package_type?: string
  company_name?: string  // 发布者公司名称
}

const TradingDetailPage = () => {
  const router = useRouter()
  const postId = router.params.id

  const [post, setPost] = useState<TradingPost | null>(null)
  const [loading, setLoading] = useState(true)

  // 添加分享功能
  usePageShare({
    title: post ? `${post.herb_name} - 采销详情` : '采销详情 - 药通宝',
    path: `/pages/trading/detail/index?id=${postId || ''}`
  })

  useEffect(() => {
    if (postId) {
      loadPostDetail(parseInt(postId))
    }
  }, [postId])

  const loadPostDetail = async (id: number) => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/trading/posts-v2',
        method: 'GET'
      })

      if (res.data && res.data.code === 200) {
        const posts = res.data.data || []
        const foundPost = posts.find((p: TradingPost) => p.id === id)
        if (foundPost) {
          setPost(foundPost)
        } else {
          Taro.showToast({ title: '信息不存在', icon: 'none' })
          setTimeout(() => Taro.navigateBack(), 1500)
        }
      } else {
        Taro.showToast({ title: res.data?.msg || '加载失败', icon: 'none' })
      }
    } catch (error) {
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  }

  const handlePreviewPhoto = (index: number) => {
    if (post?.photos) {
      const fullUrls = post.photos.map(url => getFullImageUrl(url))
      Taro.previewImage({
        current: fullUrls[index],
        urls: fullUrls
      })
    }
  }

  const handleCall = () => {
    if (post?.contact_phone) {
      Taro.makePhoneCall({
        phoneNumber: post.contact_phone
      })
    }
  }

  // 报价按钮 - 仅采购模式
  const handleQuote = () => {
    if (post) {
      Taro.navigateTo({
        url: `/pages/submit-quote/index?postId=${post.id}&herbName=${encodeURIComponent(post.herb_name)}&specification=${encodeURIComponent(post.specification || '')}&quantity=${post.quantity}&unit=${encodeURIComponent(post.unit)}`
      })
    }
  }

  // 采购询价按钮 - 仅供应模式
  const handleInquiry = () => {
    if (post) {
      Taro.navigateTo({
        url: `/pages/submit-inquiry/index?postId=${post.id}&herbName=${encodeURIComponent(post.herb_name)}&specification=${encodeURIComponent(post.specification || '')}&quantity=${post.quantity}&unit=${encodeURIComponent(post.unit)}&price=${post.price || ''}`
      })
    }
  }

  if (loading) {
    return (
      <ScrollView className="trading-detail-page" scrollY>
        <BackButton />
        <View className="loading-container">
          <Text className="loading-text">加载中...</Text>
        </View>
      </ScrollView>
    )
  }

  if (!post) {
    return (
      <ScrollView className="trading-detail-page" scrollY>
        <BackButton />
        <View className="empty-container">
          <Text className="empty-text">信息不存在</Text>
        </View>
      </ScrollView>
    )
  }

  return (
    <ScrollView className={`trading-detail-page ${post.type}`} scrollY>
      <BackButton />

      {/* 导航栏 */}
      <View className={`nav-header ${post.type}`}>
        <Text className="nav-title">{post.type === 'demand' ? '采购详情' : '供应详情'}</Text>
      </View>

      {/* 基本信息 */}
      <View className="detail-section">
        <View className="section-title">基本信息</View>
        <View className="info-grid">
          {/* 药材名称 */}
          <View className="info-item full-width">
            <Text className="info-label">药材名称</Text>
            <Text className={`info-value herb-name ${post.type}`}>{post.herb_name}</Text>
          </View>
          
          {/* 规格 */}
          {post.specification && (
            <View className="info-item">
              <Text className="info-label">规格</Text>
              <Text className="info-value">{post.specification}</Text>
            </View>
          )}
          
          {/* 产地/产地要求 */}
          {post.type === 'supply' && post.origin_province && (
            <View className="info-item">
              <Text className="info-label">产地</Text>
              <Text className="info-value">
                {post.origin_province} {post.origin_city} {post.origin_county}
              </Text>
            </View>
          )}
          {post.type === 'demand' && post.origin_requirement && (
            <View className="info-item">
              <Text className="info-label">产地要求</Text>
              <Text className="info-value">{post.origin_requirement}</Text>
            </View>
          )}
          
          <View className="info-item">
            <Text className="info-label">数量</Text>
            <Text className={`info-value highlight ${post.type}`}>{post.quantity} {post.unit}</Text>
          </View>
          <View className="info-item">
            <Text className="info-label">价格</Text>
            <Text className="info-value price">
              {post.price ? `¥${post.price}/${post.unit}` : '面议'}
            </Text>
          </View>
          <View className="info-item">
            <Text className="info-label">发布日期</Text>
            <Text className="info-value">{formatDate(post.created_at)}</Text>
          </View>
        </View>
      </View>

      {/* 交易条件 */}
      {(post.invoice_type || post.payment_type || post.package_type) && (
        <View className="detail-section">
          <View className="section-title">交易条件</View>
          <View className="info-grid">
            {post.invoice_type && (
              <View className="info-item">
                <Text className="info-label">发票</Text>
                <Text className="info-value">{post.invoice_type}</Text>
              </View>
            )}
            {post.payment_type && (
              <View className="info-item">
                <Text className="info-label">{post.type === 'supply' ? '货款' : '付款'}</Text>
                <Text className="info-value">{post.payment_type}</Text>
              </View>
            )}
            {post.package_type && (
              <View className="info-item">
                <Text className="info-label">包装</Text>
                <Text className="info-value">{post.package_type}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* 说明/要求 */}
      {post.requirements && post.requirements.length > 0 && (
        <View className="detail-section">
          <View className="section-title">{post.type === 'supply' ? '说明' : '要求'}</View>
          <View className="requirements-list">
            {post.requirements.map((req, index) => (
              <View key={index} className={`requirement-tag ${post.type}`}>
                <Text className={`requirement-text ${post.type}`}>
                  {REQUIREMENT_LABELS[req] || req}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* 备注 */}
      {post.description && (
        <View className="detail-section">
          <View className="section-title">{post.type === 'supply' ? '备注' : '备注说明'}</View>
          <Text className="description-text">{post.description}</Text>
        </View>
      )}

      {/* 联系信息 */}
      <View className="detail-section">
        <View className="section-title">联系信息</View>
        <View className="contact-list">
          {post.company_name && (
            <View className="contact-item company-name-item">
              <Text className="contact-label">公司名称</Text>
              <Text className="contact-value company-name">{post.company_name}</Text>
            </View>
          )}
          <View className="contact-item">
            <Text className="contact-label">联系人</Text>
            <Text className="contact-value">{post.contact_person}</Text>
          </View>
          <View className="contact-item">
            <Text className="contact-label">联系电话</Text>
            <Text className={`contact-value phone ${post.type}`}>{post.contact_phone}</Text>
          </View>
          {post.contact_wechat && (
            <View className="contact-item">
              <Text className="contact-label">微信号</Text>
              <Text className="contact-value">{post.contact_wechat}</Text>
            </View>
          )}
          {post.address && (
            <View className="contact-item">
              <Text className="contact-label">详细地址</Text>
              <Text className="contact-value">{post.address}</Text>
            </View>
          )}
        </View>
      </View>

      {/* 照片展示 */}
      {post.type === 'supply' && post.photos && post.photos.length > 0 && (
        <View className="detail-section">
          <View className="section-title">实拍照片</View>
          <View className="photos-grid">
            {post.photos.map((photoUrl, index) => (
              <View
                key={index}
                className="photo-item"
                onClick={() => handlePreviewPhoto(index)}
              >
                <Image
                  src={getFullImageUrl(photoUrl)}
                  className="photo-image"
                  mode="aspectFill"
                />
              </View>
            ))}
          </View>
        </View>
      )}

      {/* 底部操作按钮 */}
      <View className="bottom-actions">
        {/* 采购模式显示报价按钮 */}
        {post.type === 'demand' && (
          <View className="quote-button" onClick={handleQuote}>
            <Text className="quote-text">我要报价</Text>
          </View>
        )}
        {/* 供应模式显示采购询价按钮 */}
        {post.type === 'supply' && (
          <View className="inquiry-button" onClick={handleInquiry}>
            <Text className="inquiry-text">采购询价</Text>
          </View>
        )}
        <View className={`call-button ${post.type}`} onClick={handleCall}>
          <Text className="call-text">拨打电话</Text>
        </View>
      </View>
    </ScrollView>
  )
}

export default TradingDetailPage
