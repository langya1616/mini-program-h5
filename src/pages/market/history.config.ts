export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '历史价格',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '历史价格',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
