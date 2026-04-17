export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '趁鲜切制药材',
      enableShareAppMessage: true,
      enableShareTimeline: true
    })
  : {
      navigationBarTitleText: '趁鲜切制药材',
      enableShareAppMessage: true,
      enableShareTimeline: true
    }
