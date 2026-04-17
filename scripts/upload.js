/**
 * 小程序上传脚本
 * 使用方式：node scripts/upload.js
 * 
 * 前置条件：
 * 1. 在微信公众平台下载上传密钥（开发 → 开发设置 → 小程序代码上传）
 * 2. 将密钥保存为 scripts/private.key 文件
 * 3. 在微信公众平台配置 IP 白名单（或关闭白名单校验）
 */

const ci = require('miniprogram-ci')
const path = require('path')
const fs = require('fs')

;(async () => {
  const projectPath = path.resolve(__dirname, '../dist')
  const privateKeyPath = path.resolve(__dirname, 'private.key')
  
  // 从 package.json 读取版本号
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf-8'))
  const version = packageJson.version || '1.0.0'
  const desc = process.argv[2] || `药通宝 ${version} 版本更新 - 内容管理功能完善`

  console.log('📦 开始上传小程序...')
  console.log(`   项目路径: ${projectPath}`)
  console.log(`   版本号: ${version}`)
  console.log(`   描述: ${desc}`)

  const project = new ci.Project({
    appid: 'wx5ce2828e2a25a41d',
    type: 'miniProgram',
    projectPath: projectPath,
    privateKeyPath: privateKeyPath,
    ignores: ['node_modules', 'server', 'dist-web', 'src', 'scripts'],
  })

  try {
    const uploadResult = await ci.upload({
      project,
      version,
      desc,
      setting: {
        es6: false,
        es7: false,
        minify: false,
        codeProtect: false,
        minifyWXML: false,
        minifyWXSS: false,
        minifyJS: false,
      },
      onProgressUpdate: () => {},
    })
    
    console.log('\n✅ 上传成功！')
    console.log('   请登录微信公众平台提交审核：https://mp.weixin.qq.com')
    console.log(`   开发版本: ${uploadResult.subPackageInfo?.[0]?.packageName || '主包'}`)
  } catch (error) {
    console.error('\n❌ 上传失败:', error.message)
    
    if (error.message.includes('private key')) {
      console.log('\n📝 请按以下步骤操作：')
      console.log('   1. 登录微信公众平台: https://mp.weixin.qq.com')
      console.log('   2. 进入「开发 → 开发设置 → 小程序代码上传」')
      console.log('   3. 生成上传密钥并下载')
      console.log('   4. 将密钥保存为 scripts/private.key 文件')
      console.log('   5. 配置 IP 白名单（或关闭白名单校验）')
    }
    
    process.exit(1)
  }
})()
