export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '协议',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '协议',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
