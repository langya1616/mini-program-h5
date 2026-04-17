import { useState } from 'react'
import { View } from '@tarojs/components'
import { Heart } from 'lucide-react-taro'

interface FavoriteButtonProps {
  itemType: string
  itemId: string
  itemData?: any
  size?: 'small' | 'medium' | 'large'
}

export default function FavoriteButton({ itemType: _itemType, itemId: _itemId, itemData: _itemData, size = 'small' }: FavoriteButtonProps) {
  const [isFavorite, setIsFavorite] = useState(false)

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite)
    // TODO: 实现收藏逻辑
  }

  const sizeClasses = {
    small: { padding: '8rpx', iconSize: 16 },
    medium: { padding: '12rpx', iconSize: 20 },
    large: { padding: '16rpx', iconSize: 24 }
  }

  const sizeConfig = sizeClasses[size]

  return (
    <View
      className={`favorite-button ${isFavorite ? 'favorited' : ''}`}
      onClick={toggleFavorite}
      style={{
        padding: sizeConfig.padding,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: '50%',
        cursor: 'pointer',
        transition: 'all 0.2s'
      }}
    >
      <Heart
        size={sizeConfig.iconSize}
        color={isFavorite ? '#ef4444' : '#9ca3af'}
        filled={isFavorite}
      />
    </View>
  )
}
