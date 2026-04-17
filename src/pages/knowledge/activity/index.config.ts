export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '展会活动',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '展会活动',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
