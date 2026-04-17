import { FetchClient, Config } from 'coze-coding-dev-sdk';

const config = new Config();
const client = new FetchClient(config);

async function fetchImage() {
  const imageUrl = 'https://code.coze.cn/api/sandbox/coze_coding/file/proxy?expire_time=-1&file_path=assets%2FScreenShot_2026-04-14_154348_363.png&nonce=23c445d1-69b3-4cb2-a013-2b2e42890142&project_id=7609533211819130920&sign=8b6db3ba4c9e5b8a20ab57214e012222af602b8ba5a805d019159377bede636c';

  const response = await client.fetch(imageUrl);

  console.log('Status:', response.status_code);
  console.log('Message:', response.status_message);

  if (response.content && response.content.length > 0) {
    for (const item of response.content) {
      if (item.type === 'image' && item.image) {
        console.log('\nImage Display URL:', item.image.display_url);
        console.log('Image URL:', item.image.image_url);
        console.log('Width:', item.image.width);
        console.log('Height:', item.image.height);
      }
    }
  }
}

fetchImage().catch(console.error);
