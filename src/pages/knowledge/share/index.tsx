import { useState } from 'react'
import { View, Text, Textarea, Input, Radio, RadioGroup } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

// 允许上传的文件类型
const ALLOWED_TYPES = [
  { ext: 'pdf', name: 'PDF文档', mime: 'application/pdf' },
  { ext: 'doc', name: 'Word文档', mime: 'application/msword' },
  { ext: 'docx', name: 'Word文档', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  { ext: 'ppt', name: 'PPT演示', mime: 'application/vnd.ms-powerpoint' },
  { ext: 'pptx', name: 'PPT演示', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }
]

// 最大文件大小：20MB
const MAX_FILE_SIZE = 20 * 1024 * 1024

export default function ShareBuildPage() {
  const [submitType, setSubmitType] = useState<'file' | 'link'>('file')
  const [targetCategory, setTargetCategory] = useState<'courseware' | 'tech'>('courseware')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [fileName, setFileName] = useState('')
  const [fileUrl, setFileUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  // 添加分享功能
  usePageShare({
    title: '分享共建 - 药通宝',
    path: '/pages/knowledge/share/index'
  })

  // 选择并上传文件
  const handleChooseFile = async () => {
    try {
      const res = await Taro.chooseMessageFile({
        count: 1,
        type: 'file',
        extension: ALLOWED_TYPES.map(t => t.ext)
      })

      if (res.tempFiles && res.tempFiles.length > 0) {
        const file = res.tempFiles[0]
        
        // 检查文件大小
        if (file.size > MAX_FILE_SIZE) {
          Taro.showToast({ title: '文件不能超过20MB', icon: 'none' })
          return
        }

        setUploading(true)
        Taro.showToast({ title: '上传中...', icon: 'loading' })

        const uploadRes = await Network.uploadFile({
          url: '/api/upload',
          filePath: file.path,
          name: 'file'
        })

        const resData = typeof uploadRes.data === 'string' ? JSON.parse(uploadRes.data) : uploadRes.data

        if (resData?.code === 200 && resData?.data?.url) {
          setFileName(file.name)
          setFileUrl(resData.data.url)
          Taro.showToast({ title: '上传成功', icon: 'success' })
        } else {
          Taro.showToast({ title: '上传失败', icon: 'none' })
        }
      }
    } catch (error) {
      console.error('选择文件失败:', error)
      Taro.showToast({ title: '选择文件失败', icon: 'none' })
    } finally {
      setUploading(false)
    }
  }

  // 提交表单
  const handleSubmit = async () => {
    // 表单验证
    if (!title.trim()) {
      Taro.showToast({ title: '请输入标题', icon: 'none' })
      return
    }

    if (!description.trim()) {
      Taro.showToast({ title: '请输入描述', icon: 'none' })
      return
    }

    if (submitType === 'file' && !fileUrl) {
      Taro.showToast({ title: '请上传文件', icon: 'none' })
      return
    }

    if (submitType === 'link' && !linkUrl.trim()) {
      Taro.showToast({ title: '请输入链接地址', icon: 'none' })
      return
    }

    // 验证链接格式
    if (submitType === 'link') {
      const urlPattern = /^https?:\/\/.+/
      if (!urlPattern.test(linkUrl.trim())) {
        Taro.showToast({ title: '请输入有效的链接地址', icon: 'none' })
        return
      }
    }

    try {
      setLoading(true)
      const token = Taro.getStorageSync('token')

      const res = await Network.request({
        url: '/api/knowledge/share',
        method: 'POST',
        data: {
          type: submitType,
          category: targetCategory,
          title: title.trim(),
          description: description.trim(),
          linkUrl: submitType === 'link' ? linkUrl.trim() : '',
          fileName: submitType === 'file' ? fileName : '',
          fileUrl: submitType === 'file' ? fileUrl : ''
        },
        header: {
          'authorization': token
        }
      })

      if (res.data?.code === 200) {
        Taro.showToast({ title: '提交成功，等待审核', icon: 'success' })
        setTimeout(() => Taro.navigateBack(), 1500)
      } else {
        Taro.showToast({ title: res.data?.msg || '提交失败', icon: 'none' })
      }
    } catch (error) {
      console.error('提交失败:', error)
      Taro.showToast({ title: '提交失败，请重试', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <View className="share-build-page">
      <BackButton />
      
      {/* 头部 */}
      <View className="bg-gradient-to-r from-teal-600 to-green-500 px-4 py-6">
        <Text className="block text-white text-xl font-bold text-center">
          分享共建
        </Text>
        <Text className="block text-teal-100 text-sm text-center mt-1">
          分享优质资源，共建知识平台
        </Text>
      </View>

      <View className="form-container">
        {/* 目标板块 */}
        <View className="form-group">
          <Text className="form-label">上传到 <Text className="required">*</Text></Text>
          <RadioGroup className="radio-group" onChange={(e) => setTargetCategory(e.detail.value as 'courseware' | 'tech')}>
            <View className="radio-item">
              <Radio value="courseware" checked={targetCategory === 'courseware'} color="#10b981" />
              <Text className="radio-label">专家授课 - 课件分享</Text>
            </View>
            <View className="radio-item">
              <Radio value="tech" checked={targetCategory === 'tech'} color="#10b981" />
              <Text className="radio-label">技术资料</Text>
            </View>
          </RadioGroup>
        </View>

        {/* 提交方式 */}
        <View className="form-group">
          <Text className="form-label">提交方式 <Text className="required">*</Text></Text>
          <RadioGroup className="radio-group" onChange={(e) => setSubmitType(e.detail.value as 'file' | 'link')}>
            <View className="radio-item">
              <Radio value="file" checked={submitType === 'file'} color="#10b981" />
              <Text className="radio-label">上传文件</Text>
            </View>
            <View className="radio-item">
              <Radio value="link" checked={submitType === 'link'} color="#10b981" />
              <Text className="radio-label">提供链接</Text>
            </View>
          </RadioGroup>
        </View>

        {/* 文件上传 */}
        {submitType === 'file' && (
          <View className="form-group">
            <Text className="form-label">文件 <Text className="required">*</Text></Text>
            <View 
              className={`upload-area ${uploading ? 'uploading' : ''}`}
              onClick={uploading ? undefined : handleChooseFile}
            >
              {uploading ? (
                <View className="upload-placeholder">
                  <Text className="upload-icon">⏳</Text>
                  <Text className="upload-text">上传中，请稍候...</Text>
                </View>
              ) : fileName ? (
                <View className="file-info">
                  <Text className="file-icon">📄</Text>
                  <Text className="file-name">{fileName}</Text>
                  <Text className="change-text">点击更换</Text>
                </View>
              ) : (
                <View className="upload-placeholder">
                  <Text className="upload-icon">📁</Text>
                  <Text className="upload-text">点击上传文件</Text>
                  <Text className="upload-hint">支持 PDF、Word、PPT 格式，单个文件不超过20MB</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* 链接输入 */}
        {submitType === 'link' && (
          <View className="form-group">
            <Text className="form-label">链接地址 <Text className="required">*</Text></Text>
            <View className="input-wrapper">
              <Input
                className="input"
                placeholder="请输入查看或下载链接"
                value={linkUrl}
                onInput={(e) => setLinkUrl(e.detail.value)}
              />
            </View>
            <Text className="input-hint">请提供可直接访问或下载的链接地址</Text>
          </View>
        )}

        {/* 标题 */}
        <View className="form-group">
          <Text className="form-label">标题 <Text className="required">*</Text></Text>
          <View className="input-wrapper">
            <Input
              className="input"
              placeholder="请输入资源标题"
              value={title}
              onInput={(e) => setTitle(e.detail.value)}
              maxlength={100}
            />
          </View>
        </View>

        {/* 描述 */}
        <View className="form-group">
          <Text className="form-label">描述 <Text className="required">*</Text></Text>
          <View className="textarea-wrapper">
            <Textarea
              className="textarea"
              placeholder="请简要描述资源内容、用途等"
              value={description}
              onInput={(e) => setDescription(e.detail.value)}
              maxlength={500}
            />
          </View>
        </View>

        {/* 提交按钮 */}
        <View className="submit-btn" onClick={handleSubmit}>
          <Text className="submit-text">{loading ? '提交中...' : '提交'}</Text>
        </View>

        {/* 提示 */}
        <View className="tips-section">
          <Text className="tips-title">温馨提示</Text>
          <Text className="tips-item">1. 提交的内容将经过审核后展示</Text>
          <Text className="tips-item">2. 请确保上传的内容无版权问题</Text>
          <Text className="tips-item">3. 优质内容将获得平台推荐</Text>
        </View>
      </View>

      <View className="bottom-spacer" />
    </View>
  )
}
