export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '查询',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '查询',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
