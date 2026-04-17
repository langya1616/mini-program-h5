import { View, Text, ScrollView, Input, Textarea } from '@tarojs/components'
import { useState, useEffect } from 'react'
import Taro, { useRouter } from '@tarojs/taro'
import { Network } from '@/network'
import BackButton from '@/components/BackButton'
import './index.scss'

export default function SubmitInquiryPage() {
  const router = useRouter()
  const { postId, herbName } = router.params
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    inquiry_quantity: '',
    inquiry_unit: '公斤',
    budget_price: '',
    delivery_time: '',
    contact_person: '',
    contact_phone: '',
    contact_wechat: '',
    description: ''
  })

  useEffect(() => {
    loadUser()
  }, [])

  const loadUser = async () => {
    try {
      const res = await Network.request({ url: '/api/user/profile', method: 'GET' })
      if (res.data?.code === 200 && res.data.data) {
        const user = res.data.data
        setForm(prev => ({
          ...prev,
          contact_person: user.real_name || '',
          contact_phone: user.phone || ''
        }))
      }
    } catch (e) {
      console.error('load user error', e)
    }
  }

  const onChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const onSubmit = async () => {
    if (!form.inquiry_quantity) {
      Taro.showToast({ title: '请填写采购数量', icon: 'none' })
      return
    }
    if (!form.contact_person) {
      Taro.showToast({ title: '请填写联系人', icon: 'none' })
      return
    }
    if (!form.contact_phone) {
      Taro.showToast({ title: '请填写联系电话', icon: 'none' })
      return
    }
    if (!/^1[3-9]\d{9}$/.test(form.contact_phone)) {
      Taro.showToast({ title: '手机号格式错误', icon: 'none' })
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
        url: '/api/inquiry/submit',
        method: 'POST',
        header: {
          'Authorization': token
        },
        data: {
          post_id: parseInt(postId || '0'),
          herb_name: herbName,
          specification: '',
          inquiry_quantity: parseFloat(form.inquiry_quantity),
          inquiry_unit: form.inquiry_unit,
          budget_price: form.budget_price ? parseFloat(form.budget_price) : null,
          delivery_time: form.delivery_time,
          contact_person: form.contact_person,
          contact_phone: form.contact_phone,
          contact_wechat: form.contact_wechat,
          description: form.description
        }
      })

      if (res.data?.code === 200) {
        Taro.showToast({ title: '提交成功', icon: 'success' })
        setTimeout(() => Taro.navigateBack(), 1500)
      } else {
        Taro.showToast({ title: res.data?.msg || '提交失败', icon: 'none' })
      }
    } catch (e) {
      Taro.showToast({ title: '提交失败', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ScrollView className="submit-inquiry-page" scrollY>
      <BackButton />

      <View className="header-section">
        <Text className="header-title">采购询价</Text>
        <Text className="header-subtitle">查看供应信息并提交询价</Text>
      </View>

      <View className="form-section">
        <View className="section-title">填写询价信息</View>

        <View className="form-item">
          <Text className="form-label required">采购数量</Text>
          <View className="input-row">
            <View className="input-wrapper flex-1">
              <Input
                className="form-input"
                type="digit"
                placeholder="请输入数量"
                value={form.inquiry_quantity}
                onInput={(e) => onChange('inquiry_quantity', e.detail.value)}
              />
            </View>
            <View className="unit-wrapper">
              <Input
                className="form-input"
                placeholder="单位"
                value={form.inquiry_unit}
                onInput={(e) => onChange('inquiry_unit', e.detail.value)}
              />
            </View>
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label">预算单价 - 元</Text>
          <View className="input-wrapper">
            <Input
              className="form-input"
              type="digit"
              placeholder="请输入预算单价"
              value={form.budget_price}
              onInput={(e) => onChange('budget_price', e.detail.value)}
            />
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label">交货时间</Text>
          <View className="input-wrapper">
            <Input
              className="form-input"
              placeholder="如一周内"
              value={form.delivery_time}
              onInput={(e) => onChange('delivery_time', e.detail.value)}
            />
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label required">联系人</Text>
          <View className="input-wrapper">
            <Input
              className="form-input"
              placeholder="请输入联系人姓名"
              value={form.contact_person}
              onInput={(e) => onChange('contact_person', e.detail.value)}
            />
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label required">联系电话</Text>
          <View className="input-wrapper">
            <Input
              className="form-input"
              type="number"
              placeholder="请输入手机号"
              value={form.contact_phone}
              onInput={(e) => onChange('contact_phone', e.detail.value)}
            />
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label">微信号</Text>
          <View className="input-wrapper">
            <Input
              className="form-input"
              placeholder="请输入微信号"
              value={form.contact_wechat}
              onInput={(e) => onChange('contact_wechat', e.detail.value)}
            />
          </View>
        </View>

        <View className="form-item">
          <Text className="form-label">备注说明</Text>
          <View className="textarea-wrapper">
            <Textarea
              className="form-textarea"
              placeholder="其他要求或说明"
              value={form.description}
              onInput={(e) => onChange('description', e.detail.value)}
              maxlength={500}
            />
          </View>
        </View>
      </View>

      <View className="submit-container">
        <View
          className={`submit-btn${loading ? ' disabled' : ''}`}
          onClick={loading ? undefined : onSubmit}
        >
          <Text className="submit-btn-text">{loading ? '提交中...' : '提交询价'}</Text>
        </View>
      </View>
    </ScrollView>
  )
}
