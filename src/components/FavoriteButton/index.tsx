import { useState, useEffect } from 'react'
import { View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Network } from '@/network'
import { Star } from 'lucide-react-taro'
import './index.scss'

interface FavoriteButtonProps {
  itemType: 'herb' | 'xianxian' | 'gap' | 'collection' | 'pharmacopoeia' | 'trading' | 'policy' | 'expert' | 'opinion' | 'activity' | 'tech' | 'industry' | 'yaoxie'
  itemId: string
  itemData: any
  size?: 'small' | 'normal'
  onFavoriteChange?: (favorited: boolean) => void
}

export default function FavoriteButton({
  itemType,
  itemId,
  itemData,
  size = 'normal',
  onFavoriteChange
}: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(false)
  const [loading, setLoading] = useState(false)

  // 检查是否已收藏
  useEffect(() => {
    const checkFavorite = async () => {
      const token = Taro.getStorageSync('token')
      if (!token) return

      try {
        const res = await Network.request({
          url: '/api/favorites/check',
          method: 'GET',
          data: { itemType, itemId },
          header: {
            'Authorization': token
          }
        })
        if (res.data.code === 200) {
          setFavorited(res.data.data.favorited)
        }
      } catch (error) {
        console.error('检查收藏状态失败:', error)
      }
    }
    checkFavorite()
  }, [itemType, itemId])

  const handleToggleFavorite = async () => {
    const token = Taro.getStorageSync('token')
    if (!token) {
      Taro.showModal({
        title: '提示',
        content: '请先登录后再收藏',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            Taro.navigateTo({ url: '/pages/login/index' })
          }
        }
      })
      return
    }

    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/favorites/toggle',
        method: 'POST',
        data: { itemType, itemId, itemData },
        header: {
          'Authorization': token
        }
      })
      if (res.data.code === 200) {
        setFavorited(res.data.data.favorited)
        Taro.showToast({
          title: res.data.msg,
          icon: 'success',
          duration: 1500
        })
        onFavoriteChange?.(res.data.data.favorited)
      } else {
        Taro.showToast({ title: res.data.msg || '操作失败', icon: 'none' })
      }
    } catch (error) {
      console.error('收藏操作失败:', error)
      Taro.showToast({ title: '操作失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const iconSize = size === 'small' ? 18 : 24

  return (
    <View 
      className={`favorite-btn ${favorited ? 'favorited' : ''} ${loading ? 'loading' : ''}`}
      onClick={handleToggleFavorite}
    >
      <Star 
        size={iconSize}
        filled={favorited}
        color={favorited ? '#fbbf24' : '#d1d5db'}
        strokeWidth={1.5}
      />
    </View>
  )
}
