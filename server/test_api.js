const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/xianxian/herbs-by-region?region=' + encodeURIComponent('湖北'),
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
  }
};

const req = http.request(options, (res) => {
  console.log(`状态码: ${res.statusCode}`);
  console.log(`响应头: ${JSON.stringify(res.headers)}`);

  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('\n响应体:');
    try {
      const jsonData = JSON.parse(data);
      console.log(JSON.stringify(jsonData, null, 2));

      if (jsonData.code === 200) {
        console.log(`\n品种总数: ${jsonData.data.length} 个`);
        console.log('\n品种列表:');
        jsonData.data.forEach((item, index) => {
          console.log(`${index + 1}. ${item.herbName}`);
        });
      }
    } catch (e) {
      console.log(data);
    }
  });
});

req.on('error', (error) => {
  console.error('请求错误:', error);
});

req.end();
