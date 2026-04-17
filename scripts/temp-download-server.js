/**
 * 临时下载服务
 * 使用端口 8765 提供部署包下载
 */

const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = 8765
const distPath = path.resolve(__dirname, '../dist/yaoxieba-dist.tar.gz')
const sourcePath = path.resolve(__dirname, '../yaoxieba-source-code.tar.gz')

const server = http.createServer((req, res) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`)

  // 首页
  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>智链本草小程序 - 部署包下载</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          h1 { color: #333; }
          .info { background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .download-btn { display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; margin-top: 20px; }
          .download-btn:hover { background: #5568d3; }
          .steps { margin-top: 30px; }
          .step { margin-bottom: 10px; padding-left: 20px; position: relative; }
          .step::before { content: '•'; position: absolute; left: 0; color: #667eea; }
          .notice { background: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107; }
        </style>
      </head>
      <body>
        <h1>🌿 智链本草小程序</h1>
        <h2>版本 1.0.11（修复版）</h2>
        <div class="notice">⚠️ <strong>注意：</strong>服务器端口受限，无法直接下载。请联系管理员获取部署包文件。</div>
        <div class="info">
          <p><strong>文件名称：</strong>yaoxieba-dist.tar.gz</p>
          <p><strong>文件大小：</strong>242 KB</p>
          <p><strong>发布时间：</strong>2026-04-11</p>
          <p><strong>服务器路径：</strong>/workspace/projects/dist</p>
        </div>
        <div style="margin: 20px 0;">
          <a href="/yaoxieba-dist.tar.gz" style="display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; margin-right: 10px;">📥 下载部署包</a>
          <a href="/yaoxieba-source-code.tar.gz" style="display: inline-block; background: #22c55e; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px;">💾 下载源代码</a>
        </div>
        <div class="steps">
          <h3>部署步骤：</h3>
          <div class="step">联系管理员获取部署包文件</div>
          <div class="step">解压 tar.gz 包得到 dist 目录</div>
          <div class="step">打开微信开发者工具，导入 dist 目录</div>
          <div class="step">AppID: wx5ce2828e2a25a41d</div>
          <div class="step">上传代码并提交审核</div>
        </div>
        <div style="margin-top: 30px;">
          <h3>更新内容：</h3>
          <ul>
            <li>🐛 修复动态导入模块失败错误</li>
            <li>✅ 创建缺失的 FavoriteButton 组件</li>
            <li>🎯 修复饮片集采搜索按钮颜色</li>
            <li>🎨 修复食药同源搜索结果显示</li>
            <li>🔍 优化食药同源搜索功能</li>
            <li>📊 修复行情页面数据不一致</li>
          </ul>
        </div>
      </body>
      </html>
    `)
    return
  }

  // 下载文件
  if (req.url === '/yaoxieba-dist.tar.gz') {
    if (!fs.existsSync(distPath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('部署包文件不存在')
      return
    }

    const stat = fs.statSync(distPath)
    const fileStream = fs.createReadStream(distPath)

    res.writeHead(200, {
      'Content-Type': 'application/gzip',
      'Content-Length': stat.size,
      'Content-Disposition': 'attachment; filename="yaoxieba-dist.tar.gz"',
    })

    fileStream.pipe(res)
    return
  }

  // 下载源代码
  if (req.url === '/yaoxieba-source-code.tar.gz') {
    if (!fs.existsSync(sourcePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('源代码文件不存在')
      return
    }

    const stat = fs.statSync(sourcePath)
    const fileStream = fs.createReadStream(sourcePath)

    res.writeHead(200, {
      'Content-Type': 'application/gzip',
      'Content-Length': stat.size,
      'Content-Disposition': 'attachment; filename="yaoxieba-source-code.tar.gz"',
    })

    fileStream.pipe(res)
    return
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('404 Not Found')
})

server.listen(PORT, '0.0.0.0', () => {
  console.log('========================================')
  console.log('📦 临时下载服务已启动')
  console.log('========================================')
  console.log(`📄 下载页面: http://0.0.0.0:${PORT}/`)
  console.log(`📥 部署包: http://0.0.0.0:${PORT}/yaoxieba-dist.tar.gz`)
  console.log(`💾 源代码: http://0.0.0.0:${PORT}/yaoxieba-source-code.tar.gz`)
  console.log('========================================')
  console.log('⚠️  注意：此服务仅供临时使用')
  console.log('========================================')
})
