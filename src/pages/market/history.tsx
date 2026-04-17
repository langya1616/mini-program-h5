import { useState, useEffect, useCallback } from 'react'
import Taro from '@tarojs/taro'
import { View, Text, ScrollView } from '@tarojs/components'
import { Network } from '@/network'
import { ArrowLeft, TrendingUp, TrendingDown, Minus } from 'lucide-react-taro'
import { usePageShare } from '@/hooks/usePageShare'
import './history.scss'

interface HistoryPrice {
  date: string
  price: number
}

interface HistoryData {
  herbName: string
  spec: string
  market: string
  prices: HistoryPrice[]
  trend: string
  changePercent: string
}

export default function HistoryPricePage() {
  const [historyData, setHistoryData] = useState<HistoryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // 获取路由参数并解码
  const params = Taro.getCurrentInstance().router?.params || {}
  const herbName = decodeURIComponent(params.herbName || '')
  const spec = decodeURIComponent(params.spec || '')
  const market = decodeURIComponent(params.market || '')

  // 添加分享功能
  usePageShare({
    title: `${herbName}价格走势 - 药通宝`,
    path: `/pages/market/history?herbName=${encodeURIComponent(herbName)}&spec=${encodeURIComponent(spec)}&market=${encodeURIComponent(market)}`
  })

  // 加载历史数据
  const loadHistoryData = useCallback(async () => {
    if (!herbName) {
      setError('缺少药材参数')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      console.log('[HistoryPrice] 加载数据:', { herbName, spec, market })

      // 构建 URL 查询参数
      const queryParams = new URLSearchParams()
      if (herbName) queryParams.append('herbName', herbName)
      if (spec) queryParams.append('spec', spec)
      if (market) queryParams.append('market', market)

      const res = await Network.request({
        url: `/api/market/history?${queryParams.toString()}`,
        method: 'GET'
      })

      console.log('[HistoryPrice] 历史价格响应:', res.data)

      if (res.data?.code === 200 && res.data?.data) {
        setHistoryData(res.data.data)
      } else {
        setError(res.data?.msg || '获取历史数据失败')
      }
    } catch (err) {
      console.error('[HistoryPrice] 加载失败:', err)
      setError('加载失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }, [herbName, spec, market])

  // 初始化加载数据
  useEffect(() => {
    loadHistoryData()
  }, [loadHistoryData])

  // 返回上一页
  const handleBack = () => {
    Taro.navigateBack()
  }

  // 获取趋势图标和颜色
  const getTrendInfo = () => {
    if (historyData?.trend === 'up') {
      return { icon: TrendingUp, color: '#22c55e', text: '上涨趋势', bgColor: '#dcfce7' }
    } else if (historyData?.trend === 'down') {
      return { icon: TrendingDown, color: '#ef4444', text: '下跌趋势', bgColor: '#fee2e2' }
    }
    return { icon: Minus, color: '#6b7280', text: '价格平稳', bgColor: '#f3f4f6' }
  }

  // 计算统计数据
  const getStats = () => {
    if (!historyData || historyData.prices.length === 0) return null

    const prices = historyData.prices.map(p => p.price)
    const latestPrice = prices[prices.length - 1]
    const maxPrice = Math.max(...prices)
    const minPrice = Math.min(...prices)
    const avgPrice = (prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(1)

    return { latestPrice, maxPrice, minPrice, avgPrice }
  }

  // 计算价格在范围内的相对位置（用于绘制简单柱状图）
  const getPricePosition = (price: number, minPrice: number, maxPrice: number) => {
    if (maxPrice === minPrice) return 50
    return ((price - minPrice) / (maxPrice - minPrice)) * 100
  }

  const trendInfo = getTrendInfo()
  const TrendIcon = trendInfo.icon
  const stats = getStats()

  // 价格数据（最近12个月）
  const recentPrices = historyData?.prices.slice(-12) || []

  return (
    <View className="history-page">
      {/* 导航栏 */}
      <View className="nav-bar">
        <View className="nav-back" onClick={handleBack}>
          <ArrowLeft size={20} color="#1f2937" />
        </View>
        <Text className="nav-title">{herbName}价格走势</Text>
        <View className="nav-placeholder" />
      </View>

      {/* 加载状态 */}
      {loading && (
        <View className="loading-state">
          <Text className="loading-text">加载中...</Text>
        </View>
      )}

      {/* 错误状态 */}
      {error && !loading && (
        <View className="error-state">
          <Text className="error-text">{error}</Text>
        </View>
      )}

      {/* 数据内容 */}
      {historyData && !loading && (
        <ScrollView className="content-scroll" scrollY>
          {/* 药材信息卡片 */}
          <View className="herb-card">
            <View className="herb-header">
              <View className="herb-info">
                <Text className="herb-name">{historyData.herbName}</Text>
                <Text className="herb-spec">{historyData.spec}</Text>
              </View>
              <View className="trend-badge" style={{ backgroundColor: trendInfo.bgColor }}>
                <TrendIcon size={16} color={trendInfo.color} />
                <Text className="trend-text" style={{ color: trendInfo.color }}>{trendInfo.text}</Text>
              </View>
            </View>
            <View className="herb-meta">
              <Text className="meta-label">市场</Text>
              <Text className="meta-value">{historyData.market}</Text>
            </View>
          </View>

          {/* 变化幅度 */}
          <View className="change-card">
            <Text className="change-label">近1年价格变化</Text>
            <Text className="change-value">
              {historyData.changePercent}
            </Text>
          </View>

          {/* 统计数据 */}
          {stats && (
            <View className="stats-card">
              <Text className="section-title">价格统计</Text>
              <View className="stats-grid">
                <View className="stat-item">
                  <Text className="stat-label">最新价格</Text>
                  <Text className="stat-value primary">{stats.latestPrice}元</Text>
                </View>
                <View className="stat-item">
                  <Text className="stat-label">最高价</Text>
                  <Text className="stat-value up">{stats.maxPrice}元</Text>
                </View>
                <View className="stat-item">
                  <Text className="stat-label">最低价</Text>
                  <Text className="stat-value down">{stats.minPrice}元</Text>
                </View>
                <View className="stat-item">
                  <Text className="stat-label">平均价</Text>
                  <Text className="stat-value">{stats.avgPrice}元</Text>
                </View>
              </View>
            </View>
          )}

          {/* 价格走势图（简化版） */}
          {stats && recentPrices.length > 0 && (
            <View className="chart-card">
              <Text className="section-title">价格走势</Text>
              <View className="chart-container">
                {recentPrices.map((item, index) => {
                  const position = getPricePosition(item.price, stats.minPrice, stats.maxPrice)
                  return (
                    <View key={index} className="chart-bar-wrapper">
                      <View className="chart-bar-bg">
                        <View 
                          className="chart-bar" 
                          style={{ height: `${Math.max(position, 10)}%` }}
                        />
                      </View>
                      <Text className="chart-date">{item.date.substring(5)}</Text>
                      <Text className="chart-price">{item.price}</Text>
                    </View>
                  )
                })}
              </View>
            </View>
          )}

          {/* 价格明细 */}
          {recentPrices.length > 0 && (
            <View className="detail-card">
              <Text className="section-title">价格明细</Text>
              <View className="price-list">
                {recentPrices.slice().reverse().map((item, index) => (
                  <View key={index} className="price-item">
                    <Text className="price-date">{item.date}</Text>
                    <Text className="price-num">{item.price}元/kg</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* 数据来源 */}
          <View className="source-section">
            <Text className="source-text">数据来源：中药材天地网、药通网</Text>
          </View>
        </ScrollView>
      )}
    </View>
  )
}
