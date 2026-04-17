export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '分享内容审核',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '分享内容审核',
      navigationBarBackgroundColor: '#ffffff',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
