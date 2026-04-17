export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '采销详情',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '采销详情',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
