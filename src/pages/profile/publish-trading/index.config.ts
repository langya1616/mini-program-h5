export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '发布采销信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '发布采销信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
