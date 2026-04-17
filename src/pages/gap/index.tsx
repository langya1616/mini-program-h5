import { View, Text, Input } from '@tarojs/components';
import { useState } from 'react';
import { Network } from '@/network';
import BackButton from '@/components/BackButton';
import { usePageShare } from '@/hooks/usePageShare'
import './index.css';

type SearchMode = 'herb' | 'province';

type GapBase = {
  id: number;
  companyName: string;           // 被检查主体（药企）
  herbName: string;              // 中药材品种
  originOrBatch?: string;        // 基原或批号
  medicineVariety?: string;      // 中药品种
  supplierName: string;          // 中药材生产企业/中药材供应商
  baseArea?: number;             // 基地面积 (亩)
  baseAddress: string;           // 基地地址
  yieldAmount?: string;          // 年产量 (吨)
  inspectionResult: string;      // 检查结果
  noticeTime?: string;           // 公示时间
  announceTime?: string;         // 公布时间
  inspectionBureau?: string;     // 检查局/备注
};

const GapPage = () => {
  const [searchMode, setSearchMode] = useState<SearchMode>('herb');
  const [herbName, setHerbName] = useState('');
  const [provinceName, setProvinceName] = useState('');
  const [searchResults, setSearchResults] = useState<GapBase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 添加分享功能
  usePageShare({
    title: 'GAP基地查询 - 药通宝',
    path: '/pages/gap/index'
  })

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
        url: '/api/gap/by-herb',
        method: 'GET',
        data: { herbName: herbName.trim() },
      });

      console.log('GAP基地药材查询响应:', res.data);

      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          setError('未找到相关GAP基地');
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
    if (!provinceName.trim()) {
      setError('请输入省份名称');
      return;
    }

    setLoading(true);
    setError('');
    setSearchResults([]);

    try {
      const res = await Network.request({
        url: '/api/gap/by-province',
        method: 'GET',
        data: { province: provinceName.trim() },
      });

      console.log('GAP基地省份查询响应:', res.data);

      if (res.data.code === 200) {
        if (res.data.data.length === 0) {
          setError('未找到相关GAP基地');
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

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 返回按钮 */}
      <BackButton />
      
      {/* 标题栏 */}
      <View className="bg-gradient-to-r from-green-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-2xl font-bold text-center">
          GAP基地目录
        </Text>
        <Text className="block text-green-100 text-sm text-center mt-2">
          查询中药材GAP基地信息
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
          <Text className="block text-base font-medium">药材查基地</Text>
        </View>
        <View
          className={`flex-1 py-3 text-center rounded-lg transition-all ${
            searchMode === 'province'
              ? 'bg-green-500 text-white'
              : 'text-gray-600'
          }`}
          onClick={() => setSearchMode('province')}
        >
          <Text className="block text-base font-medium">省份查基地</Text>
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
                  placeholder="请输入药材名称，如：金银花"
                  value={herbName}
                  onInput={(e) => setHerbName(e.detail.value)}
                />
              </View>
            </View>
            <View
              className="bg-green-500 text-white text-center py-3 rounded-lg"
              onClick={searchByHerb}
            >
              <Text className="block text-base font-medium">查询GAP基地</Text>
            </View>
          </View>
        ) : (
          <View className="bg-white rounded-xl p-4 shadow-sm">
            <View className="mb-4">
              <Text className="block text-gray-700 text-sm font-medium mb-2">
                输入省份名称
              </Text>
              <View className="bg-gray-50 rounded-lg px-4 py-3">
                <Input
                  className="w-full bg-transparent text-base outline-none"
                  placeholder="请输入省份名称，如：山东省"
                  value={provinceName}
                  onInput={(e) => setProvinceName(e.detail.value)}
                />
              </View>
            </View>
            <View
              className="bg-green-500 text-white text-center py-3 rounded-lg"
              onClick={searchByProvince}
            >
              <Text className="block text-base font-medium">查询GAP基地</Text>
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

      {/* 搜索结果列表 */}
      {searchResults.length > 0 && (
        <View className="px-4 pt-4 pb-8">
          <View className="mb-4 flex items-center">
            <View className="w-1 h-4 bg-green-500 rounded-full mr-2" />
            <Text className="block text-gray-700 text-base font-medium">
              查询结果
            </Text>
            <View className="ml-2 bg-green-100 px-2 py-1 rounded-full">
              <Text className="block text-green-600 text-xs">
                {searchResults.length} 个基地
              </Text>
            </View>
          </View>

          {searchResults.map((item, index) => (
            <View key={item.id} className="mb-10">
              <View className="bg-white rounded-2xl p-5 gap-card">
                {/* 卡片头部：序号 + 中药材品种 + 检查结果 */}
                <View className="flex items-center mb-4 pb-3 border-b border-gray-100">
                  <View 
                    className="w-7 h-7 rounded-full flex items-center justify-center mr-3"
                    style={{ backgroundColor: '#f0fdf4' }}
                  >
                    <Text className="block text-green-600 text-sm font-bold">{index + 1}</Text>
                  </View>
                  {item.herbName && (
                    <View className="flex-1">
                      <Text className="block text-gray-800 text-lg font-bold">
                        {item.herbName}
                      </Text>
                    </View>
                  )}
                  {item.inspectionResult && (
                    <View 
                      className={`px-3 py-1 rounded-full ${
                        item.inspectionResult === '符合要求' 
                          ? 'bg-green-100' 
                          : 'bg-orange-100'
                      }`}
                    >
                      <Text 
                        className={`block text-xs font-medium ${
                          item.inspectionResult === '符合要求' 
                            ? 'text-green-600' 
                            : 'text-orange-600'
                        }`}
                      >
                        {item.inspectionResult}
                      </Text>
                    </View>
                  )}
                </View>

                {/* 卡片内容区域 - 按指定字段顺序展示 */}
                <View className="gap-info-list">
                  {/* 1. 被检查主体（药企） */}
                  {item.companyName && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">被检查主体（药企）</Text>
                      <Text className="gap-info-value font-medium">{item.companyName}</Text>
                    </View>
                  )}

                  {/* 2. 中药材品种 - 已在头部显示，这里跳过 */}

                  {/* 3. 基原或批号 */}
                  {item.originOrBatch && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">基原或批号</Text>
                      <Text className="gap-info-value">{item.originOrBatch}</Text>
                    </View>
                  )}

                  {/* 4. 中药品种 */}
                  {item.medicineVariety && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">中药品种</Text>
                      <Text className="gap-info-value">{item.medicineVariety}</Text>
                    </View>
                  )}

                  {/* 5. 中药材生产企业/中药材供应商 */}
                  {item.supplierName && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">中药材生产企业/中药材供应商</Text>
                      <Text className="gap-info-value">{item.supplierName}</Text>
                    </View>
                  )}

                  {/* 6. 基地面积 ( 亩 ) */}
                  {item.baseArea && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">基地面积 ( 亩 )</Text>
                      <Text className="gap-info-value">{item.baseArea} 亩</Text>
                    </View>
                  )}

                  {/* 7. 基地地址 */}
                  {item.baseAddress && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">基地地址</Text>
                      <Text className="gap-info-value leading-relaxed">{item.baseAddress}</Text>
                    </View>
                  )}

                  {/* 7. 年产量 ( 吨 ) */}
                  {item.yieldAmount && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">年产量 ( 吨 )</Text>
                      <Text className="gap-info-value">{item.yieldAmount}</Text>
                    </View>
                  )}

                  {/* 8. 检查结果 - 已在头部显示，这里跳过 */}

                  {/* 9. 公示时间 */}
                  {item.noticeTime && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">公示时间</Text>
                      <Text className="gap-info-value">{item.noticeTime}</Text>
                    </View>
                  )}

                  {/* 10. 公布时间 */}
                  {item.announceTime && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">公布时间</Text>
                      <Text className="gap-info-value">{item.announceTime}</Text>
                    </View>
                  )}

                  {/* 11. 检查局/备注 */}
                  {item.inspectionBureau && (
                    <View className="gap-info-row">
                      <Text className="gap-info-label">检查局/备注</Text>
                      <Text className="gap-info-value">{item.inspectionBureau}</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* 数据来源 */}
      <View className="mx-4 mb-4 mt-8">
        <Text className="block text-gray-400 text-xs text-center">
          数据来源：各省行政主管部门最新公开发布数据
        </Text>
      </View>
    </View>
  );
};

export default GapPage;
