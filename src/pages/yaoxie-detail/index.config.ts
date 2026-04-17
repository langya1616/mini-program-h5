export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '食药同源详情',
      navigationBarBackgroundColor: '#10b981',
      navigationBarTextStyle: 'white'
    })
  : {
      navigationBarTitleText: '食药同源详情',
      navigationBarBackgroundColor: '#10b981',
      navigationBarTextStyle: 'white'
    }
