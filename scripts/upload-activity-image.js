/**
 * 下载展会活动配图并更新数据库
 */

const https = require('https')
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')

const { Pool } = require('pg')

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
})

// 配图URL
const imageUrl = 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F1111.png&nonce=61527615-9aa0-424d-840a-f4d88326a1c4&project_id=7609533211819130920&sign=ccb3abef10ee9bc47e026f1fd04476bb52520ad81263aff6b9dc84728127c378'

// 下载图片
function downloadImage(url, filePath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filePath)

    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`下载失败，状态码: ${response.statusCode}`))
        return
      }

      response.pipe(file)

      file.on('finish', () => {
        file.close()
        resolve()
      })

      file.on('error', (err) => {
        fs.unlink(filePath, () => {})
        reject(err)
      })
    }).on('error', (err) => {
      fs.unlink(filePath, () => {})
      reject(err)
    })
  })
}

// 更新数据库
async function updateActivityImage(imageUrl) {
  const query = `
    UPDATE activities
    SET image_url = $1
    WHERE id = 3
    RETURNING id, title, image_url
  `

  const result = await pool.query(query, [imageUrl])
  return result.rows[0]
}

async function main() {
  console.log('📥 开始下载展会活动配图...')
  console.log(`   URL: ${imageUrl}`)

  const uploadDir = path.join(__dirname, '../assets/uploads')
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true })
  }

  // 使用UUID生成唯一文件名
  const uniqueFileName = `activity-${crypto.randomUUID()}.png`
  const localFilePath = path.join(uploadDir, uniqueFileName)

  try {
    // 下载图片
    await downloadImage(imageUrl, localFilePath)
    console.log(`   ✅ 下载成功`)
    console.log(`   保存路径: ${localFilePath}`)

    // 生成图片URL
    const serverImageUrl = `/api/files/uploads/${uniqueFileName}`
    console.log(`   服务URL: ${serverImageUrl}`)

    // 更新数据库
    console.log(`\n💾 更新数据库...`)
    const activity = await updateActivityImage(serverImageUrl)
    console.log(`   ✅ 更新成功`)
    console.log(`   活动ID: ${activity.id}`)
    console.log(`   活动标题: ${activity.title}`)
    console.log(`   图片URL: ${activity.image_url}`)

    console.log('\n🎉 配图上传完成！')

  } catch (error) {
    console.error('❌ 处理失败:', error)
  } finally {
    await pool.end()
  }
}

main().catch(error => {
  console.error('执行失败:', error)
  process.exit(1)
})
