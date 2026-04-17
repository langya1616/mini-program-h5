const ci = require('miniprogram-ci');
const path = require('path');

(async () => {
  try {
    console.log('🚀 开始上传微信小程序...');
    console.log('AppID: wx5ce2828e2a25a41d');
    
    const projectPath = path.resolve(__dirname, '../dist');
    const privateKeyPath = path.resolve(__dirname, '../key/private.wx5ce2828e2a25a41d.key');
    
    console.log('项目路径:', projectPath);
    console.log('密钥路径:', privateKeyPath);
    console.log('');
    
    // 检查文件是否存在
    const fs = require('fs');
    if (!fs.existsSync(path.join(projectPath, 'app.json'))) {
      throw new Error('app.json 不存在');
    }
    if (!fs.existsSync(privateKeyPath)) {
      throw new Error('私钥文件不存在');
    }
    
    const project = new ci.Project({
      appid: 'wx5ce2828e2a25a41d',
      type: 'miniProgram',
      projectPath: projectPath,
      privateKeyPath: privateKeyPath,
      ignores: ['node_modules'],
    });
    
    console.log('正在上传...');
    
    const uploadResult = await ci.upload({
      project,
      version: '1.0.0',
      desc: '智链本草 - 全国道地药材数据查询小程序',
      setting: {
        es6: true,
        es7: true,
        minify: true,
      },
      onProgressUpdate: (progress) => {
        if (progress._status === 'done') {
          console.log('✅', progress._msg || '完成');
        }
      },
    });
    
    console.log('');
    console.log('🎉 上传成功！');
    console.log('');
    console.log('📱 请在微信公众平台提交审核:');
    console.log('   https://mp.weixin.qq.com/');
    console.log('');
    console.log('审核通过后即可发布上线！');
    
  } catch (error) {
    console.error('');
    console.error('❌ 上传失败:', error.message);
    console.error('');
    process.exit(1);
  }
})();
