export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '饮片集采',
      navigationBarBackgroundColor: '#16a34a',
      navigationBarTextStyle: 'white',
      enablePullDownRefresh: false,
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '饮片集采',
      navigationBarBackgroundColor: '#16a34a',
      navigationBarTextStyle: 'white',
      enablePullDownRefresh: false,
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
