import { useState } from 'react'
import Taro from '@tarojs/taro'
import { View, Text, Textarea, Input } from '@tarojs/components'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

export default function SubmitSuggestionPage() {
  const [content, setContent] = useState('')
  const [link, setLink] = useState('')
  const [loading, setLoading] = useState(false)

  // 添加分享功能
  usePageShare({
    title: '留言建议 - 药通宝',
    path: '/pages/suggestions/submit/index'
  })

  const handleSubmit = async () => {
    if (!content.trim()) {
      Taro.showToast({ title: '请输入留言内容', icon: 'none' })
      return
    }

    if (content.length > 1000) {
      Taro.showToast({ title: '留言内容不能超过1000字', icon: 'none' })
      return
    }

    if (link && link.length > 500) {
      Taro.showToast({ title: '链接长度不能超过500字符', icon: 'none' })
      return
    }

    try {
      setLoading(true)
      const token = Taro.getStorageSync('token')

      const res = await Network.request({
        url: '/api/suggestions',
        method: 'POST',
        data: {
          content: content.trim(),
          link: link.trim() || undefined
        },
        header: {
          'Authorization': token
        }
      })

      console.log('提交建议响应:', res.data)

      if (res.data?.code === 200) {
        Taro.showToast({ title: '提交成功', icon: 'success' })
        setContent('')
        setLink('')
        setTimeout(() => {
          Taro.navigateBack()
        }, 1500)
      } else {
        Taro.showToast({ title: res.data?.msg || '提交失败', icon: 'none' })
      }
    } catch (error) {
      console.error('提交建议失败:', error)
      Taro.showToast({ title: '提交失败，请重试', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className="submit-suggestion-page">
      {/* 返回按钮 */}
      <BackButton />
      
      <View className="tips-card">
        <Text className="block text-gray-700 text-sm">
          欢迎您对本小程序的功能完善、信息提供等方面建言献策，您的建议将直接发送给系统管理员。
        </Text>
      </View>

      <View className="form-section">
        <View className="form-label">
          <Text className="block text-gray-800 text-base font-medium">留言内容</Text>
          <Text className="text-red-500">*</Text>
        </View>
        <View className="textarea-wrapper">
          <Textarea
            className="textarea"
            placeholder="请输入您的建议或留言..."
            value={content}
            onInput={(e) => setContent(e.detail.value)}
            maxlength={1000}
            autoHeight
          />
        </View>
        <Text className="char-count">{content.length}/1000</Text>
      </View>

      <View className="form-section">
        <View className="form-label">
          <Text className="block text-gray-800 text-base font-medium">相关链接</Text>
          <Text className="text-gray-400 text-xs">（选填）</Text>
        </View>
        <View className="input-wrapper">
          <Input
            className="input"
            placeholder="如有相关链接可在此填写"
            value={link}
            onInput={(e) => setLink(e.detail.value)}
            maxlength={500}
          />
        </View>
      </View>

      <View className="submit-btn-wrapper">
        <View
          className={`submit-btn ${loading ? 'loading' : ''}`}
          onClick={handleSubmit}
        >
          <Text className="block text-white text-base font-medium">
            {loading ? '提交中...' : '提交留言'}
          </Text>
        </View>
      </View>
    </View>
  )
}
