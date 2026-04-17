const fs = require('fs');
const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/download' || req.url === '/') {
    const file = '/workspace/projects/yaoxieba-dist.tar.gz';
    if (fs.existsSync(file)) {
      const stat = fs.statSync(file);
      res.writeHead(200, {
        'Content-Type': 'application/gzip',
        'Content-Length': stat.size,
        'Content-Disposition': 'attachment; filename=yaoxieba-dist.tar.gz'
      });
      const stream = fs.createReadStream(file);
      stream.pipe(res);
    } else {
      res.writeHead(404);
      res.end('File not found');
    }
  } else {
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
    res.end(`
      <html>
        <head><title>下载服务</title></head>
        <body style="font-family: Arial; padding: 40px; text-align: center;">
          <h1>📦 药通宝小程序下载</h1>
          <p>版本：1.0.10</p>
          <p>大小：240KB</p>
          <br>
          <a href="/download" style="background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px;">
            ⬇️ 点击下载
          </a>
        </body>
      </html>
    `);
  }
});

server.listen(9999, '0.0.0.0', () => {
  console.log('Download server running on port 9999');
});
