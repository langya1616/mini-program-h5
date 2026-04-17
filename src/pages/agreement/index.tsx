import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useEffect, useState } from 'react'
import { usePageShare } from '@/hooks/usePageShare'
import './index.scss'

export default function AgreementPage() {
  const [type, setType] = useState<'user' | 'privacy'>('user')

  // 添加分享功能
  usePageShare({
    title: type === 'user' ? '用户协议 - 药通宝' : '隐私保护指引 - 药通宝',
    path: `/pages/agreement/index?type=${type}`
  })

  useEffect(() => {
    const params = Taro.getCurrentInstance().router?.params
    if (params?.type === 'privacy') {
      setType('privacy')
    }
  }, [])

  return (
    <View className="agreement-page">
      <View className="header">
        <Text className="header-title">
          {type === 'user' ? '用户协议' : '隐私保护指引'}
        </Text>
      </View>

      <ScrollView className="content" scrollY>
        {type === 'user' ? <UserAgreement /> : <PrivacyPolicy />}
      </ScrollView>
    </View>
  )
}

function UserAgreement() {
  return (
    <View className="agreement-content">
      <Text className="section-title">一、服务条款</Text>
      <Text className="section-text">
        欢迎使用药通宝小程序。在使用本服务前，请您仔细阅读以下条款。使用本服务即表示您同意接受这些条款的约束。
      </Text>

      <Text className="section-title">二、服务内容</Text>
      <Text className="section-text">
        药通宝小程序提供以下服务：{'\n'}
        1. 道地药材数据查询{'\n'}
        2. 中药材市场价格行情{'\n'}
        3. 中药材知识库{'\n'}
        4. GAP基地信息查询{'\n'}
        5. 采销信息发布与查询
      </Text>

      <Text className="section-title">三、用户注册</Text>
      <Text className="section-text">
        1. 用户需要授权微信登录使用本服务。{'\n'}
        2. 用户应提供真实、准确的信息。{'\n'}
        3. 用户账号仅限本人使用，不得转让。
      </Text>

      <Text className="section-title">四、用户行为规范</Text>
      <Text className="section-text">
        用户不得利用本服务从事以下活动：{'\n'}
        1. 发布虚假信息{'\n'}
        2. 侵犯他人合法权益{'\n'}
        3. 扰乱市场秩序{'\n'}
        4. 其他违法违规行为
      </Text>

      <Text className="section-title">五、知识产权</Text>
      <Text className="section-text">
        本小程序的所有内容（包括但不限于文字、图片、数据）的知识产权归药通宝所有，未经授权不得复制、传播。
      </Text>

      <Text className="section-title">六、免责声明</Text>
      <Text className="section-text">
        1. 本服务提供的价格信息仅供参考，不构成交易建议。{'\n'}
        2. 用户发布的信息由用户自行负责。{'\n'}
        3. 因不可抗力导致的服务中断，本平台不承担责任。
      </Text>

      <Text className="section-title">七、协议修改</Text>
      <Text className="section-text">
        本平台有权随时修改本协议，修改后的协议一经公布即生效。如您继续使用本服务，即视为您已接受修改后的协议。
      </Text>

      <Text className="update-time">更新日期：2025年3月1日</Text>
    </View>
  )
}

function PrivacyPolicy() {
  return (
    <View className="agreement-content">
      <Text className="section-title">引言</Text>
      <Text className="section-text">
        药通宝小程序非常重视用户的隐私和个人信息保护。本指引将向您说明我们如何收集、使用、存储和保护您的个人信息。
      </Text>

      <Text className="section-title">一、信息收集</Text>
      <Text className="section-text">
        我们可能收集以下信息：{'\n'}
        1. 账号信息：微信授权的头像、昵称{'\n'}
        2. 设备信息：设备型号、操作系统{'\n'}
        3. 使用信息：查询记录、收藏记录{'\n'}
        4. 发布信息：您主动发布的采销信息
      </Text>

      <Text className="section-title">二、信息使用</Text>
      <Text className="section-text">
        我们将收集的信息用于：{'\n'}
        1. 提供、维护和改进服务{'\n'}
        2. 个性化推荐和展示{'\n'}
        3. 安全防护和风险管理{'\n'}
        4. 法律法规要求的用途
      </Text>

      <Text className="section-title">三、信息存储</Text>
      <Text className="section-text">
        1. 您的信息存储在中华人民共和国境内的服务器。{'\n'}
        2. 我们采取合理的技术和管理措施保护您的信息安全。{'\n'}
        3. 信息保存期限：账号信息在您注销前长期保存；使用信息保存至您删除或注销账号。
      </Text>

      <Text className="section-title">四、信息共享</Text>
      <Text className="section-text">
        我们不会向第三方出售您的个人信息。仅在以下情况下可能共享：{'\n'}
        1. 获得您的明确同意{'\n'}
        2. 法律法规要求{'\n'}
        3. 保护用户或公众的合法权益
      </Text>

      <Text className="section-title">五、您的权利</Text>
      <Text className="section-text">
        您对个人信息享有以下权利：{'\n'}
        1. 访问和获取您的个人信息{'\n'}
        2. 更正和补充您的个人信息{'\n'}
        3. 删除您的个人信息{'\n'}
        4. 注销账号
      </Text>

      <Text className="section-title">六、未成年人保护</Text>
      <Text className="section-text">
        我们非常重视未成年人的个人信息保护。如您是未成年人，请在监护人指导下使用本服务。
      </Text>

      <Text className="section-title">七、联系我们</Text>
      <Text className="section-text">
        如您对本隐私指引有任何疑问，可通过以下方式联系我们：{'\n'}
        客服电话：18071101232{'\n'}
        工作时间：周一至周五 9:00-18:00
      </Text>

      <Text className="update-time">更新日期：2025年3月1日</Text>
    </View>
  )
}
