export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '我的报价'
    })
  : {
      navigationBarTitleText: '我的报价'
    }
