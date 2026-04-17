export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '合作详情',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '合作详情',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
