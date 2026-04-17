import { View, Text, Picker, Input } from '@tarojs/components';
import { useState, useEffect } from 'react';
import { useShareAppMessage, useShareTimeline } from '@tarojs/taro';
import { Network } from '@/network';
import './index.css';

type SearchMode = 'herb' | 'province';
type Herb = {
  id: number;
  name: string;
  origin: string;
  productions: Array<{
    province: string;
    productionArea: string;
  }>;
};
type HerbByProvince = {
  id: number;
  name: string;
  origin: string;
  province: string;
  productionArea: string;
};

const IndexPage = () => {
  const [searchMode, setSearchMode] = useState<SearchMode>('herb');
  const [herbName, setHerbName] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedProvinceIndex, setSelectedProvinceIndex] = useState(0);
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [provinceList, setProvinceList] = useState<string[]>([]);
  const [searchResults, setSearchResults] = useState<Herb[] | HerbByProvince[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 全国道地药材查询小程序',
    path: '/pages/index/index'
  }))

  // 配置分享到朋友圈
  useShareTimeline(() => ({
    title: '药通宝 - 全国道地药材查询小程序',
    query: '',
    imageUrl: ''
  }));

  // 初始化时加载省份列表
  useEffect(() => {
    loadProvinceList();
  }, []);

  const loadProvinceList = async () => {
    try {
      const provincesRes = await Network.request({
        url: '/api/herbs/provinces',
        method: 'GET',
      });

      console.log('省份列表响应:', provincesRes.data);

      if (provincesRes.data.code === 200) {
        const provinces = provincesRes.data.data;
        setProvinceList(['请选择省份', ...provinces]);
      }
    } catch (err) {
      console.error('加载数据失败:', err);
      setError('加载数据失败，请稍后重试');
    }
  };

  const searchByHerb = async () => {
    if (!herbName.trim()) {
      setError('请输入药材名称');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);

    try {
      const res = await Network.request({
        url: '/api/herbs/by-name',
        method: 'GET',
        data: { name: herbName },
      });

      console.log('药材查询响应:', res.data);

      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          setError('未找到相关药材');
        } else {
          setSearchResults(res.data.data);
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

  const searchByProvince = async () => {
    if (!selectedProvince || selectedProvince === '请选择省份') {
      setError('请选择省份');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);

    try {
      const params: any = { province: selectedProvince };
      if (city.trim()) {
        params.city = city.trim();
      }
      if (district.trim()) {
        params.district = district.trim();
      }

      const res = await Network.request({
        url: '/api/herbs/by-province',
        method: 'GET',
        data: params,
      });

      console.log('省份查询响应:', res.data);

      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          setError('该地区暂无道地药材数据');
        } else {
          setSearchResults(res.data.data);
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

  const handleProvinceChange = (e) => {
    const index = e.detail.value;
    setSelectedProvinceIndex(index);
    setSelectedProvince(provinceList[index]);
  };

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 标题栏 */}
      <View className="bg-gradient-to-r from-green-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-2xl font-bold text-center">
          全国道地药材目录
        </Text>
        <Text className="block text-green-100 text-sm text-center mt-2">
          数据来源于各省颁布的道地药材目录（定期更新）
        </Text>
      </View>

      {/* 搜索模式切换 */}
      <View className="mx-4 mt-4 bg-white rounded-xl p-2 flex shadow-sm">
        <View
          className={`flex-1 py-3 text-center rounded-lg transition-all ${
            searchMode === 'herb'
              ? 'bg-green-500 text-white'
              : 'text-gray-600'
          }`}
          onClick={() => setSearchMode('herb')}
        >
          <Text className="block text-base font-medium">药材查产地</Text>
        </View>
        <View
          className={`flex-1 py-3 text-center rounded-lg transition-all ${
            searchMode === 'province'
              ? 'bg-green-500 text-white'
              : 'text-gray-600'
          }`}
          onClick={() => setSearchMode('province')}
        >
          <Text className="block text-base font-medium">产地查药材</Text>
        </View>
      </View>

      {/* 搜索区域 */}
      <View className="mx-4 mt-4">
        {searchMode === 'herb' ? (
          <View className="bg-white rounded-xl p-4 shadow-sm">
            <View className="mb-4">
              <Text className="block text-gray-700 text-sm font-medium mb-2">
                输入药材名称
              </Text>
              <View className="bg-gray-50 rounded-lg px-4 py-3">
                <Input
                  className="w-full bg-transparent text-base outline-none"
                  placeholder="请输入药材名称，如：艾叶"
                  value={herbName}
                  onInput={(e) => setHerbName(e.detail.value)}
                />
              </View>
            </View>
            <View
              className="bg-green-500 text-white text-center py-3 rounded-lg"
              onClick={searchByHerb}
            >
              <Text className="block text-base font-medium">查询道地产区</Text>
            </View>
          </View>
        ) : (
          <View className="bg-white rounded-xl p-4 shadow-sm">
            <View className="mb-3">
              <Text className="block text-gray-700 text-sm font-medium mb-2">
                选择省份
              </Text>
              <View className="bg-gray-50 rounded-lg px-4 py-3">
                <Picker
                  mode="selector"
                  range={provinceList}
                  value={selectedProvinceIndex}
                  onChange={handleProvinceChange}
                >
                  <Text className={`text-base ${selectedProvince === '请选择省份' ? 'text-gray-400' : 'text-gray-700'}`}>
                    {selectedProvince || '请选择省份'}
                  </Text>
                </Picker>
              </View>
            </View>
            <View className="mb-3">
              <Text className="block text-gray-700 text-sm font-medium mb-2">
                地市（可选）
              </Text>
              <View className="bg-gray-50 rounded-lg px-4 py-3">
                <Input
                  className="w-full bg-transparent text-base outline-none"
                  placeholder="请输入地市名称，如：宜昌"
                  value={city}
                  onInput={(e) => setCity(e.detail.value)}
                />
              </View>
            </View>
            <View className="mb-4">
              <Text className="block text-gray-700 text-sm font-medium mb-2">
                县区（可选）
              </Text>
              <View className="bg-gray-50 rounded-lg px-4 py-3">
                <Input
                  className="w-full bg-transparent text-base outline-none"
                  placeholder="请输入县区名称，如：兴山"
                  value={district}
                  onInput={(e) => setDistrict(e.detail.value)}
                />
              </View>
            </View>
            <View
              className="bg-green-500 text-white text-center py-3 rounded-lg"
              onClick={searchByProvince}
            >
              <Text className="block text-base font-medium">查询道地药材</Text>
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
      {!loading && searchResults.length > 0 && (
        <View className="mx-4 mt-4">
          <Text className="block text-gray-700 text-base font-medium mb-3">
            查询结果（共 {searchResults.length} 条）
          </Text>
          {searchMode === 'herb' ? (
            // 药材查产地结果
            (searchResults as Herb[]).map((herb) => (
              <View key={herb.id} className="bg-white rounded-xl p-4 mb-3 shadow-sm">
                <View className="mb-3">
                  <Text className="block text-green-600 text-lg font-bold">
                    {herb.name}
                  </Text>
                  {herb.origin && (
                    <Text className="block text-gray-600 text-xs mt-1">
                      {herb.origin}
                    </Text>
                  )}
                </View>
                <View>
                  <Text className="block text-gray-700 text-sm font-medium mb-2">
                    道地产区：
                  </Text>
                  {herb.productions.map((production, index) => (
                    <View key={index} className="mb-2">
                      <Text className="block text-green-700 text-sm font-medium">
                        {production.province}
                      </Text>
                      <Text className="block text-gray-600 text-xs mt-1">
                        {production.productionArea}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))
          ) : (
            // 产地查药材结果
            (searchResults as HerbByProvince[]).map((herb) => (
              <View key={herb.id} className="bg-white rounded-xl p-4 mb-3 shadow-sm">
                <Text className="block text-green-600 text-lg font-bold">
                  {herb.name}
                </Text>
                {herb.origin && (
                  <Text className="block text-gray-600 text-xs mt-1">
                    {herb.origin}
                  </Text>
                )}
                <View className="mt-2">
                  <Text className="block text-gray-700 text-sm font-medium">
                    道地产区：{herb.province}
                  </Text>
                  <Text className="block text-gray-600 text-xs mt-1">
                    {herb.productionArea}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* 底部版权 */}
      <View className="mt-8 mb-6 px-4">
        <Text className="block text-center text-gray-400 text-xs">
          数据来源：各省行政主管部门最新公开发布数据
        </Text>
      </View>
    </View>
  );
};

export default IndexPage;
