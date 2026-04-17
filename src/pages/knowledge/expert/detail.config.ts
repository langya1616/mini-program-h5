export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '课程详情',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '课程详情',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
