const http = require('http');

console.log('=== 测试GAP基地API接口 ===\n');

// 测试1: 按药材名称查询
console.log('测试1: 按药材名称查询（金银花）');

const options1 = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/gap/by-herb?herbName=' + encodeURIComponent('金银花'),
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
  }
};

const req1 = http.request(options1, (res) => {
  console.log(`状态码: ${res.statusCode}`);

  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    try {
      const jsonData = JSON.parse(data);
      if (jsonData.code === 200) {
        console.log(`✅ 查询成功，共 ${jsonData.data.length} 条记录`);
        if (jsonData.data.length > 0) {
          console.log('  第一条记录:');
          const item = jsonData.data[0];
          console.log(`    药材: ${item.herbName}`);
          console.log(`    药企: ${item.companyName}`);
          console.log(`    供应商: ${item.supplierName}`);
          console.log(`    面积: ${item.baseArea} 亩`);
        }
      } else {
        console.log(`❌ 查询失败: ${jsonData.msg}`);
      }
    } catch (e) {
      console.log(data);
    }
  });
});

req1.on('error', (error) => {
  console.error('请求错误:', error);
});

req1.end();

// 测试2: 获取所有药材品种列表
setTimeout(() => {
  console.log('\n测试2: 获取所有药材品种列表');

  const options2 = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/gap/herbs',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  };

  const req2 = http.request(options2, (res) => {
    console.log(`状态码: ${res.statusCode}`);

    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const jsonData = JSON.parse(data);
        if (jsonData.code === 200) {
          console.log(`✅ 查询成功，共 ${jsonData.data.length} 个品种`);
          console.log('  前10个品种:');
          jsonData.data.slice(0, 10).forEach((herb, index) => {
            console.log(`    ${index + 1}. ${herb}`);
          });
        } else {
          console.log(`❌ 查询失败: ${jsonData.msg}`);
        }
      } catch (e) {
        console.log(data);
      }
    });
  });

  req2.on('error', (error) => {
    console.error('请求错误:', error);
  });

  req2.end();
}, 1000);

// 测试3: 按药企名称查询
setTimeout(() => {
  console.log('\n测试3: 按药企名称查询（广东一方制药有限公司）');

  const options3 = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/gap/by-company?companyName=' + encodeURIComponent('广东一方制药有限公司'),
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    }
  };

  const req3 = http.request(options3, (res) => {
    console.log(`状态码: ${res.statusCode}`);

    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        const jsonData = JSON.parse(data);
        if (jsonData.code === 200) {
          console.log(`✅ 查询成功，共 ${jsonData.data.length} 条记录`);
          if (jsonData.data.length > 0) {
            console.log('  第一条记录:');
            const item = jsonData.data[0];
            console.log(`    药材: ${item.herbName}`);
            console.log(`    药企: ${item.companyName}`);
            console.log(`    检查结果: ${item.inspectionResult}`);
          }
        } else {
          console.log(`❌ 查询失败: ${jsonData.msg}`);
        }
      } catch (e) {
        console.log(data);
      }
    });
  });

  req3.on('error', (error) => {
    console.error('请求错误:', error);
  });

  req3.end();
}, 2000);
