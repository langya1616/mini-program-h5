export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '采销信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '采销信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
