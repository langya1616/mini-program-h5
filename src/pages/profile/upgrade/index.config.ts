export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '会员升级',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '会员升级',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
