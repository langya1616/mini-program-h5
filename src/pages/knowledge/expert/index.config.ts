export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '专家授课',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '专家授课',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
