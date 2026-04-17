/**
 * 批量上传专家课件脚本
 * 从URL下载PDF文件并上传到专家授课-课件分享
 */

const https = require('https')
const http = require('http')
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

// PDF文件列表（包含下载URL）
const pdfFiles = [
  {
    fileName: '发挥中药材产地仓枢纽作用 创新中药材供应链发展（温再兴).pdf',
    title: '发挥中药材产地仓枢纽作用 创新中药材供应链发展',
    author: '温再兴',
    description: '探讨中药材产地仓在供应链发展中的枢纽作用及创新路径',
    downloadUrl: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E5%8F%91%E6%8C%A5%E4%B8%AD%E8%8D%AF%E6%9D%90%E4%BA%A7%E5%9C%B0%E4%BB%93%E6%9E%A2%E7%BA%BD%E4%BD%9C%E7%94%A8+%E5%88%9B%E6%96%B0%E4%B8%AD%E8%8D%AF%E6%9D%90%E4%BE%9B%E5%BA%94%E9%93%BE%E5%8F%91%E5%B1%95%EF%BC%88%E6%B8%A9%E5%86%8D%E5%85%B4%29.pdf&nonce=c0d43547-a262-45b0-a8e3-7d89626f133a&project_id=7609533211819130920&sign=77b7622aa909273fe8643f11a3c7101581a0e1d87dea401dddb1f87388111348',
    category: 'courseware'
  },
  {
    fileName: '活体鲜贮筑基・数字仓单赋能---重构中药材供应链新生态（冯维明）.pdf',
    title: '活体鲜贮筑基・数字仓单赋能---重构中药材供应链新生态',
    author: '冯维明',
    description: '通过活体鲜贮和数字仓单技术重构中药材供应链新生态',
    downloadUrl: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E6%B4%BB%E4%BD%93%E9%B2%9C%E8%B4%AE%E7%AD%91%E5%9F%BA%E3%83%BB%E6%95%B0%E5%AD%97%E4%BB%93%E5%8D%95%E8%B5%8B%E8%83%BD---%E9%87%8D%E6%9E%84%E4%B8%AD%E8%8D%AF%E6%9D%90%E4%BE%9B%E5%BA%94%E9%93%BE%E6%96%B0%E7%94%9F%E6%80%81%EF%BC%88%E5%86%AF%E7%BB%B4%E6%98%8E%EF%BC%89.pdf&nonce=07e48a7f-0f55-4058-870d-6e8769df325d&project_id=7609533211819130920&sign=92416986c7b6e02541f1bd47e5eda500e3143a96c91a1ad412786ca09a82e7ac',
    category: 'courseware'
  },
  {
    fileName: '金融仓储助力中药材供应链发展（姜松）.pdf',
    title: '金融仓储助力中药材供应链发展',
    author: '姜松',
    description: '金融仓储如何助力中药材供应链发展',
    downloadUrl: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E9%87%91%E8%9E%8D%E4%BB%93%E5%82%A8%E5%8A%A9%E5%8A%9B%E4%B8%AD%E8%8D%AF%E6%9D%90%E4%BE%9B%E5%BA%94%E9%93%BE%E5%8F%91%E5%B1%95%EF%BC%88%E5%A7%9C%E6%9D%BE%EF%BC%89.pdf&nonce=5c8e8377-13ec-4077-8bc5-57d15091e011&project_id=7609533211819130920&sign=b0577aef635d1db50dd08c467ffcad3128bc09bdce1c1dde8d5176a79dbd4caf',
    category: 'courseware'
  },
  {
    fileName: '数字气调养护技术赋能保障产地仓中药材流通全程质量（方玉强1）.pdf',
    title: '数字气调养护技术赋能保障产地仓中药材流通全程质量',
    author: '方玉强',
    description: '数字气调养护技术保障产地仓中药材流通全程质量',
    downloadUrl: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E6%95%B0%E5%AD%97%E6%B0%94%E8%B0%83%E5%85%BB%E6%8A%A4%E6%8A%80%E6%9C%AF%E8%B5%8B%E8%83%BD%E4%BF%9D%E9%9A%9C%E4%BA%A7%E5%9C%B0%E4%BB%93%E4%B8%AD%E8%8D%AF%E6%9D%90%E6%B5%81%E9%80%9A%E5%85%A8%E7%A8%8B%E8%B4%A8%E9%87%8F%EF%BC%88%E6%96%B9%E7%8E%89%E5%BC%BA1%EF%BC%89.pdf&nonce=cbf91798-0adb-47cd-bd9b-72255b43eb43&project_id=7609533211819130920&sign=6b521f191c3f4178757aa730df3c4f6d81a05d3449e33cf0aa911644f3cdf410',
    category: 'courseware'
  },
  {
    fileName: '数字智能时代 传统的中药材及产品营销的底层逻辑与创新实践（王春录）.pdf',
    title: '数字智能时代 传统的中药材及产品营销的底层逻辑与创新实践',
    author: '王春录',
    description: '数字智能时代中药材及产品营销的底层逻辑与创新实践',
    downloadUrl: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E6%95%B0%E5%AD%97%E6%99%BA%E8%83%BD%E6%97%B6%E4%BB%A3+%E4%BC%A0%E7%BB%9F%E7%9A%84%E4%B8%AD%E8%8D%AF%E6%9D%90%E5%8F%8A%E4%BA%A7%E5%93%81%E8%90%A5%E9%94%80%E7%9A%84%E5%BA%95%E5%B1%82%E9%80%BB%E8%BE%91%E4%B8%8E%E5%88%9B%E6%96%B0%E5%AE%9E%E8%B7%B5%EF%BC%88%E7%8E%8B%E6%98%A5%E5%BD%95%EF%BC%89.pdf&nonce=3f0e616a-8842-40e5-8f69-0d8d2ee4bbcc&project_id=7609533211819130920&sign=5b61f8e4e5ca1d0e372bcab1049e9e19dd9d5c599b06cedf3c04684cb3963505',
    category: 'courseware'
  },
  {
    fileName: '着眼中药材全产业链发展  扎实推进中药材产地仓"一体化"运营(甘南基地).pdf',
    title: '着眼中药材全产业链发展  扎实推进中药材产地仓"一体化"运营',
    author: '甘南基地',
    description: '着眼于中药材全产业链发展，扎实推进产地仓一体化运营',
    downloadUrl: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E7%9D%80%E7%9C%BC%E4%B8%AD%E8%8D%AF%E6%9D%90%E5%85%A8%E4%BA%A7%E4%B8%9A%E9%93%BE%E5%8F%91%E5%B1%95++%E6%89%8E%E5%AE%9E%E6%8E%A8%E8%BF%9B%E4%B8%AD%E8%8D%AF%E6%9D%90%E4%BA%A7%E5%9C%B0%E4%BB%93%E2%80%9C%E4%B8%80%E4%BD%93%E5%8C%96%E2%80%9D%E8%BF%90%E8%90%A5%28%E7%94%98%E5%8D%97%E5%9F%BA%E5%9C%B0%29.pdf&nonce=a39b3021-2e2e-47b4-b929-c5a2d18b8c24&project_id=7609533211819130920&sign=6aa94185cf6f4f0d15263e8a2291fd348d48603034e5cf21dd5e47a08eecf0b3',
    category: 'courseware'
  },
  {
    fileName: '中医药高质量发展背景下定位的道地药材产地流通质保仓(孙大正).pdf',
    title: '中医药高质量发展背景下定位的道地药材产地流通质保仓',
    author: '孙大正',
    description: '在中医药高质量发展背景下定位道地药材产地流通质保仓',
    downloadUrl: 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2F%E4%B8%AD%E5%8C%BB%E8%8D%AF%E9%AB%98%E8%B4%A8%E9%87%8F%E5%8F%91%E5%B1%95%E8%83%8C%E6%99%AF%E4%B8%8B%E5%AE%9A%E4%BD%8D%E7%9A%84%E9%81%93%E5%9C%B0%E8%8D%AF%E6%9D%90%E4%BA%A7%E5%9C%B0%E6%B5%81%E9%80%9A%E8%B4%A8%E4%BF%9D%E4%BB%93%28%E5%AD%99%E5%A4%A7%E6%AD%A3%29.pdf&nonce=165e1593-aba7-4acf-8aeb-6893e5fe43b5&project_id=7609533211819130920&sign=4152a4f415f9826c2bfe69a0e7d89e0f52e1700c08ee025a6e2e44618303bff2',
    category: 'courseware'
  }
]

