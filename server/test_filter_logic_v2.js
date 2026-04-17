// 测试修复后的过滤逻辑

const herbName = '川牛膝';

const commonHerbs = [
  '党参', '当归', '黄芪', '甘草', '大黄', '黄连', '黄柏', '黄芩', '黄精',
  '白术', '白芍', '白芷', '白及', '白茅根',
  '柴胡', '桔梗', '牛膝', '独活', '玄参',
  '板蓝根', '蒲公英', '射干', '苦参', '秦艽',
  '地黄', '生地黄', '熟地黄', '北沙参', '南沙参',
  '丹参', '赤芍', '牡丹皮', '紫苏叶', '荆芥',
  '防风', '羌活', '前胡', '白前', '紫苑',
  '麦冬', '天冬', '远志', '合欢皮', '桑白皮',
  '杜仲', '厚朴', '肉桂', '陈皮',
  '半夏', '天麻', '南星', '胆南星', '川贝母',
  '浙贝母', '瓜蒌', '天花粉', '葛根',
  '升麻', '川芎',
  '藁本', '细辛', '苍术',
  '苦地丁'
];

let foundCount = 0;
let foundHerbs = [];

for (const herb of commonHerbs) {
  if (herbName.includes(herb) && herbName !== herb) {
    foundCount++;
    foundHerbs.push(herb);
  }
}

console.log(`测试品种: ${herbName}`);
console.log(`包含的常见药材名称（不等于自身）: ${foundHerbs.join(', ') || '无'}`);
console.log(`foundCount: ${foundCount}`);
console.log(`是否被过滤: ${foundCount >= 2 ? '是' : '否'}`);

console.log('\n=== 检查每个匹配项 ===');
commonHerbs.forEach(herb => {
  if (herbName.includes(herb)) {
    console.log(`"${herbName}" 包含 "${herb}": true${herbName !== herb ? ' (且不等于)' : ' (等于)'}`);
  }
});

console.log('\n=== 测试其他品种 ===');
const testHerbs = ['地黄北沙参', '白术板蓝根', '蒲公英苦地丁', '川牛膝', '天麻', '杜仲'];
testHerbs.forEach(herb => {
  let count = 0;
  for (const h of commonHerbs) {
    if (herb.includes(h) && herb !== h) {
      count++;
    }
  }
  console.log(`${herb}: foundCount=${count}, 是否过滤=${count >= 2 ? '是' : '否'}`);
});
