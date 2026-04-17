export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '文档预览',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '文档预览',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
