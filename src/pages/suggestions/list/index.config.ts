export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '留言管理',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '留言管理',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
