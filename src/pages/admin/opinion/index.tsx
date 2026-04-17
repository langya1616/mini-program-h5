import { View, Text, ScrollView, Input, Picker } from '@tarojs/components'
import Taro, { useShareAppMessage, useShareTimeline } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import './index.scss'

const SOURCES = ['药谷', '采药翁', '赛柏蓝', '猎药人']

interface Article {
  id: number
  source: string
  title: string
  url: string
  publishDate: string
  author?: string
}

export default function OpinionManagePage() {
  // 配置分享功能
  useShareAppMessage(() => ({
    title: '药通宝 - 大V观点管理',
    path: '/pages/admin/opinion/index'
  }))

  useShareTimeline(() => ({
    title: '药通宝 - 大V观点管理',
    query: '',
    imageUrl: ''
  }))

  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  
  // 表单字段
  const [formSource, setFormSource] = useState(0)
  const [formTitle, setFormTitle] = useState('')
  const [formUrl, setFormUrl] = useState('')
  const [formPublishDate, setFormPublishDate] = useState('')
  const [formAuthor, setFormAuthor] = useState('')

  useEffect(() => {
    loadArticles()
  }, [])

  const loadArticles = async () => {
    setLoading(true)
    try {
      const res = await Network.request({
        url: '/api/expert-articles',
        method: 'GET'
      })

      console.log('文章列表:', res.data)

      if (res.data?.code === 200 && res.data.data) {
        setArticles(res.data.data)
      }
    } catch (error) {
      console.error('加载文章失败:', error)
      Taro.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormSource(0)
    setFormTitle('')
    setFormUrl('')
    setFormPublishDate(new Date().toISOString().split('T')[0])
    setFormAuthor('')
    setEditingId(null)
    setShowAddForm(false)
  }

  const handleSubmit = async () => {
    if (!formTitle.trim()) {
      Taro.showToast({ title: '请输入文章标题', icon: 'none' })
      return
    }

    if (!formUrl.trim()) {
      Taro.showToast({ title: '请输入文章链接', icon: 'none' })
      return
    }

    try {
      const data = {
        source: SOURCES[formSource],
        title: formTitle.trim(),
        url: formUrl.trim(),
        publishDate: formPublishDate || new Date().toISOString().split('T')[0],
        author: formAuthor.trim() || undefined
      }

      if (editingId) {
        // 更新
        const res = await Network.request({
          url: `/api/expert-articles/${editingId}`,
          method: 'PUT',
          data
        })

        if (res.data?.code === 200) {
          Taro.showToast({ title: '更新成功', icon: 'success' })
          resetForm()
          loadArticles()
        } else {
          Taro.showToast({ title: res.data?.msg || '更新失败', icon: 'none' })
        }
      } else {
        // 新增
        const res = await Network.request({
          url: '/api/expert-articles',
          method: 'POST',
          data
        })

        if (res.data?.code === 200) {
          Taro.showToast({ title: '添加成功', icon: 'success' })
          resetForm()
          loadArticles()
        } else {
          Taro.showToast({ title: res.data?.msg || '添加失败', icon: 'none' })
        }
      }
    } catch (error) {
      console.error('提交失败:', error)
      Taro.showToast({ title: '操作失败', icon: 'none' })
    }
  }

  const handleEdit = (article: Article) => {
    setEditingId(article.id)
    setFormSource(SOURCES.indexOf(article.source))
    setFormTitle(article.title)
    setFormUrl(article.url)
    setFormPublishDate(article.publishDate.split('T')[0])
    setFormAuthor(article.author || '')
    setShowAddForm(true)
  }

  const handleDelete = async (id: number) => {
    const confirm = await Taro.showModal({
      title: '确认删除',
      content: '删除后将无法恢复，确定要删除吗？'
    })

    if (!confirm.confirm) return

    try {
      const res = await Network.request({
        url: `/api/expert-articles/${id}`,
        method: 'DELETE'
      })

      if (res.data?.code === 200) {
        Taro.showToast({ title: '删除成功', icon: 'success' })
        loadArticles()
      } else {
        Taro.showToast({ title: res.data?.msg || '删除失败', icon: 'none' })
      }
    } catch (error) {
      console.error('删除失败:', error)
      Taro.showToast({ title: '删除失败', icon: 'none' })
    }
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }

  const handleSourceChange = (e) => {
    setFormSource(e.detail.value)
  }

  return (
    <View className="manage-page">
      {/* 返回按钮 */}
      <BackButton />
      
      {/* 顶部标题 */}
      <View className="header">
        <Text className="header-title">大V观点管理</Text>
        <View 
          className="add-btn"
          onClick={() => {
            resetForm()
            setShowAddForm(true)
          }}
        >
          <Text className="add-btn-text">+ 添加文章</Text>
        </View>
      </View>

      {/* 添加/编辑表单 */}
      {showAddForm && (
        <View className="form-container">
          <View className="form-header">
            <Text className="form-title">{editingId ? '编辑文章' : '添加文章'}</Text>
            <Text className="form-close" onClick={resetForm}>✕</Text>
          </View>

          <View className="form-item">
            <Text className="form-label">来源公众号</Text>
            <Picker mode="selector" range={SOURCES} value={formSource} onChange={handleSourceChange}>
              <View className="form-picker">
                <Text className="picker-text">{SOURCES[formSource]}</Text>
                <Text className="picker-arrow">▼</Text>
              </View>
            </Picker>
          </View>

          <View className="form-item">
            <Text className="form-label">文章标题 *</Text>
            <View className="form-input-wrap">
              <Input 
                className="form-input"
                placeholder="请输入文章标题"
                value={formTitle}
                onInput={(e) => setFormTitle(e.detail.value)}
              />
            </View>
          </View>

          <View className="form-item">
            <Text className="form-label">文章链接 *</Text>
            <View className="form-input-wrap">
              <Input 
                className="form-input"
                placeholder="请输入微信公众号文章链接"
                value={formUrl}
                onInput={(e) => setFormUrl(e.detail.value)}
              />
            </View>
          </View>

          <View className="form-item">
            <Text className="form-label">发布日期</Text>
            <View className="form-input-wrap">
              <Picker mode="date" value={formPublishDate} onChange={(e) => setFormPublishDate(e.detail.value)}>
                <View className="form-picker">
                  <Text className="picker-text">{formPublishDate || '选择日期'}</Text>
                  <Text className="picker-arrow">▼</Text>
                </View>
              </Picker>
            </View>
          </View>

          <View className="form-item">
            <Text className="form-label">作者</Text>
            <View className="form-input-wrap">
              <Input 
                className="form-input"
                placeholder="可选"
                value={formAuthor}
                onInput={(e) => setFormAuthor(e.detail.value)}
              />
            </View>
          </View>

          <View className="form-actions">
            <View className="action-btn cancel" onClick={resetForm}>
              <Text className="action-btn-text">取消</Text>
            </View>
            <View className="action-btn submit" onClick={handleSubmit}>
              <Text className="action-btn-text">{editingId ? '更新' : '添加'}</Text>
            </View>
          </View>
        </View>
      )}

      {/* 文章列表 */}
      <ScrollView className="article-list" scrollY>
        {loading ? (
          <View className="loading-state">
            <Text className="loading-text">加载中...</Text>
          </View>
        ) : articles.length === 0 ? (
          <View className="empty-state">
            <Text className="empty-text">暂无文章</Text>
            <Text className="empty-hint">点击上方「添加文章」按钮添加</Text>
          </View>
        ) : (
          articles.map(article => (
            <View key={article.id} className="article-item">
              <View className="article-info">
                <View className="article-source">{article.source}</View>
                <Text className="article-title">{article.title}</Text>
                <Text className="article-date">{formatDate(article.publishDate)}</Text>
              </View>
              <View className="article-actions">
                <View className="action-edit" onClick={() => handleEdit(article)}>
                  <Text className="action-text">编辑</Text>
                </View>
                <View className="action-delete" onClick={() => handleDelete(article.id)}>
                  <Text className="action-text">删除</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  )
}
