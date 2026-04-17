/**
 * 部署包创建脚本
 * 创建微信小程序部署包
 */

const path = require('path')
const fs = require('fs')
const { execSync } = require('child_process')

;(async () => {
  const distPath = path.resolve(__dirname, '../dist')
  const outputPath = path.resolve(__dirname, '../yaoxieba-dist.tar.gz')
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf-8'))
  const version = packageJson.version

  console.log('📦 开始创建部署包...')
  console.log(`   版本号: ${version}`)
  console.log(`   输出路径: ${outputPath}`)

  // 删除旧的部署包
  if (fs.existsSync(outputPath)) {
    fs.unlinkSync(outputPath)
    console.log('   已删除旧版本部署包')
  }

  // 创建 tar.gz 包
  execSync(
    `cd ${path.dirname(distPath)} && tar -czf ${outputPath} dist`,
    { stdio: 'inherit' }
  )

  const stats = fs.statSync(outputPath)
  console.log(`\n✅ 部署包创建成功！`)
  console.log(`   文件大小: ${(stats.size / 1024 / 1024).toFixed(2)} MB`)
  console.log(`   文件路径: ${outputPath}`)
})()
