import { useState, useEffect, useCallback } from 'react'
import Taro from '@tarojs/taro'
import { View, Text, Picker, Input } from '@tarojs/components'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

interface CollectionItem {
  id: number
  varietySeq: string
  year: string
  varietyName: string
  medicalCode: string
  standard: string
  description: string
  specCode: string
  spec: string
  specRequirement: string
}

interface VarietyGroup {
  varietySeq: string
  year: string
  varietyName: string
  medicalCode: string
  standard: string
  description: string
  specs: Array<{ specCode: string; spec: string; specRequirement: string }>
}

export default function CollectionPage() {
  const [years, setYears] = useState<string[]>([])
  const [selectedYear, setSelectedYear] = useState<string>('')
  const [searchKeyword, setSearchKeyword] = useState<string>('')
  const [groupedItems, setGroupedItems] = useState<VarietyGroup[]>([])
  const [loading, setLoading] = useState(false)

  // 添加分享功能
  usePageShare({
    title: '饮片集采 - 药通宝',
    path: '/pages/collection/index'
  })

  const loadYears = async () => {
    try {
      const res = await Network.request({
        url: '/api/collection/years',
      })

      console.log('获取年份列表:', res.data)

      if (res.data?.data && res.data.data.length > 0) {
        const yearList = res.data.data as string[]
        setYears(yearList)
        setSelectedYear(yearList[0])
      }
    } catch (error) {
      console.error('获取年份列表失败:', error)
      Taro.showToast({
        title: '获取年份失败',
        icon: 'none'
      })
    }
  }

  const loadItems = useCallback(async (year: string, keyword: string = '') => {
    setLoading(true)
    try {
      let res

      if (keyword && keyword.trim()) {
        // 搜索模式下使用按名称查询
        res = await Network.request({
          url: '/api/collection/by-name',
          data: { name: keyword }
        })
      } else {
        // 正常模式下使用按年份查询
        res = await Network.request({
          url: '/api/collection/by-year',
          data: { year }
        })
      }

      console.log('获取集采品种:', res.data)

      if (res.data?.data) {
        const rawData = res.data.data as CollectionItem[]

        // 如果有年份筛选，进一步过滤年份
        const filteredData = keyword
          ? rawData.filter(item => item.year === year)
          : rawData

        groupItemsByVariety(filteredData)
      }
    } catch (error) {
      console.error('获取集采品种失败:', error)
      Taro.showToast({
        title: '获取数据失败',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }, [])

  const groupItemsByVariety = (data: CollectionItem[]) => {
    const groupMap = new Map<string, VarietyGroup>()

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

    setGroupedItems(Array.from(groupMap.values()))
  }

  useEffect(() => {
    loadYears()
  }, [])

  useEffect(() => {
    if (selectedYear) {
      loadItems(selectedYear)
    }
  }, [selectedYear, loadItems])

  const handleYearChange = (e) => {
    const index = e.detail.value
    setSelectedYear(years[index])
  }

  const handleSearch = () => {
    if (selectedYear) {
      loadItems(selectedYear, searchKeyword)
    }
  }

  const handleClearSearch = () => {
    setSearchKeyword('')
    if (selectedYear) {
      loadItems(selectedYear, '')
    }
  }

  return (
    <View className="collection-page">
      {/* 返回按钮 */}
      <BackButton />
      
      {/* 标题栏 */}
      <View className="bg-gradient-to-r from-green-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-2xl font-bold text-center">
          中药饮片集采目录
        </Text>
        <Text className="block text-green-100 text-sm text-center mt-2">
          数据来源于国家医保局相关文件公告（发布后更新）
        </Text>
      </View>

      {/* 年份选择 */}
      <View className="year-selector">
        <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
          <Text className="block text-base font-medium text-gray-700 mr-2">
            选择年份
          </Text>
          <Picker
            mode="selector"
            range={years}
            value={years.indexOf(selectedYear)}
            onChange={handleYearChange}
          >
            <View className="picker-trigger">
              <Text className="block text-lg font-semibold text-green-600">
                {selectedYear || '请选择年份'}
              </Text>
            </View>
          </Picker>
        </View>
      </View>

      {/* 搜索栏 */}
      <View className="search-container">
        <View className="search-input-wrapper">
          <Input
            style="font-size: 18px"
            placeholderStyle="font-size: 18px; color: #9ca3af"
            placeholder="搜索药材品种名称"
            value={searchKeyword}
            onInput={(e) => setSearchKeyword(e.detail.value)}
          />
          {searchKeyword && (
            <View className="clear-icon" onClick={handleClearSearch}>
              <Text className="block text-gray-400">✕</Text>
            </View>
          )}
        </View>
        <View className="search-button" onClick={handleSearch}>
          <Text className="search-button-icon">🔍</Text>
          <Text className="search-button-text">搜索</Text>
        </View>
      </View>

      {/* 列表内容 */}
      {loading ? (
        <View className="loading-container">
          <Text className="block text-gray-500 text-center">加载中...</Text>
        </View>
      ) : groupedItems.length === 0 ? (
        <View className="empty-container">
          <Text className="block text-gray-500 text-center">暂无数据</Text>
        </View>
      ) : (
        <View className="items-list">
          {groupedItems.map((group, index) => (
            <View key={index} className="item-card">
              {/* 品种名称和年份 */}
              <View className="item-header">
                <View className="header-left">
                  <Text className="block text-xs text-gray-500 mb-1">
                    品种名称
                  </Text>
                  <Text className="block text-lg font-bold text-gray-800">
                    {group.varietyName}
                  </Text>
                </View>
                <View className="year-tag">
                  <Text className="block text-xs text-green-600">
                    {group.year}
                  </Text>
                </View>
              </View>

              {/* 医保代码 */}
              <View className="item-row">
                <Text className="block text-sm text-gray-500 w-24 flex-shrink-0">
                  医保代码
                </Text>
                <Text className="block text-sm text-gray-800">
                  {group.medicalCode}
                </Text>
              </View>

              {/* 执行标准 */}
              <View className="item-row">
                <Text className="block text-sm text-gray-500 w-24 flex-shrink-0">
                  执行标准
                </Text>
                <Text className="block text-sm text-gray-800">
                  {group.standard}
                </Text>
              </View>

              {/* 性状描述 */}
              <View className="item-row">
                <Text className="block text-sm text-gray-500 w-24 flex-shrink-0">
                  性状描述
                </Text>
                <Text className="block text-sm text-gray-800">
                  {group.description}
                </Text>
              </View>

              {/* 规格（多个规格合并展示） */}
              <View className="item-specs">
                <Text className="block text-sm text-gray-500 w-24 flex-shrink-0">
                  规格
                </Text>
                <View className="specs-list">
                  {group.specs.map((specItem, specIndex) => (
                    <View key={specIndex} className="spec-item">
                      <View className="spec-tag">
                        <Text className="block text-sm font-medium text-green-600">
                          {specItem.spec}
                        </Text>
                      </View>
                      {specItem.specRequirement && (
                        <View className="spec-requirement">
                          <Text className="block text-xs text-gray-600">
                            {specItem.specRequirement}
                          </Text>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}
