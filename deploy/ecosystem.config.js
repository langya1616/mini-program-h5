module.exports = {
  apps: [
    {
      name: 'yaotongbao-api',
      script: './server/dist/src/main.js',
      cwd: '/www/wwwroot/yaotongbao',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: '/www/wwwroot/yaotongbao/logs/err.log',
      out_file: '/www/wwwroot/yaotongbao/logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s'
    }
  ]
}
