export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: 'GAP基地',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: 'GAP基地',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
