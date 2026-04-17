import { View, Text, ScrollView, Checkbox, Input } from '@tarojs/components'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import './index.scss'

type TabType = 'industry' | 'trading' | 'knowledge'

// 产业信息分类
const industryCategories: Record<string, string> = {
  all: '全部分类',
  seed: '种子种苗',
  fertilizer: '肥料农药',
  machinery: '病虫草害',
  testing: '检验检测',
  service: '技术服务',
  tech: '土地厂房',
  equipment: '机械设备'
}

// 采销信息类型
const tradingTypes: Record<string, string> = {
  all: '全部类型',
  buy: '求购',
  supply: '供应'
}

// 知识库分类
const knowledgeCategories: Record<string, string> = {
  all: '全部分类',
  '政策法规': '政策法规',
  '技术资料': '技术资料',
  '专家课程': '专家课程',
  '大V观点': '大V观点',
  '展会活动': '展会活动'
}

interface IndustryPost {
  id: number
  category: string
  categoryName: string
  title: string
  content: string
  companyName: string
  contactName: string
  contactPhone: string
  status: string
  createdAt: string
  userPhone?: string
  userName?: string
}

interface TradingPost {
  id: number
  type: string
  herb_name: string
  quantity: number
  unit: string
  price?: number
  contact_person: string
  contact_phone: string
  status: string
  created_at: string
  userPhone?: string
  userName?: string
}

interface KnowledgeShare {
  id: string  // 改为字符串类型，格式: "tech_123", "course_456" 等
  originalId: number
  type: string
  category: string
  categoryLabel: string  // 分类标签：技术资料、专家课程、专家文章、用户分享
  title: string
  description: string
  status: string
  createdAt: string
  userName?: string
  sourceTable: string  // 来源表名
}

