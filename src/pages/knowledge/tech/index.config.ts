export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '技术资料',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '技术资料',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
