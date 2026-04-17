import { View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { ArrowLeft } from 'lucide-react-taro'
import './index.scss'

interface BackButtonProps {
  /** 自定义样式类名 */
  className?: string
  /** 返回按钮背景色，默认白色 */
  bgColor?: string
  /** 返回按钮图标颜色，默认深灰色 */
  iconColor?: string
}

/**
 * 通用返回按钮组件
 * 用于二级、三级等下级页面左上角返回
 */
export default function BackButton({ 
  className = '', 
  bgColor = '#ffffff',
  iconColor = '#374151'
}: BackButtonProps) {
  const handleBack = () => {
    const pages = Taro.getCurrentPages()
    
    // 如果有上一页，返回上一页
    if (pages.length > 1) {
      Taro.navigateBack()
    } else {
      // 如果是第一个页面，跳转到首页
      Taro.switchTab({
        url: '/pages/index/index'
      })
    }
  }

  return (
    <View 
      className={`back-btn ${className}`} 
      style={{ backgroundColor: bgColor }}
      onClick={handleBack}
    >
      <ArrowLeft size={22} color={iconColor} />
    </View>
  )
}
