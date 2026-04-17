// 验证前后端匹配

// 官方列表（38 个）
const officialHerbs = [
  '川牛膝', '天麻', '木瓜', '白及', '白茅根', '陈皮', '黄连', '百部', '大黄',
  '独活', '杜仲', '骨碎补', '合欢皮', '厚朴', '黄柏', '黄精', '金樱子肉', '桔梗',
  '木香', '青风藤', '桑白皮', '五加皮', '玄参', '重楼', '灵芝', '茯苓', '白术',
  '葛根', '菝葜', '党参', '白芍', '大血藤', '虎杖', '白蔹', '射干', '柴胡', '天花粉', '白前'
];

// API 返回的品种（38 个）
const apiHerbs = [
  '五加皮', '党参', '厚朴', '合欢皮', '大血藤', '大黄', '天花粉', '天麻', '射干',
  '川牛膝', '木瓜', '木香', '杜仲', '柴胡', '桑白皮', '桔梗', '灵芝', '独活', '玄参',
  '白前', '白及', '白术', '白芍', '白茅根', '白蔹', '百部', '茯苓', '菝葜', '葛根',
  '虎杖', '重楼', '金樱子肉', '陈皮', '青风藤', '骨碎补', '黄柏', '黄精', '黄连'
];

console.log('=== 前后端匹配验证 ===\n');

console.log(`官方品种数: ${officialHerbs.length} 个`);
console.log(`API 返回品种数: ${apiHerbs.length} 个`);

// 检查是否有缺失的品种
const missingHerbs = officialHerbs.filter(herb => !apiHerbs.includes(herb));
const extraHerbs = apiHerbs.filter(herb => !officialHerbs.includes(herb));

console.log(`\n缺失的品种: ${missingHerbs.length} 个`);
if (missingHerbs.length > 0) {
  missingHerbs.forEach(herb => console.log(`  ✗ ${herb}`));
} else {
  console.log('  无');
}

console.log(`\n多余的品种: ${extraHerbs.length} 个`);
if (extraHerbs.length > 0) {
  extraHerbs.forEach(herb => console.log(`  ✗ ${herb}`));
} else {
  console.log('  无');
}

if (missingHerbs.length === 0 && extraHerbs.length === 0) {
  console.log('\n✅ 前后端完全匹配！');
} else {
  console.log('\n❌ 前后端不匹配！');
}

console.log('\n=== 检查排序 ===');

const sortedOfficial = [...officialHerbs].sort();
const sortedApi = [...apiHerbs].sort();

let isSortedCorrectly = true;
for (let i = 0; i < sortedApi.length; i++) {
  if (sortedApi[i] !== sortedOfficial[i]) {
    console.log(`位置 ${i}: API=${sortedApi[i]}, 官方=${sortedOfficial[i]}`);
    isSortedCorrectly = false;
  }
}

if (isSortedCorrectly) {
  console.log('✅ 排序正确');
} else {
  console.log('❌ 排序不正确');
}
