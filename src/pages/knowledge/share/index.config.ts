export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '分享共建',
      navigationBarBackgroundColor: '#f0fdf4',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '分享共建',
      navigationBarBackgroundColor: '#f0fdf4',
      navigationBarTextStyle: 'black',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
