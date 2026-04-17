import { useState, useEffect } from 'react'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { View, Text, Input, ScrollView } from '@tarojs/components'
import { Network } from '@/network'
import { TrendingUp, TrendingDown, Minus, Search, ChevronRight, MapPin, Package, Flame, ArrowUpRight, ArrowDownRight } from 'lucide-react-taro'
import './index.scss'

interface PriceItem {
  name: string
  market: string
  price: string
  change?: string
  unit?: string
  spec?: string
  date?: string
}

interface MarketPrice {
  herbName: string
  market: string
  price: string
  change: string
  unit: string
  spec?: string
  updateTime: string
}

interface OriginPrice {
  herbName: string
  origin: string
  price: string
  change: string
  unit: string
  spec?: string
  updateTime: string
}

interface RankItem {
  herbName: string
  price: string
  change: string
  market: string
}

export default function MarketPage() {
  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 中药材市场价格行情',
    path: '/pages/market/index'
  }))

  // 配置分享到朋友圈
  useShareTimeline(() => ({
    title: '药通宝 - 中药材市场价格行情',
    query: '',
    imageUrl: ''
  }))

  const [keyword, setKeyword] = useState('')
  const [activeTab, setActiveTab] = useState<'market' | 'origin'>('market')
  const [marketPrices, setMarketPrices] = useState<MarketPrice[]>([])
  const [originPrices, setOriginPrices] = useState<OriginPrice[]>([])
  const [searchPrices, setSearchPrices] = useState<PriceItem[]>([])
  const [hasSearched, setHasSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [topGainers, setTopGainers] = useState<RankItem[]>([])
  const [topLosers, setTopLosers] = useState<RankItem[]>([])

  // 热门药材
  const hotHerbs = [
    '当归', '黄芪', '党参', '甘草', '川芎', '白芍', '茯苓', '白术',
    '黄连', '半夏', '银杏', '黄精', '紫油厚朴', '天麻', '苍术', '淫羊藿'
  ]

  // 加载市场价格数据
  const loadMarketPrices = async () => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/market/market-prices',
        method: 'GET'
      })
      if (res.data?.code === 200 && res.data?.data) {
        setMarketPrices(res.data.data)
      }
    } catch (error) {
      console.error('加载市场价格失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 加载产地价格数据
  const loadOriginPrices = async () => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/market/origin-prices',
        method: 'GET'
      })
      if (res.data?.code === 200 && res.data?.data) {
        setOriginPrices(res.data.data)
      }
    } catch (error) {
      console.error('加载产地价格失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 加载涨幅榜和跌幅榜
  const loadRankData = async () => {
    try {
      const [gainersRes, losersRes] = await Promise.all([
        Network.request({ url: '/api/market/top-gainers', method: 'GET' }),
        Network.request({ url: '/api/market/top-losers', method: 'GET' })
      ])
      
      if (gainersRes.data?.code === 200 && gainersRes.data?.data) {
        setTopGainers(gainersRes.data.data)
      }
      if (losersRes.data?.code === 200 && losersRes.data?.data) {
        setTopLosers(losersRes.data.data)
      }
    } catch (error) {
      console.error('加载涨跌榜失败:', error)
    }
  }

  // 搜索药材价格
  const handleSearch = async () => {
    if (!keyword.trim()) {
      Taro.showToast({ title: '请输入药材名称', icon: 'none' })
      return
    }
    setLoading(true)
    setHasSearched(true)
    try {
      const res = await Network.request({
        url: '/api/market/search',
        method: 'POST',
        data: { keyword: keyword.trim() }
      })
      if (res.data?.code === 200 && res.data?.data) {
        setSearchPrices(res.data.data.prices || [])
      } else {
        Taro.showToast({ title: res.data?.msg || '查询失败', icon: 'none' })
      }
    } catch (error) {
      console.error('查询行情失败:', error)
      Taro.showToast({ title: '查询失败，请重试', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const handleQuickSearch = (name: string) => {
    setKeyword(name)
    handleSearch()
  }

  const handleTabChange = (tab: 'market' | 'origin') => {
    setActiveTab(tab)
    setHasSearched(false)
    setKeyword('')
    setSearchPrices([])
    if (tab === 'market' && marketPrices.length === 0) {
      loadMarketPrices()
    } else if (tab === 'origin' && originPrices.length === 0) {
      loadOriginPrices()
    }
  }

  const goToHistory = (herbName: string, spec?: string, market?: string) => {
    Taro.navigateTo({
      url: `/pages/market/history?herbName=${encodeURIComponent(herbName)}&spec=${encodeURIComponent(spec || '')}&market=${encodeURIComponent(market || '')}`
    })
  }

  const parseChange = (change: string) => {
    if (!change || change === '0') return { value: '持平', isUp: false, isDown: false, isStable: true }
    const isUp = change.includes('+') || change.includes('涨')
    const isDown = change.includes('-') || change.includes('跌')
    return { value: change.replace(/^[+-]/, ''), isUp, isDown, isStable: !isUp && !isDown }
  }

  const renderPriceCard = (item: { herbName?: string; name?: string; market?: string; origin?: string; price: string; change?: string; unit?: string; spec?: string }, isOrigin: boolean = false) => {
    const name = item.herbName || item.name || ''
    const location = item.market || item.origin || ''
    const changeInfo = parseChange(item.change || '')
    
    return (
      <View 
        key={name + location} 
        className="price-card"
        onClick={() => goToHistory(name, item.spec, location)}
      >
        <View className="card-top">
          <View className="card-left">
            <Text className="herb-name">{name}</Text>
            {item.spec && <Text className={`spec-tag ${isOrigin ? 'origin' : ''}`}>{item.spec}</Text>}
          </View>
          <View className="card-right">
            <Text className={`price-num ${isOrigin ? 'origin' : ''}`}>{item.price}</Text>
            {item.unit && <Text className="price-unit">/{item.unit}</Text>}
          </View>
        </View>
        
        <View className="card-bottom">
          <View className="location-wrap">
            {isOrigin ? <MapPin size={14} color="#f59e0b" /> : <Package size={14} color="#10b981" />}
            <Text className="location-text">{location}</Text>
          </View>
          <View className="action-wrap">
            <View className={`change-tag ${changeInfo.isUp ? 'up' : changeInfo.isDown ? 'down' : 'stable'}`}>
              {changeInfo.isUp && <TrendingUp size={14} color="#ef4444" />}
              {changeInfo.isDown && <TrendingDown size={14} color="#22c55e" />}
              {changeInfo.isStable && <Minus size={14} color="#6b7280" />}
              <Text className="change-text">{changeInfo.value}</Text>
            </View>
            <ChevronRight size={18} color="#d1d5db" />
          </View>
        </View>
      </View>
    )
  }

  const renderRankItem = (item: RankItem, type: 'up' | 'down') => {
    const changeValue = item.change.replace('%', '').replace('+', '').replace('-', '')
    const isUp = type === 'up'
    
    return (
      <View 
        key={item.herbName} 
        className="rank-item"
        onClick={() => goToHistory(item.herbName)}
      >
        <View className="rank-info">
          <Text className="rank-name">{item.herbName}</Text>
          <Text className="rank-market">{item.market}</Text>
        </View>
        <View className="rank-right">
          <Text className="rank-price">{item.price}</Text>
          <View className={`rank-change ${isUp ? 'up' : 'down'}`}>
            {isUp ? <ArrowUpRight size={14} color="#fff" /> : <ArrowDownRight size={14} color="#fff" />}
            <Text className="rank-change-text">{isUp ? '+' : '-'}{changeValue}%</Text>
          </View>
        </View>
      </View>
    )
  }

  useEffect(() => {
    loadMarketPrices()
    loadRankData()
  }, [])

  return (
    <View className="market-page">
      {/* 头部卡片区域 - 带圆角和留白 */}
      <View className="header-card">
        <View className="header-inner">
          {/* 标题区 */}
          <View className="title-area">
            <Text className="main-title">药材行情</Text>
            <Text className="sub-title">实时掌握市场动态</Text>
          </View>
          
          {/* 搜索框 */}
          <View className="search-area">
            <View className="search-input-wrap">
              <Search size={20} color="#9ca3af" />
              <Input
                className="search-input"
                placeholder="搜索药材名称..."
                placeholderClass="placeholder-text"
                value={keyword}
                onInput={(e) => setKeyword(e.detail.value)}
                onConfirm={handleSearch}
              />
              {keyword && (
                <View className="clear-btn" onClick={() => { setKeyword(''); setHasSearched(false); setSearchPrices([]) }}>
                  <Text className="clear-icon">×</Text>
                </View>
              )}
            </View>
            <View className="search-btn" onClick={handleSearch}>
              <Text className="btn-icon">🔍</Text>
              <Text className="btn-text">搜索</Text>
            </View>
          </View>

          {/* 热门搜索 */}
          <View className="hot-area">
            <View className="hot-label">
              <Flame size={14} color="#fbbf24" />
              <Text className="label-text">热门搜索</Text>
            </View>
            <ScrollView className="hot-scroll" scrollX showScrollbar={false}>
              <View className="hot-tags">
                {hotHerbs.map((herb) => (
                  <View
                    key={herb}
                    className="hot-tag"
                    onClick={() => handleQuickSearch(herb)}
                  >
                    <Text className="tag-text">{herb}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      </View>

      {/* Tab切换 - 独立的胶囊按钮 */}
      <View className="tab-wrap">
        <View className="tab-capsule">
          <View
            className={`tab-btn ${activeTab === 'market' ? 'active market' : ''}`}
            onClick={() => handleTabChange('market')}
          >
            <Package size={16} color={activeTab === 'market' ? '#fff' : '#059669'} />
            <Text className={`tab-text ${activeTab === 'market' ? 'active' : ''}`}>市场价格</Text>
          </View>
          <View
            className={`tab-btn ${activeTab === 'origin' ? 'active origin' : ''}`}
            onClick={() => handleTabChange('origin')}
          >
            <MapPin size={16} color={activeTab === 'origin' ? '#fff' : '#d97706'} />
            <Text className={`tab-text ${activeTab === 'origin' ? 'active' : ''}`}>产地价格</Text>
          </View>
        </View>
      </View>

      {/* 内容区域 */}
      <ScrollView className="content-area" scrollY showScrollbar={false}>
        {/* 搜索结果 */}
        {hasSearched && (
          <View className="section-box">
            <View className="section-header">
              <Text className="section-title">搜索结果</Text>
              <Text className="result-count">{searchPrices.length} 条</Text>
            </View>
            {loading ? (
              <View className="state-box">
                <Text className="state-text">查询中...</Text>
              </View>
            ) : searchPrices.length > 0 ? (
              <View className="price-list">
                {searchPrices.map((item) => renderPriceCard(item))}
              </View>
            ) : (
              <View className="state-box">
                <Text className="state-text">暂无搜索结果</Text>
              </View>
            )}
          </View>
        )}

        {/* 市场价格 */}
        {!hasSearched && activeTab === 'market' && (
          <View className="section-box">
            <View className="section-header">
              <Text className="section-title">市场价格</Text>
              <View className="status-tag market">
                <Text className="status-text">实时更新</Text>
              </View>
            </View>
            {loading ? (
              <View className="state-box">
                <Text className="state-text">加载中...</Text>
              </View>
            ) : (
              <View className="price-list">
                {marketPrices.map((item) => renderPriceCard(item, false))}
              </View>
            )}
          </View>
        )}

        {/* 产地价格 */}
        {!hasSearched && activeTab === 'origin' && (
          <View className="section-box">
            <View className="section-header">
              <Text className="section-title">产地价格</Text>
              <View className="status-tag origin">
                <Text className="status-text">产地直供</Text>
              </View>
            </View>
            {loading ? (
              <View className="state-box">
                <Text className="state-text">加载中...</Text>
              </View>
            ) : (
              <View className="price-list">
                {originPrices.map((item) => renderPriceCard(item, true))}
              </View>
            )}
          </View>
        )}

        {/* 涨跌榜 */}
        {!hasSearched && (
          <View className="rank-section">
            {/* 涨幅榜 */}
            <View className="rank-box">
              <View className="rank-header">
                <View className="rank-title-wrap">
                  <TrendingUp size={18} color="#ef4444" />
                  <Text className="rank-title">涨幅榜</Text>
                </View>
                <Text className="rank-desc">今日涨幅最大</Text>
              </View>
              <View className="rank-list">
                {topGainers.slice(0, 5).map((item) => renderRankItem(item, 'up'))}
              </View>
            </View>

            {/* 跌幅榜 */}
            <View className="rank-box">
              <View className="rank-header">
                <View className="rank-title-wrap">
                  <TrendingDown size={18} color="#22c55e" />
                  <Text className="rank-title">跌幅榜</Text>
                </View>
                <Text className="rank-desc">今日跌幅最大</Text>
              </View>
              <View className="rank-list">
                {topLosers.slice(0, 5).map((item) => renderRankItem(item, 'down'))}
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  )
}
