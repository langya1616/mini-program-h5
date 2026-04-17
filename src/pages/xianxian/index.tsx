import { View, Text, Picker, Input } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { Network } from '@/network';
import BackButton from '@/components/BackButton';
import { usePageShare } from '@/hooks/usePageShare'
import './index.css';

type SearchMode = 'region' | 'company' | 'herbs';

type Company = {
  id: number;
  region: string;
  publishTime: string;
  companyName: string;
  herbs: Array<{
    herbName: string;
  }>;
  other?: string;
  remark?: string;
};

type HerbByCompany = {
  companyName: string;
  region: string;
  herbs: Array<{ herbName: string } | string>;
};

type HerbItem = {
  herbName: string;
};

type RegionResult = {
  herbCount: number;
  herbList: HerbItem[];
  companyCount: number;
  companies: Company[];
};

const XianxianPage = () => {
  const [searchMode, setSearchMode] = useState<SearchMode>('region');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedRegionIndex, setSelectedRegionIndex] = useState(0);
  const [regionList, setRegionList] = useState<string[]>([]);
  const [companyName, setCompanyName] = useState('');
  const [searchResults, setSearchResults] = useState<Company[] | HerbByCompany[] | HerbItem[] | RegionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 添加分享功能
  usePageShare({
    title: '趁鲜切制查询 - 药通宝',
    path: '/pages/xianxian/index'
  })

  // 初始化时加载地区列表
  useEffect(() => {
    loadRegionList();
  }, []);

  const loadRegionList = async () => {
    try {
      const regionsRes = await Network.request({
        url: '/api/xianxian/regions',
        method: 'GET',
      });

      console.log('地区列表响应:', regionsRes.data);

      if (regionsRes.data.code === 200) {
        const regions = regionsRes.data.data;
        setRegionList(['请选择地区', ...regions]);
      }
    } catch (err) {
      console.error('加载数据失败:', err);
      setError('加载数据失败，请稍后重试');
    }
  };

  const searchByRegion = async () => {
    if (!selectedRegion || selectedRegion === '请选择地区') {
      setError('请选择地区');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults(null);

    try {
      const res = await Network.request({
        url: '/api/xianxian/by-region',
        method: 'GET',
        data: { region: selectedRegion },
      });

      console.log('地区查询响应:', res.data);

      if (res.data.code === 200) {
        if (!res.data.data || res.data.data.companies.length === 0) {
          setError('该地区暂无趁鲜切制数据');
        } else {
          setSearchResults(res.data.data as RegionResult);
        }
      } else {
        setError(res.data.msg || '查询失败');
      }
    } catch (err) {
      console.error('查询失败:', err);
      setError('查询失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const searchByCompany = async () => {
    if (!companyName.trim()) {
      setError('请输入企业名称');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults(null);

    try {
      const res = await Network.request({
        url: '/api/xianxian/by-company',
        method: 'GET',
        data: { companyName: companyName.trim() },
      });

      console.log('企业查询响应:', res.data);

      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          setError('未找到相关企业');
        } else {
          setSearchResults(res.data.data as HerbByCompany[]);
        }
      } else {
        setError(res.data.msg || '查询失败');
      }
    } catch (err) {
      console.error('查询失败:', err);
      setError('查询失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const searchHerbsByRegion = async () => {
    if (!selectedRegion || selectedRegion === '请选择地区') {
      setError('请选择地区');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults(null);

    try {
      const res = await Network.request({
        url: '/api/xianxian/herbs-by-region',
        method: 'GET',
        data: { region: selectedRegion },
      });

      console.log('地区药材查询响应:', res.data);

      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          setError('该地区暂无趁鲜切制药材数据');
        } else {
          setSearchResults(res.data.data as HerbItem[]);
        }
      } else {
        setError(res.data.msg || '查询失败');
      }
    } catch (err) {
      console.error('查询失败:', err);
      setError('查询失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleRegionChange = (e) => {
    const index = e.detail.value;
    setSelectedRegionIndex(index);
    setSelectedRegion(regionList[index]);
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 返回按钮 */}
      <BackButton />
      
      {/* 标题栏 */}
      <View className="bg-gradient-to-r from-green-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-2xl font-bold text-center">
          趁鲜切制药材目录
        </Text>
        <Text className="block text-green-100 text-sm text-center mt-2">
          查询各省趁鲜切制药材品种
        </Text>
      </View>

      {/* 搜索模式切换 */}
      <View className="mx-4 mt-4 bg-white rounded-xl p-2 flex shadow-sm">
        <View
          className={`flex-1 py-3 text-center rounded-lg transition-all ${
            searchMode === 'region'
              ? 'bg-green-500 text-white'
              : 'text-gray-600'
          }`}
          onClick={() => setSearchMode('region')}
        >
          <Text className="block text-base font-medium">按地区</Text>
        </View>
        <View
          className={`flex-1 py-3 text-center rounded-lg transition-all ${
            searchMode === 'company'
              ? 'bg-green-500 text-white'
              : 'text-gray-600'
          }`}
          onClick={() => setSearchMode('company')}
        >
          <Text className="block text-base font-medium">按企业</Text>
        </View>
        <View
          className={`flex-1 py-3 text-center rounded-lg transition-all ${
            searchMode === 'herbs'
              ? 'bg-green-500 text-white'
              : 'text-gray-600'
          }`}
          onClick={() => setSearchMode('herbs')}
        >
          <Text className="block text-base font-medium">按品种</Text>
        </View>
      </View>

      {/* 搜索区域 */}
      <View className="mx-4 mt-4">
        {searchMode === 'region' ? (
          <View className="bg-white rounded-xl p-4 shadow-sm">
            <View className="mb-4">
              <Text className="block text-gray-700 text-sm font-medium mb-2">
                选择地区
              </Text>
              <View className="bg-gray-50 rounded-lg px-4 py-3">
                <Picker
                  mode="selector"
                  range={regionList}
                  value={selectedRegionIndex}
                  onChange={handleRegionChange}
                >
                  <Text className={`text-base ${selectedRegion === '请选择地区' ? 'text-gray-400' : 'text-gray-700'}`}>
                    {selectedRegion || '请选择地区'}
                  </Text>
                </Picker>
              </View>
            </View>
            <View
              className="bg-green-500 text-white text-center py-3 rounded-lg"
              onClick={searchByRegion}
            >
              <Text className="block text-base font-medium">查询企业和品种</Text>
            </View>
          </View>
        ) : searchMode === 'company' ? (
          <View className="bg-white rounded-xl p-4 shadow-sm">
            <View className="mb-4">
              <Text className="block text-gray-700 text-sm font-medium mb-2">
                输入企业名称
              </Text>
              <View className="bg-gray-50 rounded-lg px-4 py-3">
                <Input
                  className="w-full bg-transparent text-base outline-none"
                  placeholder="请输入企业名称，如：陇西保和堂"
                  value={companyName}
                  onInput={(e) => setCompanyName(e.detail.value)}
                />
              </View>
            </View>
            <View
              className="bg-green-500 text-white text-center py-3 rounded-lg"
              onClick={searchByCompany}
            >
              <Text className="block text-base font-medium">查询趁鲜药材</Text>
            </View>
          </View>
        ) : (
          <View className="bg-white rounded-xl p-4 shadow-sm">
            <View className="mb-4">
              <Text className="block text-gray-700 text-sm font-medium mb-2">
                选择地区
              </Text>
              <View className="bg-gray-50 rounded-lg px-4 py-3">
                <Picker
                  mode="selector"
                  range={regionList}
                  value={selectedRegionIndex}
                  onChange={handleRegionChange}
                >
                  <Text className={`text-base ${selectedRegion === '请选择地区' ? 'text-gray-400' : 'text-gray-700'}`}>
                    {selectedRegion || '请选择地区'}
                  </Text>
                </Picker>
              </View>
            </View>
            <View
              className="bg-green-500 text-white text-center py-3 rounded-lg"
              onClick={searchHerbsByRegion}
            >
              <Text className="block text-base font-medium">查询药材品种</Text>
            </View>
          </View>
        )}
      </View>

      {/* 加载状态 */}
      {loading && (
        <View className="flex justify-center items-center py-8">
          <Text className="block text-gray-500 text-sm">查询中...</Text>
        </View>
      )}

      {/* 错误提示 */}
      {error && !loading && (
        <View className="mx-4 mt-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <Text className="block text-red-600 text-sm">{error}</Text>
        </View>
      )}

      {/* 搜索结果 */}
      {!loading && searchResults && (
        <View className="mx-4 mt-4">
          {searchMode === 'region' ? (
            // 地区查企业和品种结果
            (() => {
              const result = searchResults as RegionResult;
              return (
                <>
                  {/* 药材品种统计 */}
                  <View className="bg-white rounded-xl p-4 mb-3 shadow-sm">
                    <View className="flex items-center justify-between mb-3">
                      <Text className="block text-green-600 text-lg font-bold">
                        趁鲜切制品种
                      </Text>
                      <View className="bg-green-500 px-3 py-1 rounded-full">
                        <Text className="block text-white text-sm font-medium">
                          共 {result.herbCount} 种
                        </Text>
                      </View>
                    </View>
                    <View className="flex flex-wrap gap-2">
                      {result.herbList.map((herb, index) => (
                        <View
                          key={index}
                          className="bg-green-50 px-3 py-1 rounded-full border border-green-200"
                        >
                          <Text className="block text-green-700 text-xs">
                            {herb.herbName}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {/* 企业列表 */}
                  <View className="mb-3">
                    <Text className="block text-gray-700 text-base font-medium mb-2">
                      趁鲜切制企业（共 {result.companyCount} 家）
                    </Text>
                    {result.companies.map((company) => (
                      <View key={company.id} className="bg-white rounded-xl p-4 mb-3 shadow-sm">
                        <View className="mb-3">
                          <Text className="block text-green-600 text-base font-bold">
                            {company.companyName}
                          </Text>
                          {company.publishTime && (
                            <Text className="block text-gray-400 text-xs mt-1">
                              公布时间：{company.publishTime}
                            </Text>
                          )}
                        </View>
                        <View>
                          <Text className="block text-gray-600 text-xs mb-2">
                            趁鲜切制品种（{company.herbs?.length || 0}种）：
                          </Text>
                          <View className="flex flex-wrap gap-1">
                            {company.herbs?.map((herb, index) => (
                              <View
                                key={index}
                                className="bg-gray-100 px-2 py-1 rounded"
                              >
                                <Text className="block text-gray-700 text-xs">
                                  {herb.herbName}
                                </Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                </>
              );
            })()
          ) : searchMode === 'company' ? (
            // 企业查药材结果
            <>
              <Text className="block text-gray-700 text-base font-medium mb-3">
                查询结果（共 {(searchResults as HerbByCompany[]).length} 条）
              </Text>
              {(searchResults as HerbByCompany[]).map((item, index) => (
                <View key={index} className="bg-white rounded-xl p-4 mb-3 shadow-sm">
                  <View className="mb-3">
                    <Text className="block text-green-600 text-lg font-bold">
                      {item.companyName}
                    </Text>
                    <Text className="block text-gray-500 text-xs mt-1">
                      {item.region}
                    </Text>
                  </View>
                  <View>
                    <Text className="block text-gray-700 text-sm font-medium mb-2">
                      趁鲜切制药材品种（{item.herbs?.length || 0}种）：
                    </Text>
                    <View className="flex flex-wrap gap-2">
                      {item.herbs?.map((herb, herbIndex) => (
                        <View
                          key={herbIndex}
                          className="bg-green-50 px-3 py-1 rounded-full"
                        >
                          <Text className="block text-green-700 text-xs">
                            {typeof herb === 'string' ? herb : herb.herbName}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </View>
              ))}
            </>
          ) : (
            // 省份查药材结果
            <View className="bg-white rounded-xl p-4 shadow-sm">
              <Text className="block text-gray-700 text-base font-medium mb-3">
                查询结果（共 {(searchResults as HerbItem[]).length} 种）
              </Text>
              <View className="flex flex-wrap gap-2">
                {(searchResults as HerbItem[]).map((herb, index) => (
                  <View
                    key={index}
                    className="bg-green-50 px-4 py-2 rounded-lg"
                  >
                    <Text className="block text-green-700 text-sm font-medium">
                      {herb.herbName}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      {/* 底部版权 */}
      <View className="mt-8 mb-6 px-4">
        <Text className="block text-center text-gray-400 text-xs">
          数据来源：各省药品监督管理局
        </Text>
      </View>
    </View>
  );
};

export default XianxianPage;
