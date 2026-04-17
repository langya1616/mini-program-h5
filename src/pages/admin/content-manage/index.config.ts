export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '内容管理',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '内容管理',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
