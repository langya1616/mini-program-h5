export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '我的发布',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '我的发布',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
