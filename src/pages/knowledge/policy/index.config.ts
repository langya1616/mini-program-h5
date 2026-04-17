export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '政策法规',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '政策法规',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
