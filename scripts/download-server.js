/**
 * 简单的 HTTP 下载服务器
 * 用于提供小程序部署包下载
 */

const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = 8888
const distPath = path.resolve(__dirname, '../yaoxieba-dist.tar.gz')
const htmlPath = path.resolve(__dirname, '../server/download.html')

const mimeTypes = {
  '.html': 'text/html',
  '.tar.gz': 'application/gzip',
}

const server = http.createServer((req, res) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`)

  // 处理下载页面
  if (req.url === '/' || req.url === '/download.html') {
    fs.readFile(htmlPath, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' })
        res.end('服务器错误')
        return
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(data)
    })
    return
  }

  // 处理文件下载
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

  // 404
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('404 Not Found')
})

server.listen(PORT, '0.0.0.0', () => {
  console.log('========================================')
  console.log('📦 部署包下载服务已启动')
  console.log('========================================')
  console.log(`📄 下载页面: http://0.0.0.0:${PORT}/`)
  console.log(`📥 直接下载: http://0.0.0.0:${PORT}/yaoxieba-dist.tar.gz`)
  console.log('========================================')
})
