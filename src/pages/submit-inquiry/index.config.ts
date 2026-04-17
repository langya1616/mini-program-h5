export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '采购询价' })
  : { navigationBarTitleText: '采购询价' }
