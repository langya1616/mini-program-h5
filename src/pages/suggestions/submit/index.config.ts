export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '共建共享',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '共建共享',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
