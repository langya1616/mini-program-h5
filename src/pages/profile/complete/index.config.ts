export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '完善信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '完善信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