export default function ContentManagePage() {
  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 内容管理',
    path: '/pages/admin/content-manage/index'
  }))

  useShareTimeline(() => ({
    title: '药通宝 - 内容管理',
    query: '',
    imageUrl: ''
  }))

  const [activeTab, setActiveTab] = useState<TabType>('industry')
  const [loading, setLoading] = useState(false)

  // 搜索和筛选
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // 数据
  const [industryPosts, setIndustryPosts] = useState<IndustryPost[]>([])
  const [tradingPosts, setTradingPosts] = useState<TradingPost[]>([])
  const [knowledgeShares, setKnowledgeShares] = useState<KnowledgeShare[]>([])

  // 批量选择
  const [selectedIds, setSelectedIds] = useState<Set<number | string>>(new Set())
  const [isSelectAll, setIsSelectAll] = useState(false)

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  // 切换tab时清空选择和搜索
  useEffect(() => {
    setSelectedIds(new Set())
    setIsSelectAll(false)
    setSearchKeyword('')
    setSelectedCategory('all')
  }, [activeTab])

  // 获取当前分类选项
  const getCategoryOptions = () => {
    if (activeTab === 'industry') return industryCategories
    if (activeTab === 'trading') return tradingTypes
    return knowledgeCategories
  }

  // 过滤后的数据
  const getFilteredList = (): IndustryPost[] | TradingPost[] | KnowledgeShare[] => {
    const currentList = getCurrentList()
    
    // 关键字搜索
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase().trim()
      const filtered = currentList.filter((item: any) => {
        const title = (item.title || item.herb_name || '').toLowerCase()
        const content = (item.content || item.description || '').toLowerCase()
        return title.includes(keyword) || content.includes(keyword)
      })
      
      // 类型筛选
      if (selectedCategory !== 'all') {
        if (activeTab === 'industry') {
          return (filtered as IndustryPost[]).filter((item) => item.category === selectedCategory)
        } else if (activeTab === 'trading') {
          return (filtered as TradingPost[]).filter((item) => item.type === selectedCategory)
        } else {
          return (filtered as KnowledgeShare[]).filter((item) => item.categoryLabel === selectedCategory)
        }
      }
      return filtered as IndustryPost[] | TradingPost[] | KnowledgeShare[]
    }
    
    // 类型筛选
    if (selectedCategory !== 'all') {
      if (activeTab === 'industry') {
        return (currentList as IndustryPost[]).filter((item) => item.category === selectedCategory)
      } else if (activeTab === 'trading') {
        return (currentList as TradingPost[]).filter((item) => item.type === selectedCategory)
      } else {
        return (currentList as KnowledgeShare[]).filter((item) => item.categoryLabel === selectedCategory)
      }
    }
    
    return currentList
  }

  const loadData = async () => {
    setLoading(true)
    const token = Taro.getStorageSync('token')

    try {
      if (activeTab === 'industry') {
        const res = await Network.request({
          url: '/api/industry/admin/posts',
          method: 'GET',
          header: { 'authorization': token }
        })
        if (res.data?.code === 200) {
          setIndustryPosts(res.data.data || [])
        }
      } else if (activeTab === 'trading') {
        const res = await Network.request({
          url: '/api/trading/admin/posts',
          method: 'GET',
          header: { 'authorization': token }
        })
        if (res.data?.code === 200) {
          setTradingPosts(res.data.data || [])
        }
      } else if (activeTab === 'knowledge') {
        const res = await Network.request({
          url: '/api/knowledge/shares',
          method: 'GET',
          header: { 'authorization': token }
        })
        if (res.data?.code === 200) {
          setKnowledgeShares(res.data.data || [])
        }
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  // 获取当前列表
  const getCurrentList = () => {
    if (activeTab === 'industry') return industryPosts
    if (activeTab === 'trading') return tradingPosts
    return knowledgeShares
  }

  // 单选
  const handleSelectItem = (id: number | string) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
    
    // 更新全选状态
    const currentList = getCurrentList()
    setIsSelectAll(newSelected.size === currentList.length)
  }

  // 全选
  const handleSelectAll = () => {
    const filteredList = getFilteredList()
    if (isSelectAll) {
      setSelectedIds(new Set())
      setIsSelectAll(false)
    } else {
      setSelectedIds(new Set(filteredList.map(item => item.id)))
      setIsSelectAll(true)
    }
  }

  // 删除产业信息
  const handleDeleteIndustry = async (id: number) => {
    const confirm = await Taro.showModal({
      title: '确认删除',
      content: '确定要删除这条产业信息吗？'
    })
    if (!confirm.confirm) return

    const token = Taro.getStorageSync('token')
    try {
      const res = await Network.request({
        url: `/api/industry/posts/${id}`,
        method: 'DELETE',
        header: { 'authorization': token }
      })
      if (res.data?.code === 200) {
        Taro.showToast({ title: '删除成功', icon: 'success' })
        loadData()
      } else {
        Taro.showToast({ title: res.data?.msg || '删除失败', icon: 'none' })
      }
    } catch (error) {
      Taro.showToast({ title: '删除失败', icon: 'none' })
    }
  }

  // 删除采销信息
  const handleDeleteTrading = async (id: number) => {
    const confirm = await Taro.showModal({
      title: '确认删除',
      content: '确定要删除这条采销信息吗？'
    })
    if (!confirm.confirm) return

    const token = Taro.getStorageSync('token')
    try {
      const res = await Network.request({
        url: `/api/trading/admin/posts/${id}`,
        method: 'DELETE',
        header: { 'authorization': token }
      })
      if (res.data?.code === 200) {
        Taro.showToast({ title: '删除成功', icon: 'success' })
        loadData()
      } else {
        Taro.showToast({ title: res.data?.msg || '删除失败', icon: 'none' })
      }
    } catch (error) {
      Taro.showToast({ title: '删除失败', icon: 'none' })
    }
  }

  // 删除知识库内容
  const handleDeleteKnowledge = async (id: string) => {
    const confirm = await Taro.showModal({
      title: '确认删除',
      content: '确定要删除这条内容吗？'
    })
    if (!confirm.confirm) return

    const token = Taro.getStorageSync('token')
    try {
      const res = await Network.request({
        url: `/api/knowledge/items/${id}`,
        method: 'DELETE',
        header: { 'authorization': token }
      })
      if (res.data?.code === 200) {
        Taro.showToast({ title: '删除成功', icon: 'success' })
        loadData()
      } else {
        Taro.showToast({ title: res.data?.msg || '删除失败', icon: 'none' })
      }
    } catch (error) {
      Taro.showToast({ title: '删除失败', icon: 'none' })
    }
  }

  // 单个删除
  const handleDelete = (id: number | string) => {
    if (activeTab === 'industry') {
      handleDeleteIndustry(id as number)
    } else if (activeTab === 'trading') {
      handleDeleteTrading(id as number)
    } else {
      handleDeleteKnowledge(id as string)
    }
  }

  // 批量删除
  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) {
      Taro.showToast({ title: '请先选择要删除的内容', icon: 'none' })
      return
    }

    const confirm = await Taro.showModal({
      title: '批量删除',
      content: `确定要删除选中的 ${selectedIds.size} 条内容吗？`
    })
    if (!confirm.confirm) return

    const token = Taro.getStorageSync('token')
    Taro.showLoading({ title: '删除中...' })

    let successCount = 0
    let failCount = 0

    for (const id of selectedIds) {
      try {
        let res
        if (activeTab === 'industry') {
          res = await Network.request({
            url: `/api/industry/posts/${id}`,
            method: 'DELETE',
            header: { 'authorization': token }
          })
        } else if (activeTab === 'trading') {
          res = await Network.request({
            url: `/api/trading/admin/posts/${id}`,
            method: 'DELETE',
            header: { 'authorization': token }
          })
        } else {
          res = await Network.request({
            url: `/api/knowledge/items/${id}`,
            method: 'DELETE',
            header: { 'authorization': token }
          })
        }

        if (res.data?.code === 200) {
          successCount++
        } else {
          failCount++
        }
      } catch (error) {
        failCount++
      }
    }

    Taro.hideLoading()
    
    if (failCount === 0) {
      Taro.showToast({ title: `成功删除 ${successCount} 条`, icon: 'success' })
    } else {
      Taro.showToast({ title: `成功${successCount}条，失败${failCount}条`, icon: 'none' })
    }

    setSelectedIds(new Set())
    setIsSelectAll(false)
    loadData()
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
  }

  return (
    <View className="manage-page">
      <BackButton />

      {/* 顶部标题 */}
      <View className="header">
        <Text className="header-title">内容管理</Text>
        <Text className="header-subtitle">管理所有发布的信息</Text>
      </View>

      {/* Tab 切换 */}
      <View className="tabs">
        <View
          className={`tab-item ${activeTab === 'industry' ? 'active' : ''}`}
          onClick={() => setActiveTab('industry')}
        >
          <Text className="tab-text">产业信息</Text>
        </View>
        <View
          className={`tab-item ${activeTab === 'trading' ? 'active' : ''}`}
          onClick={() => setActiveTab('trading')}
        >
          <Text className="tab-text">采销信息</Text>
        </View>
        <View
          className={`tab-item ${activeTab === 'knowledge' ? 'active' : ''}`}
          onClick={() => setActiveTab('knowledge')}
        >
          <Text className="tab-text">知识库</Text>
        </View>
      </View>

      {/* 搜索和筛选区域 */}
      <View className="search-filter-container">
        {/* 搜索框 */}
        <View className="search-box">
          <View className="search-input-box">
            <Text className="search-icon">🔍</Text>
            <Input
              className="search-input"
              placeholder={`搜索${activeTab === 'industry' ? '产业信息' : activeTab === 'trading' ? '采销信息' : '知识库'}...`}
              value={searchKeyword}
              onInput={(e) => setSearchKeyword(e.detail.value)}
              onConfirm={() => {/* 实时搜索，回车时无需额外操作 */}}
            />
            {searchKeyword && (
              <View className="clear-btn" onClick={() => setSearchKeyword('')}>
                <Text className="clear-icon">✕</Text>
              </View>
            )}
          </View>
        </View>
        
        {/* 筛选标签 */}
        <View className="filter-section">
          <ScrollView className="filter-scroll" scrollX showScrollbar={false}>
            <View className="filter-tags">
              {Object.entries(getCategoryOptions()).map(([key, label]) => (
                <View
                  key={key}
                  className={`filter-tag ${selectedCategory === key ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(key)}
                >
                  <Text className="filter-tag-text">{label}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
        
        {/* 搜索状态提示 */}
        {(searchKeyword || selectedCategory !== 'all') && (
          <View className="search-status">
            <View className="status-left">
              <Text className="status-text">
                {searchKeyword && `关键词: "${searchKeyword}"`}
              </Text>
              {searchKeyword && selectedCategory !== 'all' && (
                <Text className="status-divider">|</Text>
              )}
              <Text className="status-text">
                {selectedCategory !== 'all' && `类型: ${getCategoryOptions()[selectedCategory]}`}
              </Text>
            </View>
            <View className="reset-btn" onClick={() => { setSearchKeyword(''); setSelectedCategory('all') }}>
              <Text className="reset-text">重置</Text>
            </View>
          </View>
        )}
      </View>

      {/* 列表 */}
      <ScrollView className="content-list" scrollY>
        {loading ? (
          <View className="loading-state">
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : activeTab === 'industry' ? (
          (() => {
            const filteredList = getFilteredList()
            return filteredList.length === 0 ? (
              <View className="empty-state">
                <Text className="empty-text">{searchKeyword || selectedCategory !== 'all' ? '未找到匹配的产业信息' : '暂无产业信息'}</Text>
              </View>
            ) : (
              <>
                {/* 全选和批量操作 */}
                <View className="batch-actions">
                  <View className="select-all" onClick={handleSelectAll}>
                    <Checkbox checked={isSelectAll} value="all" color="#16a34a" className="checkbox" />
                    <Text className="select-all-text">全选</Text>
                  </View>
                  <Text className="result-count">共 {filteredList.length} 条</Text>
                  {selectedIds.size > 0 && (
                    <View className="batch-delete-btn" onClick={handleBatchDelete}>
                      <Text className="batch-delete-text">删除选中({selectedIds.size})</Text>
                    </View>
                  )}
                </View>
                {filteredList.map(item => (
                  <View key={item.id} className="item-card">
                    <View className="item-checkbox" onClick={() => handleSelectItem(item.id)}>
                      <Checkbox checked={selectedIds.has(item.id)} value={String(item.id)} color="#16a34a" className="checkbox" />
                    </View>
                    <View className="item-content-wrapper">
                      <View className="item-header">
                        <View className="item-info">
                          <Text className="item-title">{item.title}</Text>
                          <Text className="item-category">{item.categoryName}</Text>
                        </View>
                      </View>
                      <View className="item-body">
                        <Text className="item-content">{item.content?.substring(0, 100)}...</Text>
                        <View className="item-meta">
                          <Text className="meta-text">发布者: {item.userName || item.userPhone || '未知'}</Text>
                          <Text className="meta-text">时间: {formatDate(item.createdAt)}</Text>
                        </View>
                      </View>
                      <View className="item-actions">
                        <View className="action-btn delete" onClick={() => handleDelete(item.id)}>
                          <Text className="action-text">删除</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </>
            )
          })()
        ) : activeTab === 'trading' ? (
          (() => {
            const filteredList = getFilteredList()
            return filteredList.length === 0 ? (
              <View className="empty-state">
                <Text className="empty-text">{searchKeyword || selectedCategory !== 'all' ? '未找到匹配的采销信息' : '暂无采销信息'}</Text>
              </View>
            ) : (
              <>
                {/* 全选和批量操作 */}
                <View className="batch-actions">
                  <View className="select-all" onClick={handleSelectAll}>
                    <Checkbox checked={isSelectAll} value="all" color="#16a34a" className="checkbox" />
                    <Text className="select-all-text">全选</Text>
                  </View>
                  <Text className="result-count">共 {filteredList.length} 条</Text>
                  {selectedIds.size > 0 && (
                    <View className="batch-delete-btn" onClick={handleBatchDelete}>
                      <Text className="batch-delete-text">删除选中({selectedIds.size})</Text>
                    </View>
                  )}
                </View>
                {filteredList.map(item => (
                  <View key={item.id} className="item-card">
                    <View className="item-checkbox" onClick={() => handleSelectItem(item.id)}>
                      <Checkbox checked={selectedIds.has(item.id)} value={String(item.id)} color="#16a34a" className="checkbox" />
                    </View>
                    <View className="item-content-wrapper">
                      <View className="item-header">
                        <View className="item-info">
                          <Text className="item-title">{item.herb_name}</Text>
                          <Text className="item-category">{item.type === 'buy' ? '求购' : '供应'}</Text>
                        </View>
                      </View>
                      <View className="item-body">
                        <View className="item-meta">
                          <Text className="meta-text">数量: {item.quantity}{item.unit}</Text>
                          {item.price && <Text className="meta-text">价格: {item.price}元/{item.unit}</Text>}
                        </View>
                        <View className="item-meta">
                          <Text className="meta-text">联系人: {item.contact_person}</Text>
                          <Text className="meta-text">发布者: {item.userName || item.userPhone || '未知'}</Text>
                        </View>
                      </View>
                      <View className="item-actions">
                        <View className="action-btn delete" onClick={() => handleDelete(item.id)}>
                          <Text className="action-text">删除</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </>
            )
          })()
        ) : (
          (() => {
            const filteredList = getFilteredList()
            return filteredList.length === 0 ? (
              <View className="empty-state">
                <Text className="empty-text">{searchKeyword || selectedCategory !== 'all' ? '未找到匹配的知识库内容' : '暂无知识库分享'}</Text>
              </View>
            ) : (
              <>
                {/* 全选和批量操作 */}
                <View className="batch-actions">
                  <View className="select-all" onClick={handleSelectAll}>
                    <Checkbox checked={isSelectAll} value="all" color="#16a34a" className="checkbox" />
                    <Text className="select-all-text">全选</Text>
                  </View>
                  <Text className="result-count">共 {filteredList.length} 条</Text>
                  {selectedIds.size > 0 && (
                    <View className="batch-delete-btn" onClick={handleBatchDelete}>
                      <Text className="batch-delete-text">删除选中({selectedIds.size})</Text>
                    </View>
                  )}
                </View>
                {filteredList.map(item => (
                  <View key={item.id} className="item-card">
                    <View className="item-checkbox" onClick={() => handleSelectItem(item.id)}>
                      <Checkbox checked={selectedIds.has(item.id)} value={String(item.id)} color="#16a34a" className="checkbox" />
                    </View>
                    <View className="item-content-wrapper">
                      <View className="item-header">
                        <View className="item-info">
                          <Text className="item-title">{item.title}</Text>
                          <Text className="item-category">{item.categoryLabel}</Text>
                        </View>
                      </View>
                      <View className="item-body">
                        <Text className="item-content">{item.description?.substring(0, 100)}...</Text>
                        <View className="item-meta">
                          <Text className="meta-text">来源: {item.userName || '未知'}</Text>
                          <Text className="meta-text">时间: {item.createdAt}</Text>
                        </View>
                      </View>
                      <View className="item-actions">
                        <View className="action-btn delete" onClick={() => handleDelete(item.id)}>
                          <Text className="action-text">删除</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </>
            )
          })()
        )}
      </ScrollView>
    </View>
  )
}
