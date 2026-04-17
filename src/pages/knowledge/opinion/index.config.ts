export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '大V观点',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '大V观点',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
