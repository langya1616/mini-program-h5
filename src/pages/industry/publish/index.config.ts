export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '发布对接信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '发布对接信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
