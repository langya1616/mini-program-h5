export default typeof definePageConfig === 'function'
  ? definePageConfig({ 
      navigationBarTitleText: '视频播放',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : { 
      navigationBarTitleText: '视频播放',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
