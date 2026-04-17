export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '文章详情',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '文章详情',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
