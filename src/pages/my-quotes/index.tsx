import { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { Network } from '@/network'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

type QuoteType = 'quotes' | 'inquiries'

interface Quote {
  id: number
  type: string
  herb_name: string
  specification?: string
  // 报价字段
  quantity?: number
  unit?: string
  price?: number | null
  // 询价字段
  inquiry_quantity?: number
  inquiry_unit?: string
  budget_price?: number | null
  origin_province?: string
  origin_city?: string
  origin_county?: string
  origin_requirement?: string
  invoice_type?: string
  payment_type?: string
  package_type?: string
  contact_person: string
  contact_phone: string
  description?: string
  status: string
  created_at: string
  trading_post_id?: number
  trading_post_type?: string
  trading_post_herb_name?: string
}

// 状态配置
const statusConfig: Record<string, { label: string; className: string }> = {
  pending: { label: '待回复', className: 'status-pending' },
  accepted: { label: '已接受', className: 'status-accepted' },
  rejected: { label: '已拒绝', className: 'status-rejected' },
  expired: { label: '已过期', className: 'status-expired' },
}

export default function MyQuotesPage() {
  const [quoteType, setQuoteType] = useState<QuoteType>('quotes')
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [inquiries, setInquiries] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)

  // 添加分享功能
  usePageShare({
    title: '报价/询价 - 药通宝',
    path: '/pages/my-quotes/index'
  })

  useDidShow(() => {
    checkLogin()
  })

  // 检查登录状态
  const checkLogin = async () => {
    try {
      const token = Taro.getStorageSync('token')
      if (!token) {
        Taro.showModal({
          title: '提示',
          content: '请先登录',
          showCancel: false,
          success: () => {
            Taro.navigateBack()
          }
        })
        return
      }
      loadData(token)
    } catch (error) {
      console.error('检查登录状态失败:', error)
      Taro.navigateBack()
    }
  }

  // 加载数据
  const loadData = async (token: string) => {
    setLoading(true)
    try {
      // 加载收到的报价（我是采购商）
      const quotesRes = await Network.request({
        url: '/api/quotes/received',
        method: 'GET',
        header: {
          'Authorization': token
        }
      })
      
      if (quotesRes.data.code === 200) {
        setQuotes(quotesRes.data.data || [])
      }

      // 加载收到的询价（我是供应商）
      const inquiriesRes = await Network.request({
        url: '/api/inquiry/received',
        method: 'GET',
        header: {
          'Authorization': token
        }
      })
      
      if (inquiriesRes.data.code === 200) {
        setInquiries(inquiriesRes.data.data || [])
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  // 更新报价状态
  const handleUpdateStatus = async (id: number, status: 'accepted' | 'rejected') => {
    try {
      const token = Taro.getStorageSync('token')
      const url = quoteType === 'quotes' 
        ? `/api/quotes/${id}/status` 
        : `/api/inquiry/${id}/status`
      
      const res = await Network.request({
        url: url,
        method: 'PUT',
        data: { status },
        header: {
          'Authorization': token
        }
      })
      
      if (res.data.code === 200) {
        Taro.showToast({ title: status === 'accepted' ? '已接受' : '已拒绝', icon: 'success' })
        loadData(token)
      } else {
        Taro.showToast({ title: res.data.msg || '操作失败', icon: 'none' })
      }
    } catch (error) {
      console.error('更新状态失败:', error)
      Taro.showToast({ title: '操作失败', icon: 'none' })
    }
  }

  // 删除报价/询价
  const handleDelete = async (id: number) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            const token = Taro.getStorageSync('token')
            const url = quoteType === 'quotes' 
              ? `/api/quotes/${id}` 
              : `/api/inquiry/${id}`
            
            const deleteRes = await Network.request({
              url: url,
              method: 'DELETE',
              header: {
                'Authorization': token
              }
            })
            
            if (deleteRes.data.code === 200) {
              Taro.showToast({ title: '删除成功', icon: 'success' })
              loadData(token)
            } else {
              Taro.showToast({ title: deleteRes.data.msg || '删除失败', icon: 'none' })
            }
          } catch (error) {
            console.error('删除失败:', error)
            Taro.showToast({ title: '删除失败', icon: 'none' })
          }
        }
      }
    })
  }

  // 格式化日期
  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  // 拨打电话
  const handleCall = (phone: string) => {
    Taro.makePhoneCall({ phoneNumber: phone })
  }

  const currentData = quoteType === 'quotes' ? quotes : inquiries

  return (
    <View className="my-quotes-page">
      {/* 导航栏 */}
      <View className="header-section">
        <View className="header-content">
          <Text className="header-title">报价/询价</Text>
          <Text className="header-subtitle">查看收到的报价与询价信息</Text>
        </View>
      </View>

      {/* Tab切换 */}
      <View className="tab-container">
        <View
          className={`tab-item ${quoteType === 'quotes' ? 'active quotes' : ''}`}
          onClick={() => setQuoteType('quotes')}
        >
          <Text className="tab-text">收到报价（我采购）</Text>
          {quotes.length > 0 && (
            <View className="tab-badge quotes">
              <Text className="badge-text">{quotes.length}</Text>
            </View>
          )}
        </View>
        <View
          className={`tab-item ${quoteType === 'inquiries' ? 'active inquiries' : ''}`}
          onClick={() => setQuoteType('inquiries')}
        >
          <Text className="tab-text">收到询价（我供应）</Text>
          {inquiries.length > 0 && (
            <View className="tab-badge inquiries">
              <Text className="badge-text">{inquiries.length}</Text>
            </View>
          )}
        </View>
      </View>

      {/* 内容区 */}
      <ScrollView scrollY className="content-container">
        {loading ? (
          <View className="loading-container">
            <View className="loading-spinner" />
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : currentData.length === 0 ? (
          <View className="empty-container">
            <Text className="empty-icon">📭</Text>
            <Text className="empty-text">
              {quoteType === 'quotes' ? '暂无收到的报价' : '暂无收到的询价'}
            </Text>
            <Text className="empty-hint">
              {quoteType === 'quotes' ? '发布的采购信息将在这里收到报价' : '发布的供应信息将在这里收到询价'}
            </Text>
          </View>
        ) : (
          <View className="quotes-list">
            {currentData.map((item) => {
              const statusInfo = statusConfig[item.status] || statusConfig.pending
              
              return (
                <View key={item.id} className="quote-card">
                  {/* 顶部：类型、药材名称、状态 */}
                  <View className="quote-header">
                    <View className={`type-tag ${quoteType === 'quotes' ? 'quotes' : 'inquiries'}`}>
                      <Text className="type-tag-text">
                        {quoteType === 'quotes' ? '报价' : '询价'}
                      </Text>
                    </View>
                    <Text className="herb-name-header">{item.herb_name}</Text>
                    <View className={`status-tag ${statusInfo.className}`}>
                      <Text className="status-tag-text">{statusInfo.label}</Text>
                    </View>
                  </View>

                  {/* 信息行 - 不换行 */}
                  <View className="info-row">
                    {item.specification && (
                      <Text className="info-text">规格：{item.specification}</Text>
                    )}
                    <Text className="info-text highlight">
                      {quoteType === 'quotes' ? '数量' : '采购量'}：{quoteType === 'quotes' ? item.quantity : item.inquiry_quantity} {quoteType === 'quotes' ? item.unit : item.inquiry_unit}
                    </Text>
                    {(quoteType === 'quotes' ? item.price : item.budget_price) && (
                      <Text className="info-text price">
                        {quoteType === 'quotes' ? '报价' : '预算'}：¥{quoteType === 'quotes' ? item.price : item.budget_price}/{quoteType === 'quotes' ? item.unit : item.inquiry_unit}
                      </Text>
                    )}
                    {item.origin_province && (
                      <Text className="info-text">产地：{item.origin_province} {item.origin_city} {item.origin_county}</Text>
                    )}
                  </View>

                  {/* 联系信息行 */}
                  <View className="contact-row">
                    <Text className="info-text">联系人：{item.contact_person}</Text>
                    <Text className="info-text phone">电话：{item.contact_phone}</Text>
                    <View
                      className="call-btn-small"
                      onClick={() => handleCall(item.contact_phone)}
                    >
                      <Text className="call-btn-small-text">拨打</Text>
                    </View>
                  </View>

                  {/* 备注 - 单独一行 */}
                  {item.description && (
                    <View className="description-row">
                      <Text className="description-label">备注：</Text>
                      <Text className="description-text">{item.description}</Text>
                    </View>
                  )}

                  {/* 时间 */}
                  <Text className="time-text">
                    收到时间：{formatDate(item.created_at)}
                  </Text>

                  {/* 操作按钮 */}
                  <View className="action-buttons">
                    {item.status === 'pending' && (
                      <>
                        <View
                          className="accept-btn"
                          onClick={() => handleUpdateStatus(item.id, 'accepted')}
                        >
                          <Text className="accept-btn-text">接受</Text>
                        </View>
                        <View
                          className="reject-btn"
                          onClick={() => handleUpdateStatus(item.id, 'rejected')}
                        >
                          <Text className="reject-btn-text">拒绝</Text>
                        </View>
                      </>
                    )}
                    <View
                      className="delete-btn"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Text className="delete-btn-text">删除</Text>
                    </View>
                  </View>
                </View>
              )
            })}
          </View>
        )}
      </ScrollView>

      {/* 底部按钮 */}
      <View className="bottom-btn-container">
        <View 
          className="bottom-btn"
          onClick={() => Taro.switchTab({ url: '/pages/trading/index' })}
        >
          <Text className="bottom-btn-text">去采销市场</Text>
        </View>
      </View>
    </View>
  )
}
