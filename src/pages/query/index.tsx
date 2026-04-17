import { useState, useEffect, useCallback } from 'react'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { View, Text, Picker, Input, ScrollView } from '@tarojs/components'
import { Network } from '@/network'
import FavoriteButton from '@/components/FavoriteButton'
import './index.scss'

interface QueryTab {
  id: string
  name: string
  icon: string
}

export default function QueryPage() {
  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 道地药材/趁鲜切制/GAP基地/饮片集采/药典查询',
    path: '/pages/query/index'
  }))

  // 配置分享到朋友圈
  useShareTimeline(() => ({
    title: '药通宝 - 道地药材/趁鲜切制/GAP基地/饮片集采/药典查询',
    query: '',
    imageUrl: ''
  }))

  const [activeTab, setActiveTab] = useState<'pharmacopoeia' | 'herb' | 'xianxian' | 'gap' | 'collection' | 'yaoxie'>('pharmacopoeia')

  const tabs: QueryTab[] = [
    { id: 'pharmacopoeia', name: '25版药典', icon: '📖' },
    { id: 'herb', name: '道地药材', icon: '🌿' },
    { id: 'xianxian', name: '趁鲜切制', icon: '🔪' },
    { id: 'gap', name: 'GAP基地', icon: '🏭' },
    { id: 'collection', name: '饮片集采', icon: '📋' },
    { id: 'yaoxie', name: '食药同源', icon: '🍃' }
  ]

  // 道地药材状态
  const [herbSearchMode, setHerbSearchMode] = useState<'herb' | 'province'>('herb')
  const [herbSourceType, setHerbSourceType] = useState<'national' | 'provincial'>('provincial')
  const [herbName, setHerbName] = useState('')
  const [herbProvinces, setHerbProvinces] = useState<string[]>([])
  const [selectedProvince, setSelectedProvince] = useState('')
  const [herbAreaKeyword, setHerbAreaKeyword] = useState('')
  const [herbResults, setHerbResults] = useState<any[]>([])
  const [herbLoading, setHerbLoading] = useState(false)

  // 趁鲜切制状态
  const [xianxianSearchMode, setXianxianSearchMode] = useState<'region' | 'company' | 'herb'>('region')
  const [xianxianRegions, setXianxianRegions] = useState<string[]>([])
  const [selectedRegion, setSelectedRegion] = useState('')
  const [xianxianCompany, setXianxianCompany] = useState('')
  const [xianxianHerb, setXianxianHerb] = useState('')
  const [xianxianResults, setXianxianResults] = useState<any[]>([])
  const [xianxianLoading, setXianxianLoading] = useState(false)

  // GAP基地状态
  const [gapSearchMode, setGapSearchMode] = useState<'herb' | 'province'>('herb')
  const [gapHerb, setGapHerb] = useState('')
  const [gapProvince, setGapProvince] = useState('')
  const [gapResults, setGapResults] = useState<any[]>([])
  const [gapLoading, setGapLoading] = useState(false)

  // 饮片集采状态
  const [collectionSearchKeyword, setCollectionSearchKeyword] = useState<string>('')
  const [collectionSelectedYear, setCollectionSelectedYear] = useState<string>('2025')
  const [collectionItems, setCollectionItems] = useState<any[]>([])
  const [collectionLoading, setCollectionLoading] = useState(false)
  const [collection2025Count, setCollection2025Count] = useState<number>(0)
  const [collection2024Count, setCollection2024Count] = useState<number>(0)

  // 食药同源状态
  const [yaoxieSearchKeyword, setYaoxieSearchKeyword] = useState<string>('')
  const [yaoxieItems, setYaoxieItems] = useState<any[]>([])
  const [yaoxieLoading, setYaoxieLoading] = useState(false)

  // 25版药典状态
  const [pharmacopoeiaSearchKeyword, setPharmacopoeiaSearchKeyword] = useState<string>('')
  const [pharmacopoeiaItems, setPharmacopoeiaItems] = useState<any>({})
  const [pharmacopoeiaLoading, setPharmacopoeiaLoading] = useState(false)

  // ==================== 道地药材功能 ====================
  useEffect(() => {
    if (herbSearchMode === 'province') {
      loadHerbProvinces()
    }
  }, [herbSearchMode])

  const loadHerbProvinces = async () => {
    try {
      const res = await Network.request({
        url: '/api/herbs/provinces'
      })
      if (res.data?.data) {
        setHerbProvinces(res.data.data)
        if (res.data.data.length > 0) {
          const hubeiIndex = res.data.data.indexOf('湖北')
          setSelectedProvince(hubeiIndex !== -1 ? '湖北' : res.data.data[0])
        }
      }
    } catch (error) {
      console.error('获取省份列表失败:', error)
    }
  }

  const searchByHerbName = async () => {
    if (!herbName.trim()) {
      Taro.showToast({ title: '请输入药材名称', icon: 'none' })
      return
    }
    setHerbLoading(true)
    try {
      const res = await Network.request({
        url: '/api/herbs/by-name',
        method: 'GET',
        data: { name: herbName }
      })
      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          Taro.showToast({ title: '未找到相关药材', icon: 'none' })
          setHerbResults([])
        } else {
          setHerbResults(res.data.data)
        }
      } else {
        Taro.showToast({ title: res.data.msg || '查询失败', icon: 'none' })
      }
    } catch (error) {
      console.error('查询失败:', error)
      Taro.showToast({ title: '查询失败，请稍后重试', icon: 'none' })
    } finally {
      setHerbLoading(false)
    }
  }

  const searchByProvince = async () => {
    if (!selectedProvince || !selectedProvince.trim()) {
      Taro.showToast({ title: '请选择省份', icon: 'none' })
      return
    }
    setHerbLoading(true)
    try {
      const requestData: { province: string; city?: string } = { province: selectedProvince }
      const cityKeyword = herbAreaKeyword.trim()
      if (cityKeyword) requestData.city = cityKeyword

      const res = await Network.request({
        url: '/api/herbs/by-province',
        method: 'GET',
        data: requestData
      })
      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          Taro.showToast({
            title: cityKeyword ? `${selectedProvince}未找到"${cityKeyword}"相关的道地药材` : '该省份暂无道地药材数据',
            icon: 'none'
          })
          setHerbResults([])
        } else {
          setHerbResults(res.data.data)
        }
      }
    } catch (error) {
      console.error('查询失败:', error)
      Taro.showToast({ title: '查询失败，请稍后重试', icon: 'none' })
    } finally {
      setHerbLoading(false)
    }
  }

  // ==================== 趁鲜切制功能 ====================
  useEffect(() => {
    if (xianxianSearchMode === 'region') {
      loadXianxianRegions()
    }
  }, [xianxianSearchMode])

  const loadXianxianRegions = async () => {
    try {
      const res = await Network.request({ url: '/api/xianxian/regions' })
      if (res.data?.data) {
        setXianxianRegions(res.data.data)
        if (res.data.data.length > 0) {
          const hubeiIndex = res.data.data.indexOf('湖北')
          setSelectedRegion(hubeiIndex !== -1 ? '湖北' : res.data.data[0])
        }
      }
    } catch (error) {
      console.error('获取地区列表失败:', error)
    }
  }

  const searchXianxianByRegion = async () => {
    if (!selectedRegion) {
      Taro.showToast({ title: '请选择地区', icon: 'none' })
      return
    }
    setXianxianLoading(true)
    try {
      const res = await Network.request({
        url: '/api/xianxian/by-region',
        method: 'GET',
        data: { region: selectedRegion }
      })
      if (res.data.code === 200) {
        // 按地区查询返回的是对象 { herbCount, herbList, companyCount, companies }
        const data = res.data.data
        // 只要有品种数据就显示，不管有没有企业数据
        if (!data || !data.herbList || data.herbList.length === 0) {
          Taro.showToast({ title: '该地区暂无趁鲜切制数据', icon: 'none' })
          setXianxianResults([])
        } else {
          // 对企业进行处理：
          // 1. 同一家企业被多个单位公示时，排除湖北省中药材协会的记录
          // 2. 特定企业只由湖北省中药材协会公示的，修改公布单位和时间
          if (data.companies && data.companies.length > 0) {
            const companyMap = new Map<string, any[]>()
            // 先按企业名称分组
            data.companies.forEach((company: any) => {
              const companyName = company.companyName
              if (!companyMap.has(companyName)) {
                companyMap.set(companyName, [])
              }
              companyMap.get(companyName)!.push(company)
            })

            // 特定企业映射表：企业名称 -> {公布单位, 公布时间}
            const companyCorrectionMap: Record<string, { unit: string; time: string }> = {
              '湖北思安药业有限公司': { unit: '南漳县市场监督管理局', time: '2025年11月27日' },
              '湖北聚瑞生物科技有限公司': { unit: '钟祥市市场监督管理局', time: '2025年12月2日' },
              '湖北道地药材科技有限公司': { unit: '荆门市东宝区市场监督管理局', time: '2025年12月24日' }
            }

            // 处理每个企业的记录
            companyMap.forEach((records: any[], companyName: string) => {
              // 如果该企业有多条记录（被多个单位公示），过滤掉湖北省中药材协会的记录
              if (records.length > 1) {
                const filtered = records.filter(r => !r.publishUnit?.includes('湖北省中药材协会'))
                if (filtered.length > 0) {
                  companyMap.set(companyName, filtered)
                }
              }
              // 如果该企业只有湖北省中药材协会的记录，修改公布单位和时间
              else if (records.length === 1 && records[0].publishUnit?.includes('湖北省中药材协会')) {
                const correction = companyCorrectionMap[companyName]
                if (correction) {
                  records[0].publishUnit = correction.unit
                  records[0].publishTime = correction.time
                }
              }
            })

            // 对每个企业的记录按优先级排序：有品种的优先
            const sortedCompanies: any[] = []
            companyMap.forEach((records: any[]) => {
              // 判断是否有有效品种数据
              const hasValidHerbs = (company: any) => {
                return company.herbs &&
                  company.herbs.length > 0 &&
                  company.herbs.length !== data.herbCount &&
                  !company.rawHerbs?.includes('未公布') &&
                  !company.rawHerbs?.includes('未公开')
              }

              // 排序：有品种的记录排前面
              records.sort((a, b) => {
                const aHasHerbs = hasValidHerbs(a)
                const bHasHerbs = hasValidHerbs(b)
                if (aHasHerbs && !bHasHerbs) return -1
                if (!aHasHerbs && bHasHerbs) return 1
                return 0
              })

              // 只保留第一优先级的记录
              sortedCompanies.push(records[0])
            })

            data.companies = sortedCompanies
            data.companyCount = data.companies.length
          }
          setXianxianResults([data]) // 包装成数组，便于统一渲染
        }
      }
    } catch (error) {
      console.error('查询失败:', error)
      Taro.showToast({ title: '查询失败，请稍后重试', icon: 'none' })
    } finally {
      setXianxianLoading(false)
    }
  }

  const searchXianxianByCompany = async () => {
    if (!xianxianCompany.trim()) {
      Taro.showToast({ title: '请输入企业名称', icon: 'none' })
      return
    }
    setXianxianLoading(true)
    try {
      const res = await Network.request({
        url: '/api/xianxian/by-company',
        method: 'GET',
        data: { companyName: xianxianCompany.trim() }
      })
      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          Taro.showToast({ title: '未找到相关企业', icon: 'none' })
          setXianxianResults([])
        } else {
          setXianxianResults(res.data.data)
        }
      }
    } catch (error) {
      console.error('查询失败:', error)
      Taro.showToast({ title: '查询失败，请稍后重试', icon: 'none' })
    } finally {
      setXianxianLoading(false)
    }
  }

  const searchXianxianByHerb = async () => {
    if (!xianxianHerb.trim()) {
      Taro.showToast({ title: '请输入药材名称', icon: 'none' })
      return
    }
    setXianxianLoading(true)
    try {
      const res = await Network.request({
        url: '/api/xianxian/by-herb',
        method: 'GET',
        data: { herbName: xianxianHerb.trim() }
      })
      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          Taro.showToast({ title: '未找到相关药材', icon: 'none' })
          setXianxianResults([])
        } else {
          setXianxianResults(res.data.data)
        }
      }
    } catch (error) {
      console.error('查询失败:', error)
      Taro.showToast({ title: '查询失败，请稍后重试', icon: 'none' })
    } finally {
      setXianxianLoading(false)
    }
  }

  // ==================== GAP基地功能 ====================
  const searchGapByHerb = async () => {
    if (!gapHerb.trim()) {
      Taro.showToast({ title: '请输入药材名称', icon: 'none' })
      return
    }
    setGapLoading(true)
    try {
      const res = await Network.request({
        url: '/api/gap/by-herb',
        method: 'GET',
        data: { herbName: gapHerb.trim() }
      })
      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          Taro.showToast({ title: '未找到相关GAP基地', icon: 'none' })
          setGapResults([])
        } else {
          setGapResults(res.data.data)
        }
      }
    } catch (error) {
      console.error('查询失败:', error)
      Taro.showToast({ title: '查询失败，请稍后重试', icon: 'none' })
    } finally {
      setGapLoading(false)
    }
  }

  const searchGapByProvince = async () => {
    if (!gapProvince) {
      Taro.showToast({ title: '请输入省份名称', icon: 'none' })
      return
    }
    setGapLoading(true)
    try {
      const res = await Network.request({
        url: '/api/gap/by-province',
        method: 'GET',
        data: { province: gapProvince }
      })
      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          Taro.showToast({ title: '该地区暂无GAP基地数据', icon: 'none' })
          setGapResults([])
        } else {
          setGapResults(res.data.data)
        }
      }
    } catch (error) {
      console.error('查询失败:', error)
      Taro.showToast({ title: '查询失败，请稍后重试', icon: 'none' })
    } finally {
      setGapLoading(false)
    }
  }

  // ==================== 饮片集采功能 ====================
  const groupCollectionItemsByVarietyHelper = (data: any[]) => {
    const groupMap = new Map<string, any>()
    data.forEach(item => {
      const key = item.varietyName
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          varietySeq: item.varietySeq,
          year: item.year,
          varietyName: item.varietyName,
          medicalCode: item.medicalCode,
          standard: item.standard,
          description: item.description,
          specs: []
        })
      }
      groupMap.get(key)!.specs.push({
        specCode: item.specCode,
        spec: item.spec,
        specRequirement: item.specRequirement
      })
    })
    return Array.from(groupMap.values())
  }

  const loadCollectionItems = useCallback(async (keyword?: string) => {
    setCollectionLoading(true)
    try {
      let res
      if (keyword && keyword.trim()) {
        res = await Network.request({
          url: '/api/collection/by-name',
          data: { name: keyword }
        })
      } else {
        res = await Network.request({
          url: '/api/collection/by-year',
          data: { year: collectionSelectedYear }
        })
      }
      if (res.data?.data) {
        setCollectionItems(groupCollectionItemsByVarietyHelper(res.data.data))
      }
    } catch (error) {
      console.error('获取集采品种失败:', error)
      Taro.showToast({ title: '获取数据失败', icon: 'none' })
    } finally {
      setCollectionLoading(false)
    }
  }, [collectionSelectedYear])

  const loadCollectionCounts = useCallback(async () => {
    try {
      const [res2025, res2024] = await Promise.all([
        Network.request({ url: '/api/collection/by-year', data: { year: '2025' } }),
        Network.request({ url: '/api/collection/by-year', data: { year: '2024' } })
      ])
      if (res2025.data?.data) {
        setCollection2025Count(groupCollectionItemsByVarietyHelper(res2025.data.data).length)
      }
      if (res2024.data?.data) {
        setCollection2024Count(groupCollectionItemsByVarietyHelper(res2024.data.data).length)
      }
    } catch (error) {
      console.error('获取年度统计数据失败:', error)
    }
  }, [])

  const handleCollectionSearch = useCallback(() => {
    loadCollectionItems(collectionSearchKeyword)
  }, [collectionSearchKeyword, loadCollectionItems])

  useEffect(() => {
    if (activeTab === 'collection') {
      loadCollectionCounts()
      loadCollectionItems()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  useEffect(() => {
    if (activeTab === 'collection') {
      loadCollectionItems()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionSelectedYear])

  // ==================== 食药同源功能 ====================
  const loadYaoxieItems = useCallback(async (keyword: string = '') => {
    setYaoxieLoading(true)
    try {
      const res = await Network.request({
        url: '/api/yaoxie/list',
        data: keyword ? { keyword } : {}
      })
      if (res.data?.data) {
        const items = res.data.data

        // 如果是搜索且有结果，且只有1条结果，直接跳转到详情页
        if (keyword && keyword.trim() !== '' && Array.isArray(items) && items.length === 1) {
          const item = items[0]
          const params = {
            id: item.id,
            name: item.name,
            pinyin: item.pinyin,
            category: item.category,
            part: item.part,
            function: item.function,
            usage: item.usage,
            notice: item.notice,
            applicablePeople: item.applicable_people,
            imageUrl: item.image_url,
            batchName: item.batch_name,
            publishDate: item.publish_date,
            publisher: item.publisher
          }
          Taro.navigateTo({
            url: `/pages/yaoxie-detail/index?data=${encodeURIComponent(JSON.stringify(params))}`
          })
          // 清空搜索框
          setYaoxieSearchKeyword('')
          // 不设置yaoxieItems，保持显示原来的批次列表
          return
        }

        // 否则显示列表（批次列表或搜索结果列表）
        setYaoxieItems(items)
      }
    } catch (error) {
      console.error('获取食药同源品种失败:', error)
      Taro.showToast({ title: '获取数据失败', icon: 'none' })
    } finally {
      setYaoxieLoading(false)
    }
  }, [])

  const handleYaoxieSearch = useCallback(() => {
    loadYaoxieItems(yaoxieSearchKeyword)
  }, [yaoxieSearchKeyword, loadYaoxieItems])

  const handleYaoxieItemClick = (item: any, batchName?: string) => {
    const params = {
      id: item.id,
      name: item.name,
      pinyin: item.pinyin,
      category: item.category,
      part: item.part,
      function: item.function,
      usage: item.usage,
      notice: item.notice,
      applicablePeople: item.applicable_people,
      imageUrl: item.image_url,
      batchName: batchName || item.batch_name,
      publishDate: item.publish_date,
      publisher: item.publisher
    }
    Taro.navigateTo({
      url: `/pages/yaoxie-detail/index?data=${encodeURIComponent(JSON.stringify(params))}`
    })
  }

  useEffect(() => {
    if (activeTab === 'yaoxie') {
      loadYaoxieItems()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  // ==================== 25版药典功能 ====================
  const loadPharmacopoeiaItems = useCallback(async (keyword: string = '') => {
    setPharmacopoeiaLoading(true)
    try {
      const res = await Network.request({
        url: '/api/collection/pharmacopoeia-25',
        data: keyword ? { keyword } : {}
      })
      if (res.data?.data) {
        setPharmacopoeiaItems(res.data.data)
      }
    } catch (error) {
      console.error('获取药典品种失败:', error)
      Taro.showToast({ title: '获取数据失败', icon: 'none' })
    } finally {
      setPharmacopoeiaLoading(false)
    }
  }, [])

  const handlePharmacopoeiaSearch = useCallback(() => {
    loadPharmacopoeiaItems(pharmacopoeiaSearchKeyword)
  }, [pharmacopoeiaSearchKeyword, loadPharmacopoeiaItems])

  useEffect(() => {
    if (activeTab === 'pharmacopoeia') {
      loadPharmacopoeiaItems()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  return (
    <View className="query-page">
      <View className="layout-container">
        {/* 左侧分类导航 */}
        <View className="sidebar">
          {tabs.map(tab => (
            <View
              key={tab.id}
              className={`sidebar-item ${activeTab === tab.id ? 'active ' + tab.id : ''}`}
              onClick={() => setActiveTab(tab.id as any)}
            >
              <Text className="sidebar-icon">{tab.icon}</Text>
              <Text className={`sidebar-text ${activeTab === tab.id ? 'active' : ''}`}>
                {tab.name}
              </Text>
            </View>
          ))}
        </View>

        {/* 右侧内容区域 */}
        <ScrollView scrollY className="content-area" showScrollbar={false}>
          {/* ==================== 道地药材查询 ==================== */}
          {activeTab === 'herb' && (
          <View className="tab-content">
            <View className="header-section herb">
              <View className="header-content">
                <Text className="header-title">各省道地药材目录</Text>
                <Text className="header-subtitle">数据来源于各省颁布的道地药材目录（定期更新）</Text>
              </View>
            </View>

            {/* 一级Tab：数据来源选择 */}
            <View className="primary-tabs-container">
              <View className="primary-tabs">
                <View
                  className={`primary-tab ${herbSourceType === 'national' ? 'active' : ''}`}
                  onClick={() => setHerbSourceType('national')}
                >
                  <Text className="primary-tab-icon">🏛️</Text>
                  <Text className="primary-tab-text">国家道地药材</Text>
                </View>
                <View
                  className={`primary-tab ${herbSourceType === 'provincial' ? 'active' : ''}`}
                  onClick={() => setHerbSourceType('provincial')}
                >
                  <Text className="primary-tab-icon">📍</Text>
                  <Text className="primary-tab-text">各省道地药材</Text>
                </View>
              </View>
            </View>

            {/* 二级Tab：查询模式 - 仅在各省道地药材下显示 */}
            {herbSourceType === 'provincial' && (
            <View className="secondary-tabs-container">
              <View className="secondary-tabs">
                <View
                  className={`secondary-tab ${herbSearchMode === 'herb' ? 'active' : ''}`}
                  onClick={() => setHerbSearchMode('herb')}
                >
                  <Text className="secondary-tab-text">药材查产地</Text>
                </View>
                <View
                  className={`secondary-tab ${herbSearchMode === 'province' ? 'active' : ''}`}
                  onClick={() => setHerbSearchMode('province')}
                >
                  <Text className="secondary-tab-text">产地查药材</Text>
                </View>
              </View>
            </View>
            )}

            {/* 搜索区域 */}
            <View className="search-section">
              <View className="search-card">
                {/* 根据选择显示不同的搜索表单 */}
                {herbSourceType === 'national' ? (
                  // 国家道地药材 - 暂无数据
                  <View className="no-data-section">
                    <View className="no-data-icon">🏛️</View>
                    <Text className="no-data-title">暂无数据</Text>
                    <Text className="no-data-desc">国家道地药材数据正在整理中，敬请期待</Text>
                  </View>
                ) : herbSourceType === 'provincial' && herbSearchMode === 'herb' ? (
                  // 各省道地药材 - 药材查产地
                  <>
                    <View className="search-field">
                      <Text className="search-label">药材名称</Text>
                      <View className="search-input-box">
                        <Input
                          className="search-input"
                          placeholder="如：艾叶"
                          value={herbName}
                          onInput={(e) => setHerbName(e.detail.value)}
                        />
                      </View>
                    </View>
                    <View className="search-button-full" onClick={searchByHerbName}>
                      <Text className="search-button-icon">🔍</Text>
                      <Text className="search-button-text">查询道地产区</Text>
                    </View>
                  </>
                ) : (
                  // 各省道地药材 - 产地查药材
                  <>
                    <View className="search-field">
                      <Text className="search-label">选择省份</Text>
                      <Picker
                        mode="selector"
                        range={herbProvinces}
                        value={herbProvinces.indexOf(selectedProvince)}
                        onChange={(e) => setSelectedProvince(herbProvinces[e.detail.value])}
                      >
                        <View className="picker-box">
                          <Text className={`picker-value ${!selectedProvince ? 'placeholder' : ''}`}>
                            {selectedProvince || '请选择省份'}
                          </Text>
                          <Text className="picker-arrow">▼</Text>
                        </View>
                      </Picker>
                    </View>
                    <View className="search-field">
                      <Text className="search-label">地区关键词（可选）</Text>
                      <View className="search-input-box">
                        <Input
                          className="search-input"
                          placeholder="如：利川、恩施"
                          value={herbAreaKeyword}
                          onInput={(e) => setHerbAreaKeyword(e.detail.value)}
                        />
                      </View>
                    </View>
                    <View className="search-button-full" onClick={searchByProvince}>
                      <Text className="search-button-icon">🔍</Text>
                      <Text className="search-button-text">查询道地药材</Text>
                    </View>
                  </>
                )}
              </View>

              {/* 查询结果 */}
              {herbLoading ? (
                <View className="loading-container">
                  <View className="loading-spinner" />
                  <Text className="loading-text">加载中...</Text>
                </View>
              ) : herbResults.length > 0 ? (
                <View className="results-section">
                  <View className="results-header">
                    <Text className="results-title">查询结果</Text>
                    <Text className="results-count">共 {herbResults.length} 条</Text>
                  </View>
                  {herbSearchMode === 'herb' ? (
                    herbResults.map((item: any, index: number) => (
                      <View key={index} className="result-card">
                        <View className="card-header">
                          <View className="card-header-left">
                            <Text className="card-title">{item.name}</Text>
                            {item.origin && <Text className="card-subtitle">{item.origin}</Text>}
                          </View>
                          <FavoriteButton
                            itemType="herb"
                            itemId={item.name}
                            itemData={{ name: item.name, origin: item.origin, productions: item.productions }}
                            size="small"
                          />
                        </View>
                        <View className="card-content">
                          <View className="info-item info-item-full">
                            <Text className="info-label">道地产区</Text>
                            {item.productions && item.productions.map((production: any, pIndex: number) => (
                              <View key={pIndex} style="margin-top: 8rpx;">
                                <Text className="info-value info-value-highlight">{production.province}</Text>
                                <Text className="info-value" style="margin-top: 4rpx; display: block;">{production.productionArea}</Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      </View>
                    ))
                  ) : (
                    herbResults.map((item: any, index: number) => (
                      <View key={index} className="result-card">
                        <View className="card-header">
                          <View className="card-header-left">
                            <Text className="card-title">{item.name}</Text>
                            {item.origin && <Text className="card-subtitle">{item.origin}</Text>}
                          </View>
                          <FavoriteButton
                            itemType="herb"
                            itemId={`${item.name}-${item.province}-${item.productionArea}`}
                            itemData={{ name: item.name, origin: item.origin, province: item.province, productionArea: item.productionArea }}
                            size="small"
                          />
                        </View>
                        <View className="card-content">
                          <View className="card-info-grid">
                            <View className="info-item info-item-full">
                              <Text className="info-label">道地产区</Text>
                              <Text className="info-value info-value-highlight">{item.province}</Text>
                            </View>
                            <View className="info-item info-item-full">
                              <Text className="info-label">具体区域</Text>
                              <Text className="info-value">{item.productionArea}</Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    ))
                  )}
                </View>
              ) : null}
            </View>
          </View>
        )}

        {/* ==================== 趁鲜切制查询 ==================== */}
        {activeTab === 'xianxian' && (
          <View className="tab-content page-xianxian">
            <View className="header-section xianxian">
              <View className="header-content">
                <Text className="header-title">趁鲜切制药材查询</Text>
                <Text className="header-subtitle">数据来源于各地行政主管部门公示信息（每周更新）</Text>
              </View>
            </View>

            {/* 搜索模式切换 */}
            <View className="mode-switcher">
              <View className="mode-tabs">
                <View
                  className={`mode-tab ${xianxianSearchMode === 'region' ? 'active' : ''}`}
                  onClick={() => setXianxianSearchMode('region')}
                >
                  <Text className="mode-tab-text">按地区</Text>
                </View>
                <View
                  className={`mode-tab ${xianxianSearchMode === 'company' ? 'active' : ''}`}
                  onClick={() => setXianxianSearchMode('company')}
                >
                  <Text className="mode-tab-text">按企业</Text>
                </View>
                <View
                  className={`mode-tab ${xianxianSearchMode === 'herb' ? 'active' : ''}`}
                  onClick={() => setXianxianSearchMode('herb')}
                >
                  <Text className="mode-tab-text">按药材</Text>
                </View>
              </View>
            </View>

            {/* 搜索区域 */}
            <View className="search-section">
              <View className="search-card">
                {xianxianSearchMode === 'region' && (
                  <>
                    {/* 地区选择 + 查询按钮同行 */}
                    <View className="search-row-half">
                      <View className="search-row-input">
                        <Text className="search-label">选择地区</Text>
                        <Picker
                          mode="selector"
                          range={xianxianRegions}
                          value={xianxianRegions.indexOf(selectedRegion)}
                          onChange={(e) => setSelectedRegion(xianxianRegions[e.detail.value])}
                        >
                          <View className="picker-box">
                            <Text className={`picker-value ${!selectedRegion ? 'placeholder' : ''}`}>
                              {selectedRegion || '请选择地区'}
                            </Text>
                            <Text className="picker-arrow">▼</Text>
                          </View>
                        </Picker>
                      </View>
                      <View className="search-row-btn-small" onClick={searchXianxianByRegion}>
                        <Text className="search-btn-icon">🔍</Text>
                        <Text className="search-btn-text">查询</Text>
                      </View>
                    </View>
                  </>
                )}

                {xianxianSearchMode === 'company' && (
                  <>
                    {/* 企业名称 + 查询按钮同行 */}
                    <View className="search-row-half">
                      <View className="search-row-input">
                        <Text className="search-label">企业名称</Text>
                        <View className="search-input-box">
                          <Input
                            className="search-input"
                            placeholder="请输入企业名称"
                            value={xianxianCompany}
                            onInput={(e) => setXianxianCompany(e.detail.value)}
                          />
                        </View>
                      </View>
                      <View className="search-row-btn-small" onClick={searchXianxianByCompany}>
                        <Text className="search-btn-icon">🔍</Text>
                        <Text className="search-btn-text">查询</Text>
                      </View>
                    </View>
                  </>
                )}

                {xianxianSearchMode === 'herb' && (
                  <>
                    {/* 药材名称 + 查询按钮同行 */}
                    <View className="search-row-half">
                      <View className="search-row-input">
                        <Text className="search-label">药材名称</Text>
                        <View className="search-input-box">
                          <Input
                            className="search-input"
                            placeholder="请输入药材名称"
                            value={xianxianHerb}
                            onInput={(e) => setXianxianHerb(e.detail.value)}
                          />
                        </View>
                      </View>
                      <View className="search-row-btn-small" onClick={searchXianxianByHerb}>
                        <Text className="search-btn-icon">🔍</Text>
                        <Text className="search-btn-text">查询</Text>
                      </View>
                    </View>
                  </>
                )}
              </View>

              {/* 查询结果 */}
              {xianxianLoading ? (
                <View className="loading-container">
                  <View className="loading-spinner" />
                  <Text className="loading-text">加载中...</Text>
                </View>
              ) : xianxianResults.length > 0 ? (
                <View className="results-section">
                  <View className="results-header">
                    <Text className="results-title">查询结果</Text>
                  </View>
                  {xianxianSearchMode === 'region' ? (
                    // 按地区查询：显示品种统计和企业列表
                    (() => {
                      const regionData = xianxianResults[0]
                      return (
                        <>
                          {/* 药材品种统计卡片 */}
                          <View className="result-card" style="margin-bottom: 24rpx;">
                            <View className="card-header">
                              <Text className="card-title">趁鲜切制品种</Text>
                              <View className="card-badge">
                                <Text className="card-badge-text">共 {regionData.herbCount} 种</Text>
                              </View>
                            </View>
                            <View className="card-content">
                              <View className="herb-tags" style="max-height: 400rpx; overflow-y: auto;">
                                {regionData.herbList && regionData.herbList.slice(0, 50).map((herb: any, hIndex: number) => (
                                  <View key={hIndex} className="herb-tag">
                                    <Text className="herb-tag-text">{herb.herbName}</Text>
                                  </View>
                                ))}
                                {regionData.herbCount > 50 && (
                                  <Text className="info-value" style="padding: 8rpx; color: #999;">...等共 {regionData.herbCount} 种</Text>
                                )}
                              </View>
                            </View>
                          </View>

                          {/* 企业列表 - 按公布单位排序（恩施州排最前） */}
                          <View className="results-header" style="margin-top: 16rpx;">
                            <Text className="results-title">趁鲜切制企业</Text>
                            <Text className="results-count">共 {regionData.companyCount} 家</Text>
                          </View>
                          {regionData.companies && regionData.companies
                            .sort((a: any, b: any) => {
                              // 恩施州自治区卫生健康委员会排最前
                              const isEnshiA = a.publishUnit?.includes('恩施州')
                              const isEnshiB = b.publishUnit?.includes('恩施州')
                              if (isEnshiA && !isEnshiB) return -1
                              if (!isEnshiA && isEnshiB) return 1
                              // 其他按公布单位字母排序
                              return (a.publishUnit || '').localeCompare(b.publishUnit || '')
                            })
                            .map((company: any, cIndex: number) => {
                              // Excel日期序列号转日期（如45838 -> 2025/7/1）
                              const formatPublishTime = (time: any): string => {
                                if (!time) return ''
                                const num = Number(time)
                                if (!Number.isNaN(num) && num > 40000 && num < 60000) {
                                  // Excel日期序列号转换（1900年1月1日为1）
                                  const excelEpoch = new Date(1899, 11, 30)
                                  const date = new Date(excelEpoch.getTime() + num * 24 * 60 * 60 * 1000)
                                  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
                                }
                                return String(time)
                              }

                              // 判断是否显示品种详情
                              const hasHerbs = company.herbs && company.herbs.length > 0 && company.herbs.some((h: any) => h && (h.herbName || (typeof h === 'string' && h.length > 0)))
                              const rawHerbText = company.rawHerbs || ''

                              return (
                                <View key={cIndex} className="result-card">
                                  <View className="card-header">
                                    <View className="card-header-left">
                                      <Text className="card-title">{company.companyName}</Text>
                                      {(company.publishTime || company.publishUnit) && (
                                        <Text className="card-subtitle">
                                          {company.publishTime && `公布时间：${formatPublishTime(company.publishTime)}`}
                                          {company.publishTime && company.publishUnit && ' | '}
                                          {company.publishUnit && `公布单位：${company.publishUnit}`}
                                        </Text>
                                      )}
                                    </View>
                                    <FavoriteButton
                                      itemType="xianxian"
                                      itemId={company.companyName}
                                      itemData={{ companyName: company.companyName, region: company.region, herbs: company.herbs }}
                                      size="small"
                                    />
                                  </View>
                                  {/* 判断是否为未公布品种（优先检查rawHerbs字段） */}
                                  {rawHerbText && (rawHerbText.includes('未公布') || rawHerbText.includes('未公开')) ? (
                                    <View className="card-content">
                                      <Text className="info-value" style="color: #666;">{rawHerbText || '未公布具体品种'}</Text>
                                    </View>
                                  ) : hasHerbs ? (
                                    <View className="card-content">
                                      <Text className="info-label" style="margin-bottom: 12rpx;">趁鲜切制药材品种（{company.herbs.length}种）</Text>
                                      <View className="herb-tags">
                                        {company.herbs.filter((h: any) => h && (h.herbName || typeof h === 'string')).map((herb: any, hIndex: number) => (
                                          <View key={hIndex} className="herb-tag">
                                            <Text className="herb-tag-text">{typeof herb === 'string' ? herb : herb.herbName}</Text>
                                          </View>
                                        ))}
                                      </View>
                                    </View>
                                  ) : (
                                    <View className="card-content">
                                      <Text className="info-value" style="color: #666;">未公布具体品种</Text>
                                    </View>
                                  )}
                                </View>
                              )
                            })}
                        </>
                      )
                    })()
                  ) : xianxianSearchMode === 'company' ? (
                    // 按企业查询：显示企业列表
                    xianxianResults.map((item: any, index: number) => (
                      <View key={index} className="result-card">
                        <View className="card-header">
                          <View className="card-header-left">
                            <Text className="card-title">{item.companyName}</Text>
                            <Text className="card-subtitle">{item.region}</Text>
                          </View>
                          <FavoriteButton
                            itemType="xianxian"
                            itemId={item.companyName}
                            itemData={{ companyName: item.companyName, region: item.region, herbs: item.herbs }}
                            size="small"
                          />
                        </View>
                        <View className="card-content">
                          <Text className="info-label" style="margin-bottom: 12rpx;">趁鲜切制药材品种（{item.herbs?.length || 0}种）</Text>
                          <View className="herb-tags">
                            {item.herbs && item.herbs.map((herb: any, hIndex: number) => (
                              <View key={hIndex} className="herb-tag">
                                <Text className="herb-tag-text">{typeof herb === 'string' ? herb : herb.herbName}</Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      </View>
                    ))
                  ) : (
                    // 按药材查询：只显示省份信息
                    <View className="result-card">
                      <View className="card-header">
                        <Text className="card-title">该药材的趁鲜切制省份</Text>
                      </View>
                      <View className="card-content">
                        <View className="herb-tags">
                          {xianxianResults.map((item: any, index: number) => (
                            <View key={index} className="herb-tag">
                              <Text className="herb-tag-text">{item.province}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    </View>
                  )}
                </View>
              ) : null}
            </View>
          </View>
        )}

        {/* ==================== GAP基地查询 ==================== */}
        {activeTab === 'gap' && (
          <View className="tab-content page-gap">
            <View className="header-section gap">
              <View className="header-content">
                <Text className="header-title">GAP基地查询</Text>
                <Text className="header-subtitle">数据来源于各省药监局官网公示（每周更新）</Text>
              </View>
            </View>

            {/* 搜索模式切换 */}
            <View className="mode-switcher">
              <View className="mode-tabs">
                <View
                  className={`mode-tab ${gapSearchMode === 'herb' ? 'active' : ''}`}
                  onClick={() => setGapSearchMode('herb')}
                >
                  <Text className="mode-tab-text">按药材查询</Text>
                </View>
                <View
                  className={`mode-tab ${gapSearchMode === 'province' ? 'active' : ''}`}
                  onClick={() => setGapSearchMode('province')}
                >
                  <Text className="mode-tab-text">按省份查询</Text>
                </View>
              </View>
            </View>

            {/* 搜索区域 */}
            <View className="search-section">
              <View className="search-card">
                {gapSearchMode === 'herb' ? (
                  <>
                    {/* 药材名称 + 查询按钮同行 */}
                    <View className="search-row-half">
                      <View className="search-row-input">
                        <Text className="search-label">药材名称</Text>
                        <View className="search-input-box">
                          <Input
                            className="search-input"
                            placeholder="如：金银花"
                            value={gapHerb}
                            onInput={(e) => setGapHerb(e.detail.value)}
                          />
                        </View>
                      </View>
                      <View className="search-row-btn-small" onClick={searchGapByHerb}>
                        <Text className="search-btn-icon">🔍</Text>
                        <Text className="search-btn-text">查询</Text>
                      </View>
                    </View>
                  </>
                ) : (
                  <>
                    {/* 省份名称 + 查询按钮同行 */}
                    <View className="search-row-half">
                      <View className="search-row-input">
                        <Text className="search-label">省份名称</Text>
                        <View className="search-input-box">
                          <Input
                            className="search-input"
                            placeholder="请输入省份名称"
                            value={gapProvince}
                            onInput={(e) => setGapProvince(e.detail.value)}
                          />
                        </View>
                      </View>
                      <View className="search-row-btn-small" onClick={searchGapByProvince}>
                        <Text className="search-btn-icon">🔍</Text>
                        <Text className="search-btn-text">查询</Text>
                      </View>
                    </View>
                  </>
                )}
              </View>

              {/* 查询结果 */}
              {gapLoading ? (
                <View className="loading-container">
                  <View className="loading-spinner" />
                  <Text className="loading-text">加载中...</Text>
                </View>
              ) : gapResults.length > 0 ? (
                <View className="results-section">
                  <View className="results-header">
                    <Text className="results-title">查询结果</Text>
                    <Text className="results-count">共 {gapResults.length} 条</Text>
                  </View>
                  {gapResults.map((item: any, index: number) => (
                    <View key={index} className="result-card gap-result-card">
                      <View className="gap-card-inner">
                        {/* 左侧序号圆圈 */}
                        <View className="gap-card-number">
                          <Text className="gap-card-number-text">{index + 1}</Text>
                        </View>
                        
                        {/* 右侧内容区 */}
                        <View className="gap-card-content">
                          {/* 右上角收藏按钮 */}
                          <View className="gap-card-favorite">
                            <FavoriteButton
                              itemType="gap"
                              itemId={String(item.id || index)}
                              itemData={{ id: item.id, companyName: item.companyName, supplierName: item.supplierName, herbName: item.herbName, baseArea: item.baseArea, baseAddress: item.baseAddress, inspectionResult: item.inspectionResult, announceTime: item.announceTime }}
                              size="small"
                            />
                          </View>
                          
                          <View className="card-info-grid">
                            {/* 1. 被检查主体（药企） */}
                            {item.companyName && (
                              <View className="info-item info-item-full">
                                <Text className="info-label">被检查主体（药企）</Text>
                                <Text className="info-value info-value-highlight">{item.companyName}</Text>
                              </View>
                            )}
                            
                            {/* 2. 中药材品种 */}
                            {item.herbName && (
                              <View className="info-item">
                                <Text className="info-label">中药材品种</Text>
                                <Text className="info-value info-value-highlight">{item.herbName}</Text>
                              </View>
                            )}
                            
                            {/* 3. 基原或批号 */}
                            {item.originOrBatch && (
                              <View className="info-item">
                                <Text className="info-label">基原或批号</Text>
                                <Text className="info-value">{item.originOrBatch}</Text>
                              </View>
                            )}
                            
                            {/* 4. 中药品种 */}
                            {item.medicineVariety && (
                              <View className="info-item info-item-full">
                                <Text className="info-label">中药品种</Text>
                                <Text className="info-value">{item.medicineVariety}</Text>
                              </View>
                            )}
                            
                            {/* 5. 中药材生产企业/中药材供应商 */}
                            {item.supplierName && (
                              <View className="info-item info-item-full">
                                <Text className="info-label">中药材生产企业/中药材供应商</Text>
                                <Text className="info-value">{item.supplierName}</Text>
                              </View>
                            )}
                            
                            {/* 6. 基地面积 ( 亩 ) */}
                            {item.baseArea && (
                              <View className="info-item">
                                <Text className="info-label">基地面积 ( 亩 )</Text>
                                <Text className="info-value">{item.baseArea} 亩</Text>
                              </View>
                            )}
                            
                            {/* 7. 基地地址 */}
                            {item.baseAddress && (
                              <View className="info-item info-item-full">
                                <Text className="info-label">基地地址</Text>
                                <Text className="info-value">{item.baseAddress}</Text>
                              </View>
                            )}
                            
                            {/* 8. 年产量 ( 吨 ) */}
                            {item.yieldAmount && (
                              <View className="info-item">
                                <Text className="info-label">年产量 ( 吨 )</Text>
                                <Text className="info-value">{item.yieldAmount}</Text>
                              </View>
                            )}
                            
                            {/* 9. 检查结果 */}
                            {item.inspectionResult && (
                              <View className="info-item">
                                <Text className="info-label">检查结果</Text>
                                <Text className={`info-value ${item.inspectionResult === '符合要求' ? 'info-value-highlight' : ''}`}>
                                  {item.inspectionResult}
                                </Text>
                              </View>
                            )}
                            
                            {/* 10. 公示时间 */}
                            {item.noticeTime && (
                              <View className="info-item">
                                <Text className="info-label">公示时间</Text>
                                <Text className="info-value">{item.noticeTime}</Text>
                              </View>
                            )}
                            
                            {/* 11. 公布时间 */}
                            {item.announceTime && (
                              <View className="info-item">
                                <Text className="info-label">公布时间</Text>
                                <Text className="info-value">{item.announceTime}</Text>
                              </View>
                            )}
                            
                            {/* 12. 检查局/备注 */}
                            {item.inspectionBureau && (
                              <View className="info-item info-item-full">
                                <Text className="info-label">检查局/备注</Text>
                                <Text className="info-value">{item.inspectionBureau}</Text>
                              </View>
                            )}
                          </View>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          </View>
        )}

        {/* ==================== 饮片集采查询 ==================== */}
        {activeTab === 'collection' && (
          <View className="tab-content">
            <View className="header-section collection">
              <View className="header-content">
                <Text className="header-title">中药饮片集采目录</Text>
                <Text className="header-subtitle">数据来源于国家医保局相关文件公告（发布后更新）</Text>
              </View>
            </View>

            {/* 搜索栏 */}
            <View className="search-section">
              <View className="search-card">
                <View className="search-field" style="margin-bottom: 0;">
                  <View style="display: flex; gap: 16rpx; align-items: center;">
                    <View style="flex: 1;" className="search-input-box">
                      <Input
                        className="search-input"
                        placeholder="搜索所有年份的药材品种"
                        value={collectionSearchKeyword}
                        onInput={(e) => setCollectionSearchKeyword(e.detail.value)}
                      />
                    </View>
                    <View className="search-button search-button-small" onClick={handleCollectionSearch}>
                      <Text className="search-button-icon">🔍</Text>
                      <Text className="search-button-text">搜索</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* 年份选择 */}
            <View className="year-selector">
              <View className="year-tabs">
                <View
                  className={`year-tab ${collectionSelectedYear === '2025' ? 'active' : ''}`}
                  onClick={() => setCollectionSelectedYear('2025')}
                >
                  <Text className="year-tab-text">2025年</Text>
                  <Text className="year-tab-count">{collection2025Count}个品种</Text>
                </View>
                <View
                  className={`year-tab ${collectionSelectedYear === '2024' ? 'active' : ''}`}
                  onClick={() => setCollectionSelectedYear('2024')}
                >
                  <Text className="year-tab-text">2024年</Text>
                  <Text className="year-tab-count">{collection2024Count}个品种</Text>
                </View>
              </View>
            </View>

            {/* 列表内容 */}
            {collectionLoading ? (
              <View className="loading-container">
                <View className="loading-spinner" />
                <Text className="loading-text">加载中...</Text>
              </View>
            ) : collectionItems.length === 0 ? (
              <View className="empty-container">
                <Text className="empty-icon">📭</Text>
                <Text className="empty-text">暂无数据</Text>
              </View>
            ) : (
              <View className="results-section">
                {collectionItems.map((group: any, index: number) => (
                  <View key={index} className="collection-card">
                    <View className="collection-header">
                      <View className="collection-title-row">
                        <Text className="collection-name">{group.varietyName}</Text>
                        <Text className="collection-code">{group.year}</Text>
                      </View>
                      <FavoriteButton
                        itemType="collection"
                        itemId={`${group.varietyName}-${group.year}`}
                        itemData={{ varietyName: group.varietyName, year: group.year, medicalCode: group.medicalCode, standard: group.standard, description: group.description, specs: group.specs }}
                        size="small"
                      />
                    </View>
                    <View className="collection-body">
                      <View className="collection-row">
                        <Text className="collection-label">医保代码</Text>
                        <Text className="collection-value">{group.medicalCode}</Text>
                      </View>
                      <View className="collection-row">
                        <Text className="collection-label">执行标准</Text>
                        <Text className="collection-value">{group.standard}</Text>
                      </View>
                      {group.description && (
                        <View className="collection-row">
                          <Text className="collection-label">性状描述</Text>
                          <Text className="collection-value">{group.description}</Text>
                        </View>
                      )}
                      <View className="collection-specs">
                        <Text className="specs-title">规格信息</Text>
                        <View className="specs-grid">
                          {group.specs.map((specItem: any, specIndex: number) => (
                            <View key={specIndex} className="spec-chip active">
                              <Text className="spec-chip-text">{specItem.spec}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* ==================== 食药同源查询 ==================== */}
        {activeTab === 'yaoxie' && (
          <View className="tab-content page-yaoxie">
            <View className="header-section yaoxie">
              <View className="header-content">
                <Text className="header-title">食药同源名录</Text>
                <Text className="header-subtitle">数据来源于卫健委公布的食药同源物品目录</Text>
              </View>
            </View>

            {/* 搜索栏 */}
            <View className="search-section">
              <View className="search-card">
                <View className="search-field" style="margin-bottom: 0;">
                  <View style="display: flex; gap: 16rpx; align-items: center;">
                    <View style="flex: 1;" className="search-input-box">
                      <Input
                        className="search-input"
                        placeholder="输入药材名称搜索"
                        value={yaoxieSearchKeyword}
                        onInput={(e) => setYaoxieSearchKeyword(e.detail.value)}
                      />
                    </View>
                    <View className="search-button search-button-small" onClick={handleYaoxieSearch}>
                      <Text className="search-button-icon">🔍</Text>
                      <Text className="search-button-text">搜索</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* 列表内容 - 按批次时间线展示 */}
            {yaoxieLoading ? (
              <View className="loading-container">
                <View className="loading-spinner" />
                <Text className="loading-text">加载中...</Text>
              </View>
            ) : !yaoxieItems || yaoxieItems.length === 0 ? (
              <View className="empty-container">
                <Text className="empty-icon">📭</Text>
                <Text className="empty-text">暂无数据</Text>
              </View>
            ) : (
              <View className="results-section">
                {/* 判断是否为搜索结果：有items属性是批次列表，没有items属性是搜索结果 */}
                {yaoxieItems[0] && yaoxieItems[0].items ? (
                  /* 批次列表 - 独立展示每个批次 */
                  <View className="batch-list">
                    {yaoxieItems.map((batch: any, batchIndex: number) => (
                      <View key={batch.id} className="batch-section">
                      {/* 批次头部 - 醒目展示 */}
                      <View className="batch-header">
                        <View className="batch-header-info">
                          <Text className="batch-title">{batch.batch_name}</Text>
                          <View className="batch-meta">
                            <Text className="batch-meta-item">📅 发布时间：{batch.publish_date}</Text>
                            <Text className="batch-meta-item">🏢 发布单位：{batch.publisher}</Text>
                          </View>
                        </View>
                        <View className="batch-count-badge">
                          <Text className="batch-count-num">{batch.items?.length || 0}</Text>
                          <Text className="batch-count-text">个品种</Text>
                        </View>
                      </View>

                      {/* 批次分隔线 */}
                      {batchIndex < yaoxieItems.length - 1 && (
                        <View className="batch-divider" />
                      )}

                      {/* 品种列表 - 网格布局 */}
                      <View className="batch-content">
                        {batch.items && batch.items.length > 0 ? (
                          <View className="yaoxie-grid">
                            {batch.items.map((item: any) => (
                              <View
                                key={item.id}
                                className="yaoxie-grid-item"
                                onClick={() => handleYaoxieItemClick(item, batch.batch_name)}
                              >
                                <View className="yaoxie-item-info">
                                  <Text className="yaoxie-grid-name">{item.name}</Text>
                                  {item.pinyin && (
                                    <Text className="yaoxie-grid-pinyin">{item.pinyin}</Text>
                                  )}
                                </View>
                              </View>
                            ))}
                          </View>
                        ) : (
                          <View className="batch-empty">
                            <Text className="empty-text">暂无品种数据</Text>
                          </View>
                        )}
                      </View>
                    </View>
                  ))}
                  </View>
                ) : (
                  /* 搜索结果 - 平铺展示 */
                  <View>
                    {yaoxieItems.map((item: any, index: number) => (
                      <View
                        key={index}
                        className="yaoxie-card"
                        onClick={() => handleYaoxieItemClick(item)}
                      >
                        <View className="yaoxie-header">
                          <View className="yaoxie-header-left">
                            <Text className="yaoxie-name">{item.name}</Text>
                            {item.pinyin && (
                              <Text className="yaoxie-pinyin">{item.pinyin}</Text>
                            )}
                          </View>
                          <FavoriteButton
                            itemType="yaoxie"
                            itemId={item.name}
                            itemData={{ name: item.name, pinyin: item.pinyin, category: item.category }}
                            size="small"
                          />
                        </View>
                        <View className="yaoxie-body">
                          {item.category && (
                            <View className="yaoxie-row">
                              <Text className="yaoxie-label">分类</Text>
                              <Text className="yaoxie-value">{item.category}</Text>
                            </View>
                          )}
                          {item.part && (
                            <View className="yaoxie-row">
                              <Text className="yaoxie-label">药用部位</Text>
                              <Text className="yaoxie-value">{item.part}</Text>
                            </View>
                          )}
                          {item.function && (
                            <View className="yaoxie-row yaoxie-row-full">
                              <Text className="yaoxie-label">功效</Text>
                              <Text className="yaoxie-value">{item.function}</Text>
                            </View>
                          )}
                          {item.usage && (
                            <View className="yaoxie-row yaoxie-row-full">
                              <Text className="yaoxie-label">食用方法</Text>
                              <Text className="yaoxie-value">{item.usage}</Text>
                            </View>
                          )}
                          {item.notice && (
                            <View className="yaoxie-notice">
                              <Text className="notice-label">⚠️ 注意事项</Text>
                              <Text className="notice-content">{item.notice}</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        {/* ==================== 25版药典查询 ==================== */}
        {activeTab === 'pharmacopoeia' && (
          <View className="tab-content page-pharmacopoeia">
            <View className="header-section pharmacopoeia">
              <View className="header-content">
                <Text className="header-title">2025版药典</Text>
                <Text className="header-subtitle">数据来源于权威网站</Text>
              </View>
            </View>

            {/* 搜索栏 */}
            <View className="search-section">
              <View className="search-card">
                <View className="search-field" style="margin-bottom: 0;">
                  <View style="display: flex; gap: 16rpx; align-items: center;">
                    <View style="flex: 1;" className="search-input-box">
                      <Input
                        className="search-input"
                        placeholder="输入药材名称"
                        value={pharmacopoeiaSearchKeyword}
                        onInput={(e) => setPharmacopoeiaSearchKeyword(e.detail.value)}
                      />
                    </View>
                    <View className="search-button search-button-small" onClick={handlePharmacopoeiaSearch}>
                      <Text className="search-button-icon">🔍</Text>
                      <Text className="search-button-text">搜索</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            {/* 列表内容 */}
            {pharmacopoeiaLoading ? (
              <View className="loading-container">
                <View className="loading-spinner" />
                <Text className="loading-text">正在搜索药典信息...</Text>
              </View>
            ) : pharmacopoeiaItems.searchType === '药材标准' ? (
              <View className="results-section">
                <View className="pharmacopoeia-card">
                  <View className="pharmacopoeia-header">
                    <View style="display: flex; flex-direction: row; justify-content: space-between; align-items: center;">
                      <Text className="pharmacopoeia-title">{pharmacopoeiaItems.herbInfo?.name || pharmacopoeiaItems.keyword}</Text>
                      <FavoriteButton
                        itemType="pharmacopoeia"
                        itemId={pharmacopoeiaItems.herbInfo?.name || pharmacopoeiaItems.keyword}
                        itemData={{ name: pharmacopoeiaItems.herbInfo?.name || pharmacopoeiaItems.keyword, keyword: pharmacopoeiaItems.keyword, source: pharmacopoeiaItems.source }}
                        size="small"
                      />
                    </View>
                    <Text className="pharmacopoeia-source">{pharmacopoeiaItems.source}</Text>
                  </View>
                  <View className="pharmacopoeia-body">
                    <View className="pharmacopoeia-info">
                      <Text className="pharmacopoeia-info-label">执行标准</Text>
                      <Text className="pharmacopoeia-info-value">{pharmacopoeiaItems.herbInfo?.standard}</Text>
                    </View>
                    {pharmacopoeiaItems.aiSummary && (
                      <View className="pharmacopoeia-summary">
                        <Text className="summary-title">📋 摘要</Text>
                        <Text className="summary-content">{pharmacopoeiaItems.aiSummary}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ) : pharmacopoeiaItems.results && pharmacopoeiaItems.results.length > 0 ? (
              <View className="results-section">
                <View className="results-header">
                  <Text className="results-title">搜索结果</Text>
                  <Text className="results-count">共 {pharmacopoeiaItems.totalResults || pharmacopoeiaItems.results.length} 条</Text>
                </View>
                {pharmacopoeiaItems.results.map((item: any, index: number) => (
                  <View key={index} className="result-card">
                    <View className="card-header">
                      <Text className="card-title">{item.title}</Text>
                    </View>
                    <View className="card-content">
                      <Text className="info-value">{item.snippet || item.summary}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        )}

        <View className="bottom-spacer" />
      </ScrollView>
    </View>
    </View>
  )
}
