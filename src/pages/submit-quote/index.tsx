import { View, Text, ScrollView, Input, Textarea, Image } from '@tarojs/components'
import { useState, useEffect } from 'react'
import Taro, { useRouter } from '@tarojs/taro'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { chooseAndCompressImages } from '@/utils/imageCompress'
import './index.scss'

const SubmitQuotePage = () => {
  const router = useRouter()
  const { postId, herbName } = router.params

  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [photos, setPhotos] = useState<string[]>([])
  const [formData, setFormData] = useState({
    quote_price: '',
    quote_quantity: '',
    quote_unit: '公斤',
    contact_person: '',
    contact_phone: '',
    contact_wechat: '',
    description: ''
  })

  useEffect(() => {
    loadUserInfo()
  }, [])

  const loadUserInfo = async () => {
    try {
      const res = await Network.request({
        url: '/api/user/profile',
        method: 'GET'
      })

      if (res.data && res.data.code === 200 && res.data.data) {
        const user = res.data.data
        setFormData(prev => ({
          ...prev,
          contact_person: user.real_name || prev.contact_person,
          contact_phone: user.phone || prev.contact_phone
        }))
      }
    } catch (error) {
      console.error('load user info failed', error)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // 选择照片
  const handleChoosePhoto = async () => {
    if (photos.length >= 3) {
      Taro.showToast({ title: '最多上传3张照片', icon: 'none' })
      return
    }

    if (uploading) return

    try {
      setUploading(true)
      
      const results = await chooseAndCompressImages({
        count: 3 - photos.length,
        compressConfig: {
          maxSize: 1 * 1024 * 1024
        }
      })
      
      if (results.length === 0) {
        setUploading(false)
        return
      }

      const uploadedUrls: string[] = []

      for (const result of results) {
        try {
          const { tempFilePath } = result
          
          Taro.showLoading({ title: '上传中...' })
          
          const uploadRes = await Network.uploadFile({
            url: '/api/upload',
            filePath: tempFilePath,
            name: 'file'
          })

          let data
          if (typeof uploadRes.data === 'string') {
            data = JSON.parse(uploadRes.data)
          } else {
            data = uploadRes.data
          }

          if (data.code === 200 && data.data?.url) {
            uploadedUrls.push(data.data.url)
          } else {
            Taro.showToast({ title: '上传返回数据格式错误', icon: 'none' })
          }
        } catch (error) {
          console.error('上传失败:', error)
          Taro.showToast({ title: '上传失败，请重试', icon: 'none' })
        }
      }

      Taro.hideLoading()
      setPhotos(prev => [...prev, ...uploadedUrls])
    } catch (error) {
      console.error('选择照片失败:', error)
      const errorMessage = error instanceof Error ? error.message : '选择照片失败'
      Taro.showToast({ title: errorMessage, icon: 'none' })
    } finally {
      setUploading(false)
    }
  }

  // 删除照片
  const handleDeletePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index))
  }

  // 预览照片
  const handlePreviewPhoto = (index: number) => {
    Taro.previewImage({
      current: photos[index],
      urls: photos
    })
  }

  const handleSubmit = async () => {
    if (!formData.quote_price) {
      Taro.showToast({ title: '请填写报价', icon: 'none' })
      return
    }
    if (!formData.quote_quantity) {
      Taro.showToast({ title: '请填写可供货数量', icon: 'none' })
      return
    }
    if (!formData.contact_person) {
      Taro.showToast({ title: '请填写联系人', icon: 'none' })
      return
    }
    if (!formData.contact_phone) {
      Taro.showToast({ title: '请填写联系电话', icon: 'none' })
      return
    }

    const phoneReg = /^1[3-9]\d{9}$/
    if (!phoneReg.test(formData.contact_phone)) {
      Taro.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }

    // 检查登录状态
    const token = Taro.getStorageSync('token')
    if (!token) {
      Taro.showToast({ title: '请先登录', icon: 'none' })
      setTimeout(() => {
        Taro.navigateTo({ url: '/pages/login/index' })
      }, 1500)
      return
    }

    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/quotes/submit',
        method: 'POST',
        header: {
          'Authorization': token
        },
        data: {
          post_id: parseInt(postId || '0'),
          herb_name: herbName,
          specification: '',
          quote_price: parseFloat(formData.quote_price),
          quote_quantity: parseFloat(formData.quote_quantity),
          quote_unit: formData.quote_unit,
          contact_person: formData.contact_person,
          contact_phone: formData.contact_phone,
          contact_wechat: formData.contact_wechat,
          description: formData.description,
          photos: photos
        }
      })

      if (res.data && res.data.code === 200) {
        Taro.showToast({ title: '报价成功', icon: 'success' })
        setTimeout(() => {
          Taro.navigateBack()
        }, 1500)
      } else {
        Taro.showToast({ title: res.data?.msg || '报价失败', icon: 'none' })
      }
    } catch (error) {
      Taro.showToast({ title: '报价失败,请重试', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView className="submit-quote-page" scrollY>
      <BackButton />

      <View className="header-section">
        <Text className="header-title">提交报价</Text>
        <Text className="header-subtitle">为以下采购需求报价</Text>
      </View>

      <View className="form-section">
        <View className="section-title">报价信息</View>

        <View className="form-item">
          <Text className="form-label required">报价 - 元/公斤</Text>
          <View className="input-wrapper">
            <Input
              className="form-input"
              type="digit"
              placeholder="请输入您的报价"
              value={formData.quote_price}
              onInput={(e) => handleInputChange('quote_price', e.detail.value)}
            />
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label required">可供货数量</Text>
          <View className="input-row">
            <View className="input-wrapper flex-1">
              <Input
                className="form-input"
                type="digit"
                placeholder="请输入可供货数量"
                value={formData.quote_quantity}
                onInput={(e) => handleInputChange('quote_quantity', e.detail.value)}
              />
            </View>
            <View className="unit-wrapper">
              <Input
                className="form-input unit-input"
                placeholder="单位"
                value={formData.quote_unit}
                onInput={(e) => handleInputChange('quote_unit', e.detail.value)}
              />
            </View>
          </View>
        </View>

        {/* 照片上传 */}
        <View className="form-item">
          <Text className="form-label">产品照片 - 选填</Text>
          <Text className="form-hint">最多上传3张，展示您的产品实物</Text>
          <View className="photos-container">
            {photos.map((url, index) => (
              <View
                key={index}
                className="photo-item"
                onClick={() => handlePreviewPhoto(index)}
              >
                <Image
                  src={url}
                  className="photo-image"
                  mode="aspectFill"
                />
                <View
                  className="photo-delete"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDeletePhoto(index)
                  }}
                >
                  <Text className="delete-icon">×</Text>
                </View>
              </View>
            ))}
            {photos.length < 3 && (
              <View
                className="photo-add"
                onClick={handleChoosePhoto}
              >
                {uploading ? (
                  <Text className="add-text">上传中...</Text>
                ) : (
                  <Text className="add-icon">+</Text>
                )}
              </View>
            )}
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label required">联系人</Text>
          <View className="input-wrapper">
            <Input
              className="form-input"
              placeholder="请输入联系人姓名"
              value={formData.contact_person}
              onInput={(e) => handleInputChange('contact_person', e.detail.value)}
            />
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label required">联系电话</Text>
          <View className="input-wrapper">
            <Input
              className="form-input"
              type="number"
              placeholder="请输入联系电话"
              value={formData.contact_phone}
              onInput={(e) => handleInputChange('contact_phone', e.detail.value)}
            />
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label">微信号 - 选填</Text>
          <View className="input-wrapper">
            <Input
              className="form-input"
              placeholder="请输入微信号"
              value={formData.contact_wechat}
              onInput={(e) => handleInputChange('contact_wechat', e.detail.value)}
            />
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label">备注说明 - 选填</Text>
          <View className="textarea-wrapper">
            <Textarea
              className="form-textarea"
              placeholder="请输入货源说明,发货时间等补充信息"
              value={formData.description}
              onInput={(e) => handleInputChange('description', e.detail.value)}
              maxlength={500}
            />
          </View>
        </View>
      </View>

      <View className="submit-container">
        <View
          className={`submit-btn ${loading ? 'disabled' : ''}`}
          onClick={loading ? undefined : handleSubmit}
        >
          <Text className="submit-btn-text">{loading ? '提交中...' : '提交报价'}</Text>
        </View>
      </View>
    </ScrollView>
  )
}

export default SubmitQuotePage
