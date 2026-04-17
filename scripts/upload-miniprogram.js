const ci = require('miniprogram-ci');
const path = require('path');
const fs = require('fs');

const APPID = 'wx5ce2828e2a25a41d';
const VERSION = '1.0.8';
const DESC = '药通宝 - 全国道地药材数据查询小程序，优化产业链合作功能';

(async () => {
  try {
    console.log('========================================');
    console.log('🚀 微信小程序正式上传');
    console.log('========================================');
    console.log('AppID:', APPID);
    console.log('版本:', VERSION);
    console.log('描述:', DESC);
    console.log('========================================\n');
    
    const projectPath = path.resolve(__dirname, '../dist');
    const privateKeyPath = path.resolve(__dirname, '../key/private.wx5ce2828e2a25a41d.key');
    
    // 检查文件
    if (!fs.existsSync(path.join(projectPath, 'app.json'))) {
      throw new Error('app.json 不存在，请先构建项目');
    }
    if (!fs.existsSync(privateKeyPath)) {
      throw new Error('私钥文件不存在');
    }
    
    const project = new ci.Project({
      appid: APPID,
      type: 'miniProgram',
      projectPath: projectPath,
      privateKeyPath: privateKeyPath,
      ignores: ['node_modules'],
    });
    
    console.log('📤 正在上传...\n');
    
    // 不使用 es6/es7 增强，直接上传
    const result = await ci.upload({
      project,
      version: VERSION,
      desc: DESC,
      setting: {
        es6: false,
        es7: false,
        minifyJS: false,
        minifyWXML: false,
        minifyWXSS: false,
        minify: false,
        codeProtect: false,
      },
      onProgressUpdate: (progress) => {
        if (progress._status === 'done' && progress._msg) {
          console.log('  ✓', progress._msg);
        }
      },
    });
    
    console.log('\n========================================');
    console.log('✅ 上传成功！');
    console.log('========================================');
    console.log('\n📱 请在微信公众平台提交审核:');
    console.log('   https://mp.weixin.qq.com/');
    console.log('   管理 → 版本管理 → 开发版本 → 提交审核\n');
    
  } catch (error) {
    console.error('\n========================================');
    console.error('❌ 上传失败');
    console.error('========================================');
    console.error('错误:', error.message);
    
    if (error.message.includes('invalid ip')) {
      const ipMatch = error.message.match(/invalid ip: ([\d.]+)/);
      if (ipMatch) {
        console.error('\n⚠️  需要添加 IP 白名单:', ipMatch[1]);
      }
    }
    
    process.exit(1);
  }
})();
