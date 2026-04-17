export default defineAppConfig({
  pages: [
    'pages/query/index',
    'pages/knowledge/index',
    'pages/knowledge/policy/index',
    'pages/knowledge/expert/index',
    'pages/knowledge/expert/detail',
    'pages/knowledge/opinion/index',
    'pages/knowledge/activity/index',
    'pages/knowledge/tech/index',
    'pages/knowledge/share/index',
    'pages/industry/publish/index',
    'pages/industry/detail/index',
    'pages/industry/manage/index',
    'pages/webview/index',
    'pages/video-player/index',
    'pages/pdf-viewer/index',
    'pages/collection/index',
    'pages/profile/index',
    'pages/trading/index',
    'pages/trading/detail/index',
    'pages/submit-quote/index',
    'pages/submit-inquiry/index',
    'pages/market/index',
    'pages/market/history',
    'pages/my-posts/index',
    'pages/my-quotes/index',
    'pages/favorites/index',
    'pages/login/index',
    'pages/profile/complete/index',
    'pages/profile/upgrade/index',
    'pages/profile/publish-trading/index',
    'pages/admin/opinion/index',
    'pages/admin/share-audit/index',
    'pages/admin/content-manage/index',
    'pages/suggestions/submit/index',
    'pages/suggestions/list/index',
    'pages/index/index',
    'pages/xianxian/index',
    'pages/gap/index',
    'pages/agreement/index',
    'pages/yaoxie-detail/index',
    'pages/download/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: '药通宝',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#999999',
    selectedColor: '#16a34a',
    backgroundColor: '#ffffff',
    list: [
      {
        pagePath: 'pages/knowledge/index',
        text: '产业',
        iconPath: './assets/tabbar/leaf.png',
        selectedIconPath: './assets/tabbar/leaf-active.png'
      },
      {
        pagePath: 'pages/trading/index',
        text: '采销',
        iconPath: './assets/tabbar/shopping-cart.png',
        selectedIconPath: './assets/tabbar/shopping-cart-active.png'
      },
      {
        pagePath: 'pages/query/index',
        text: '查询',
        iconPath: './assets/tabbar/search.png',
        selectedIconPath: './assets/tabbar/search-active.png'
      },
      {
        pagePath: 'pages/market/index',
        text: '行情',
        iconPath: './assets/tabbar/trending-up.png',
        selectedIconPath: './assets/tabbar/trending-up-active.png'
      },
      {
        pagePath: 'pages/profile/index',
        text: '我的',
        iconPath: './assets/tabbar/user.png',
        selectedIconPath: './assets/tabbar/user-active.png'
      }
    ]
  }
})
