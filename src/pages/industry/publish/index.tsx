import { useState, useEffect } from 'react'
import { View, Text, Textarea, Input, Picker, Image } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import { chooseAndCompressImages } from '@/utils/imageCompress'
import './index.scss'

// 产业链分类
const categoryOptions = [
  { key: 'seed', label: '种子种苗' },
  { key: 'fertilizer', label: '肥料农药' },
  { key: 'machinery', label: '病虫草害' },
  { key: 'testing', label: '检验检测' },
  { key: 'service', label: '技术服务' },
  { key: 'tech', label: '土地厂房' },
  { key: 'equipment', label: '机械设备' }
]

export default function PublishIndustryPage() {
  const router = useRouter()
  const [editId, setEditId] = useState<string>('')
  const [formData, setFormData] = useState({
    category: '',
    title: '',
    content: '',
    contactName: '',
    contactPhone: '',
    companyName: '',
    photoUrl: ''
  })
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  // 添加分享功能
  usePageShare({
    title: editId ? '编辑对接信息 - 药通宝' : '发布对接信息 - 药通宝',
    path: '/pages/industry/publish/index'
  })

  useEffect(() => {
    // 检查是否是编辑模式
    const { id, category, title, content, contactName, contactPhone, companyName, photoUrl } = router.params
    
    if (id) {
      setEditId(id)
      setFormData({
        category: category || '',
        title: title ? decodeURIComponent(title) : '',
        content: content ? decodeURIComponent(content) : '',
        contactName: contactName ? decodeURIComponent(contactName) : '',
        contactPhone: contactPhone || '',
        companyName: companyName ? decodeURIComponent(companyName) : '',
        photoUrl: photoUrl ? decodeURIComponent(photoUrl) : ''
      })
      // 动态设置页面标题
      Taro.setNavigationBarTitle({ title: '编辑对接信息' })
    } else {
      Taro.setNavigationBarTitle({ title: '发布对接信息' })
    }
  }, [router.params])

  const handleCategoryChange = (e: any) => {
    const index = e.detail.value
    setFormData({ ...formData, category: categoryOptions[index].key })
  }

  const handleSubmit = async () => {
    // 表单验证
    if (!formData.category) {
      Taro.showToast({ title: '请选择分类', icon: 'none' })
      return
    }
    if (!formData.title.trim()) {
      Taro.showToast({ title: '请输入标题', icon: 'none' })
      return
    }
    if (!formData.content.trim()) {
      Taro.showToast({ title: '请输入内容', icon: 'none' })
      return
    }
    if (!formData.contactName.trim()) {
      Taro.showToast({ title: '请输入联系人', icon: 'none' })
      return
    }
    if (!formData.contactPhone.trim()) {
      Taro.showToast({ title: '请输入联系电话', icon: 'none' })
      return
    }

    const phoneReg = /^1[3-9]\d{9}$/
    if (!phoneReg.test(formData.contactPhone.trim())) {
      Taro.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }

    try {
      setLoading(true)
      const token = Taro.getStorageSync('token')

      // 判断是编辑还是新建
      if (editId) {
        // 编辑模式 - PUT 请求
        const res = await Network.request({
          url: `/api/industry/posts/${editId}`,
          method: 'PUT',
          data: formData,
          header: {
            'Authorization': token
          }
        })

        if (res.data?.code === 200) {
          Taro.showToast({ title: '修改成功', icon: 'success' })
          setTimeout(() => {
            Taro.navigateBack()
          }, 1500)
        } else {
          Taro.showToast({ title: res.data?.msg || '修改失败', icon: 'none' })
        }
      } else {
        // 新建模式 - POST 请求
        const res = await Network.request({
          url: '/api/industry/posts',
          method: 'POST',
          data: formData,
          header: {
            'Authorization': token
          }
        })

        if (res.data?.code === 200) {
          Taro.showToast({ title: '发布成功', icon: 'success' })
          setTimeout(() => {
            Taro.navigateBack()
          }, 1500)
        } else {
          Taro.showToast({ title: res.data?.msg || '发布失败', icon: 'none' })
        }
      }
    } catch (error) {
      console.error('操作失败:', error)
      Taro.showToast({ title: '操作失败，请重试', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const getCategoryIndex = () => {
    const index = categoryOptions.findIndex(c => c.key === formData.category)
    return index >= 0 ? index : 0
  }

  // 选择并上传照片（自动压缩至1MB以内）
  const handleChoosePhoto = async () => {
    if (uploading) return
    
    try {
      setUploading(true)
      
      // 使用压缩工具选择并压缩图片
      const results = await chooseAndCompressImages({
        count: 1,
        compressConfig: {
          maxSize: 1 * 1024 * 1024 // 压缩至1MB以内
        }
      })
      
      if (results.length === 0) {
        setUploading(false)
        return
      }
      
      const { tempFilePath, size, originalSize, compressed } = results[0]
      const sizeMB = (size / 1024 / 1024).toFixed(2)
      const originalMB = (originalSize / 1024 / 1024).toFixed(2)
      
      console.log(`[handleChoosePhoto] 原始大小: ${originalMB}MB, 压缩后: ${sizeMB}MB, 已压缩: ${compressed}`)
      
      Taro.showToast({ title: '上传中...', icon: 'loading' })
      
      const uploadRes = await Network.uploadFile({
        url: '/api/upload',
        filePath: tempFilePath,
        name: 'file'
      })

      // 解析返回数据
      const resData = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data

      if (resData?.code === 200 && resData?.data?.url) {
        setFormData({ ...formData, photoUrl: resData.data.url })
        Taro.showToast({ title: '上传成功', icon: 'success' })
      } else {
        Taro.showToast({ title: '上传失败', icon: 'none' })
      }
    } catch (error) {
      console.error('选择照片失败:', error)
      const errorMessage = error instanceof Error ? error.message : '选择照片失败'
      Taro.showToast({ title: errorMessage, icon: 'none' })
    } finally {
      setUploading(false)
    }
  }

  // 删除照片
  const handleRemovePhoto = () => {
    setFormData({ ...formData, photoUrl: '' })
  }

  return (
    <View className="publish-page">
      <BackButton />
      
      {/* 头部 */}
      <View className="header-section">
        <Text className="header-title">{editId ? '编辑对接信息' : '发布对接信息'}</Text>
        <Text className="header-subtitle">{editId ? '修改您的合作需求' : '发布您的产业合作需求'}</Text>
      </View>

      <View className="form-container">
        {/* 分类选择 */}
        <View className="form-group">
          <Text className="form-label">
            分类 <Text className="required">*</Text>
          </Text>
          <Picker
            mode="selector"
            range={categoryOptions}
            rangeKey="label"
            value={getCategoryIndex()}
            onChange={handleCategoryChange}
          >
            <View className="picker-wrapper">
              <Text className={formData.category ? 'picker-text' : 'picker-text placeholder'}>
                {formData.category ? categoryOptions.find(c => c.key === formData.category)?.label : '请选择分类'}
              </Text>
              <Text className="picker-arrow">▼</Text>
            </View>
          </Picker>
        </View>

        {/* 标题 */}
        <View className="form-group">
          <Text className="form-label">
            标题 <Text className="required">*</Text>
          </Text>
          <View className="input-wrapper">
            <Input
              className="input"
              placeholder="请输入标题"
              value={formData.title}
              onInput={(e) => setFormData({ ...formData, title: e.detail.value })}
              maxlength={50}
            />
          </View>
        </View>

        {/* 内容 */}
        <View className="form-group">
          <Text className="form-label">
            详细内容 <Text className="required">*</Text>
          </Text>
          <View className="textarea-wrapper">
            <Textarea
              className="textarea"
              placeholder="请详细描述您的合作需求、产品信息、服务内容等..."
              value={formData.content}
              onInput={(e) => setFormData({ ...formData, content: e.detail.value })}
              maxlength={500}
            />
          </View>
        </View>

        {/* 公司名称 */}
        <View className="form-group">
          <Text className="form-label">公司名称</Text>
          <View className="input-wrapper">
            <Input
              className="input"
              placeholder="请输入公司名称（选填）"
              value={formData.companyName}
              onInput={(e) => setFormData({ ...formData, companyName: e.detail.value })}
            />
          </View>
        </View>

        {/* 联系人 */}
        <View className="form-group">
          <Text className="form-label">
            联系人 <Text className="required">*</Text>
          </Text>
          <View className="input-wrapper">
            <Input
              className="input"
              placeholder="请输入联系人姓名"
              value={formData.contactName}
              onInput={(e) => setFormData({ ...formData, contactName: e.detail.value })}
            />
          </View>
        </View>

        {/* 联系电话 */}
        <View className="form-group">
          <Text className="form-label">
            联系电话 <Text className="required">*</Text>
          </Text>
          <View className="input-wrapper">
            <Input
              className="input"
              type="number"
              placeholder="请输入联系电话"
              value={formData.contactPhone}
              onInput={(e) => setFormData({ ...formData, contactPhone: e.detail.value })}
              maxlength={11}
            />
          </View>
        </View>

        {/* 照片上传 */}
        <View className="form-group">
          <Text className="form-label">照片</Text>
          <View className="photo-upload-section">
            {formData.photoUrl ? (
              <View className="photo-preview">
                <Image 
                  className="preview-image" 
                  src={formData.photoUrl} 
                  mode="aspectFill"
                />
                <View className="remove-btn" onClick={handleRemovePhoto}>
                  <Text className="remove-icon">×</Text>
                </View>
              </View>
            ) : (
              <View 
                className={`photo-upload-btn ${uploading ? 'uploading' : ''}`}
                onClick={uploading ? undefined : handleChoosePhoto}
              >
                <Text className="upload-icon">📷</Text>
                <Text className="upload-text">{uploading ? '上传中...' : '添加照片'}</Text>
              </View>
            )}
          </View>
        </View>

        {/* 提交按钮 */}
        <View
          className={`submit-btn ${loading ? 'loading' : ''}`}
          onClick={handleSubmit}
        >
          <Text className="submit-text">{loading ? '发布中...' : '发布信息'}</Text>
        </View>
      </View>
    </View>
  )
}
