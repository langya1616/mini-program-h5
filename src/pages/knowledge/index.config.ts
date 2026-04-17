export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '产业',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '产业',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
