export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '提交报价' })
  : { navigationBarTitleText: '提交报价' }