// 下载PDF文件（使用原生https/http模块）
function downloadPDF(url, filePath) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http
    const file = fs.createWriteStream(filePath)

    protocol.get(url, (response) => {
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
        fs.unlink(filePath, () => {}) // 删除不完整的文件
        reject(err)
      })
    }).on('error', (err) => {
      fs.unlink(filePath, () => {}) // 删除不完整的文件
      reject(err)
    })
  })
}

// 插入数据库到expert_courses表
async function insertToDatabase(pdfInfo, fileUrl) {
  const query = `
    INSERT INTO expert_courses (
      category,
      title,
      author,
      description,
      file_url,
      views,
      created_at,
      updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
    RETURNING id
  `

  const values = [
    pdfInfo.category,    // category
    pdfInfo.title,       // title
    pdfInfo.author,      // author
    pdfInfo.description, // description
    fileUrl,             // file_url
    0                    // views (初始浏览次数)
  ]

  const result = await pool.query(query, values)
  return result.rows[0].id
}

async function processUploads() {
  console.log('📦 开始批量上传专家课件...')
  console.log(`   共 ${pdfFiles.length} 个文件\n`)

  const uploadDir = path.join(__dirname, '../assets/uploads')
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true })
  }

  for (let i = 0; i < pdfFiles.length; i++) {
    const pdfInfo = pdfFiles[i]
    const uniqueFileName = `${crypto.randomUUID()}.pdf`  // 使用UUID生成唯一文件名
    const localFilePath = path.join(uploadDir, uniqueFileName)

    console.log(`[${i + 1}/${pdfFiles.length}] 处理: ${pdfInfo.title}`)
    console.log(`   作者: ${pdfInfo.author}`)

    try {
      // 检查文件是否已存在
      if (fs.existsSync(localFilePath)) {
        console.log(`   ✅ 文件已存在，跳过下载`)
      } else {
        // 下载文件
        console.log(`   📥 下载文件...`)
        await downloadPDF(pdfInfo.downloadUrl, localFilePath)
        console.log(`   ✅ 下载完成 (文件名: ${uniqueFileName})`)
      }

      // 生成文件URL
      const fileUrl = `/api/files/uploads/${uniqueFileName}`
      console.log(`   🔗 文件URL: ${fileUrl}`)

      // 插入数据库
      console.log(`   💾 保存到数据库...`)
      const id = await insertToDatabase(pdfInfo, fileUrl)
      console.log(`   ✅ 插入成功，ID: ${id}\n`)

    } catch (error) {
      console.error(`   ❌ 处理失败: ${error.message}\n`)
    }
  }

  console.log('\n🎉 批量上传完成！')
  await pool.end()
}

// 执行上传
processUploads().catch(error => {
  console.error('批量上传失败:', error)
  process.exit(1)
})
