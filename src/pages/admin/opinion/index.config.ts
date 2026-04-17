export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '大V观点管理',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '大V观点管理',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
