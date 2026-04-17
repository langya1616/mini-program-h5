const fs = require('fs');

const filePath = '/tmp/xianxian.xlsx';
const buffer = fs.readFileSync(filePath);

console.log('文件前 512 字节的十六进制内容：');
console.log('='.repeat(80));

// 显示前 512 字节
const hexString = buffer.slice(0, 512).toString('hex');

// 格式化输出：每行 16 字节
for (let i = 0; i < hexString.length; i += 32) {
  const chunk = hexString.slice(i, i + 32);
  const offset = i / 2;
  const hexParts = [];
  for (let j = 0; j < chunk.length; j += 2) {
    hexParts.push(chunk.slice(j, j + 2));
  }
  const hexLine = hexParts.join(' ');
  const asciiLine = buffer.slice(offset, offset + 16).toString('ascii')
    .replace(/[\x00-\x1F\x7F-\xFF]/g, '.');
  console.log(`${offset.toString(16).padStart(8, '0')}  ${hexLine.padEnd(48)}  ${asciiLine}`);
}

console.log('\n\n文件签名识别：');
console.log('='.repeat(80));

// 检查常见文件签名
const signatures = [
  { name: 'XLSX (ZIP)', signature: '50 4B 03 04', match: buffer.slice(0, 4).toString('hex').toLowerCase() === '504b0304' },
  { name: 'XLS (OLE2)', signature: 'D0 CF 11 E0', match: buffer.slice(0, 4).toString('hex').toLowerCase() === 'd0cf11e0' },
  { name: 'HTML', signature: '3C 21 44 4F 43 54 59 50 45', match: buffer.slice(0, 512).toString('ascii').toLowerCase().includes('<!doctype') || buffer.slice(0, 512).toString('ascii').toLowerCase().includes('<html') },
  { name: 'HTML (简)', signature: '3C 68 74 6D 6C', match: buffer.slice(0, 512).toString('ascii').toLowerCase().includes('<html') },
];

signatures.forEach(sig => {
  console.log(`${sig.name.padEnd(20)}: ${sig.match ? '✓ 匹配' : '✗ 不匹配'}`);
});

// 检查是否是 HTML 文件
const content = buffer.slice(0, 1024).toString('utf-8');
if (content.toLowerCase().includes('<html') || content.toLowerCase().includes('<table')) {
  console.log('\n⚠️  检测到 HTML 内容！');
  console.log('文件前 1024 字节的文本内容：');
  console.log(content);
}
