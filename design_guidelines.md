# 道地药材小程序设计规范

## 品牌定位

- **应用类型**：中药材行业数据查询工具
- **设计风格**：简洁、专业、可信
- **目标用户**：中药材从业者、采购商、种植户、研究人员

## 配色方案

### 主色板

- **主色**：`#16a34a` (green-600) - 绿色，代表中药材的自然属性
- **主色深**：`#15803d` (green-700) - 深绿色，用于渐变和强调
- **主色浅**：`#22c55e` (green-500) - 浅绿色，用于次要元素
- **主色背景**：`#f0fdf4` (green-50) - 最浅绿色，用于背景

### 中性色

- **文字主色**：`#1f2937` (gray-800) - 主要文字
- **文字次色**：`#374151` (gray-700) - 次要文字
- **文字辅助**：`#6b7280` (gray-500) - 辅助说明
- **文字禁用**：`#9ca3af` (gray-400) - 禁用状态
- **分割线**：`#e5e7eb` (gray-200)
- **背景色**：`#f5f5f5` / `#f8f9fa`

### 语义色

- **成功**：`#16a34a` (green-600)
- **警告**：`#f59e0b` (amber-500)
- **错误**：`#ef4444` (red-500)
- **信息**：`#3b82f6` (blue-500)

## 字体规范

### 字体大小（统一使用 rpx）

- **H1 大标题**：`48rpx` - 页面主标题
- **H2 中标题**：`36rpx` - 卡片标题、重要信息
- **H3 小标题**：`32rpx` - 标签、副标题
- **正文**：`28rpx` - 内容文字
- **辅助文字**：`24rpx` - 说明文字
- **最小文字**：`20rpx` - 标签角标

### 字体粗细

- **Regular**：`400` - 正文
- **Medium**：`500` - 标签、副标题
- **Semibold**：`600` - 标题
- **Bold**：`700` - 强调标题

## 间距系统

### 页面间距

- **页面左右边距**：`32rpx`
- **页面上下边距**：`32rpx`
- **底部安全区**：`120rpx`（避开 TabBar）

### 卡片间距

- **卡片内边距**：`32rpx`
- **卡片圆角**：`24rpx`
- **卡片阴影**：`0 2rpx 8rpx rgba(0, 0, 0, 0.05)`

### 元素间距

- **元素间距（大）**：`24rpx`
- **元素间距（中）**：`16rpx`
- **元素间距（小）**：`8rpx`
- **表单项间距**：`32rpx`

## 组件规范

### 按钮

**主按钮**：
```tsx
import { Button } from '@/components/ui/button'

<Button className="bg-green-600 text-white rounded-2xl h-24">
  <Text className="text-lg font-medium">主要按钮</Text>
</Button>
```

**次按钮**：
```tsx
<Button className="bg-gray-100 text-gray-700 rounded-2xl h-20">
  <Text className="text-base font-medium">次要按钮</Text>
</Button>
```

**禁用状态**：
```tsx
<Button className="bg-gray-300 text-gray-500 rounded-2xl h-20" disabled>
  <Text className="text-base">禁用按钮</Text>
</Button>
```

### 卡片

**基础卡片**：
```tsx
import { Card } from '@/components/ui/card'

<Card className="bg-white rounded-3xl p-8 shadow-sm">
  {/* 内容 */}
</Card>
```

### 输入框

**基础输入框**：
```tsx
<View className="bg-gray-50 rounded-2xl px-4 py-3">
  <Input 
    className="w-full bg-transparent text-lg" 
    placeholder="请输入内容"
    placeholderClassName="text-gray-400"
  />
</View>
```

### 标签

**状态标签**：
```tsx
<Text className="px-3 py-1 rounded-full text-sm bg-green-50 text-green-700 border border-green-200">
  审核通过
</Text>
```

### 空状态

**空状态组件**：
```tsx
<View className="flex flex-col items-center justify-center py-20">
  <Text className="text-gray-400 text-lg">暂无数据</Text>
</View>
```

## 导航结构

### TabBar 配置

```typescript
// app.config.ts
tabBar: {
  color: '#9ca3af',
  selectedColor: '#16a34a',
  backgroundColor: '#ffffff',
  borderStyle: 'black',
  list: [
    {
      pagePath: 'pages/index/index',
      text: '查询',
      iconPath: './assets/tabbar/search.png',
      selectedIconPath: './assets/tabbar/search-active.png',
    },
    {
      pagePath: 'pages/trading/index',
      text: '采销',
      iconPath: './assets/tabbar/shopping-bag.png',
      selectedIconPath: './assets/tabbar/shopping-bag-active.png',
    },
    {
      pagePath: 'pages/knowledge/index',
      text: '知识库',
      iconPath: './assets/tabbar/book-open.png',
      selectedIconPath: './assets/tabbar/book-open-active.png',
    },
    {
      pagePath: 'pages/profile/index',
      text: '我的',
      iconPath: './assets/tabbar/user.png',
      selectedIconPath: './assets/tabbar/user-active.png',
    }
  ]
}
```

### 页面跳转规范

- **TabBar 页面跳转**：使用 `Taro.switchTab()`
- **普通页面跳转**：使用 `Taro.navigateTo()`
- **返回上一页**：使用 `Taro.navigateBack()`

## 页面标题栏规范

### 标题栏样式

- **背景色**：主色渐变 `linear-gradient(135deg, #16a34a 0%, #15803d 100%)`
- **标题字号**：`48rpx`（H1 大标题）
- **标题颜色**：`#ffffff`
- **副标题字号**：`24rpx`
- **副标题颜色**：`rgba(255, 255, 255, 0.8)`

### 标题栏内边距

- **上下内边距**：`48rpx`
- **左右内边距**：`32rpx`

## 小程序约束

### 包体积限制

- 主包限制：2MB
- 分包限制：20MB
- 优化策略：使用对象存储托管图片，按需加载

### 图片策略

- 使用真实可访问的图片链接
- 优先使用对象存储服务
- 禁止使用占位符或不存在的链接

### 性能优化

- 使用虚拟列表渲染长列表
- 图片懒加载
- 避免频繁的 setData 调用
- 合理使用 shouldComponentUpdate

## 跨端兼容性

### 单位规范

- **统一使用 `rpx`**：适配不同屏幕尺寸
- **禁止使用 `px`**：会导致不同设备显示不一致
- **Tailwind 类名**：使用预设类名，不要手写 px 值

### 平台检测

```tsx
import Taro from '@tarojs/taro'

const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP
```

### H5 降级

- 对于小程序特有功能（如相机、录音），提供 H5 降级提示
- 使用条件渲染区分平台
