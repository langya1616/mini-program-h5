export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '行情',
      navigationBarBackgroundColor: '#10b981',
      navigationBarTextStyle: 'white',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '行情',
      navigationBarBackgroundColor: '#10b981',
      navigationBarTextStyle: 'white',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
