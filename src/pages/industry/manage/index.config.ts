export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '管理对接信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '管理对接信息',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
