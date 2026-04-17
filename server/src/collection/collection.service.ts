import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { SearchClient, Config } from 'coze-coding-dev-sdk';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

// 蒲标网药典查询基础URL
const PUBIAO_BASE_URL = 'https://db2.ouryao.com/yd2025';

@Injectable()
export class CollectionService {

  /**
   * 按年份查询集采品种
   */
  async findByYear(year: string) {
    const query = `
      SELECT
        id,
        variety_seq as "varietySeq",
        year,
        variety_name as "varietyName",
        medical_code as "medicalCode",
        standard,
        description,
        spec_code as "specCode",
        spec,
        spec_requirement as "specRequirement"
      FROM collection_schemes
      WHERE year ILIKE $1
      ORDER BY variety_seq, spec_code
    `;

    const result = await pool.query(query, [`%${year}%`]);

    return {
      code: 200,
      msg: 'success',
      data: result.rows,
    };
  }

  /**
   * 获取所有年份列表
   */
  async getAllYears() {
    const query = `
      SELECT DISTINCT year
      FROM collection_schemes
      WHERE year IS NOT NULL AND year != ''
      ORDER BY year DESC
    `;

    const result = await pool.query(query);

    return {
      code: 200,
      msg: 'success',
      data: result.rows.map(row => row.year),
    };
  }

  /**
   * 获取所有集采品种
   */
  async getAllVarieties() {
    const query = `
      SELECT DISTINCT
        variety_seq as "varietySeq",
        year,
        variety_name as "varietyName",
        medical_code as "medicalCode",
        standard,
        description
      FROM collection_schemes
      WHERE variety_name IS NOT NULL AND variety_name != ''
      ORDER BY year DESC, variety_seq
    `;

    const result = await pool.query(query);

    return {
      code: 200,
      msg: 'success',
      data: result.rows,
    };
  }

  /**
   * 按品种名称查询集采品种
   */
  async findByVarietyName(varietyName: string) {
    const query = `
      SELECT
        id,
        variety_seq as "varietySeq",
        year,
        variety_name as "varietyName",
        medical_code as "medicalCode",
        standard,
        description,
        spec_code as "specCode",
        spec,
        spec_requirement as "specRequirement"
      FROM collection_schemes
      WHERE variety_name ILIKE $1
      ORDER BY year DESC, variety_seq, spec_code
    `;

    const result = await pool.query(query, [`%${varietyName}%`]);

    return {
      code: 200,
      msg: 'success',
      data: result.rows,
    };
  }

  /**
   * 查询2025版药典品种
   * - 输入药材名称 → 从蒲标网获取药典一部完整内容
   * - 数据来源：https://db2.ouryao.com/yd2025/
   */
  async findPharmacopoeia25(keyword?: string) {
    console.log('=== 查询2025版《中国药典》 ===');
    console.log('搜索关键词:', keyword);

    const isHerbName = this.isHerbName(keyword || '');
    
    if (isHerbName && keyword) {
      try {
        // 1. 搜索药材
        const searchUrl = `${PUBIAO_BASE_URL}/index.php?k=${encodeURIComponent(keyword)}`;
        console.log('搜索URL:', searchUrl);

        const searchHtml = await this.fetchUrl(searchUrl);
        
        // 从搜索结果中提取详情页ID
        const idMatch = searchHtml.match(/view\.php\?id=([a-f0-9]{32})/);
        
        if (idMatch && idMatch[1]) {
          const herbId = idMatch[1];
          const detailUrl = `${PUBIAO_BASE_URL}/view.php?id=${herbId}`;
          console.log('详情页URL:', detailUrl);

          // 2. 获取详情页内容
          const detailHtml = await this.fetchUrl(detailUrl);
          
          // 提取正文内容
          const standardContent = this.parsePharmacopoeiaDetail(detailHtml, keyword);

          return {
            code: 200,
            msg: 'success',
            data: {
              keyword: keyword,
              searchType: '药材标准',
              resultTitle: `${keyword} · 中国药典一部`,
              herbInfo: {
                name: keyword,
                standard: standardContent,
              },
              source: '药典一部  药材和饮片',
              officialUrl: detailUrl,
            },
          };
        } else {
          // 未找到药材
          return {
            code: 200,
            msg: 'success',
            data: {
              keyword: keyword,
              searchType: '药材标准',
              resultTitle: `${keyword} · 中国药典一部`,
              herbInfo: {
                name: keyword,
                standard: `未找到"${keyword}"的药典信息。\n\n可能的原因：\n1. 该药材名称不在2025版药典一部中\n2. 药材名称输入有误\n\n建议：请核对药材名称后重试。`,
              },
              source: '药典一部  药材和饮片',
              officialUrl: PUBIAO_BASE_URL,
            },
          };
        }
      } catch (error) {
        console.error('查询药典失败:', error);
        return {
          code: 500,
          msg: '查询失败，请稍后重试',
          data: null,
        };
      }
    } else if (keyword && keyword.trim()) {
      // 凡例查询
      try {
        const searchUrl = `${PUBIAO_BASE_URL}/index.php?k=${encodeURIComponent(keyword)}`;
        const html = await this.fetchUrl(searchUrl);
        
        // 简单提取内容
        const textContent = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

        return {
          code: 200,
          msg: 'success',
          data: {
            keyword: keyword,
            searchType: '凡例',
            resultTitle: '药典凡例',
            aiSummary: textContent.substring(0, 500) || '暂未找到相关信息。',
          },
        };
      } catch (error) {
        console.error('查询凡例失败:', error);
        return {
          code: 500,
          msg: '查询失败，请稍后重试',
          data: null,
        };
      }
    } else {
      return {
        code: 200,
        msg: 'success',
        data: {
          keyword: '',
          searchType: '',
          resultTitle: '',
          herbInfo: null,
        },
      };
    }
  }

  /**
   * 使用 Node.js 原生 fetch 获取网页内容
   */
  private async fetchUrl(url: string): Promise<string> {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.text();
  }

  /**
   * 解析药典详情页，提取正文内容，保留原始格式
   */
  private parsePharmacopoeiaDetail(html: string, herbName: string): string {
    // 1. 提取 content_text 区域的内容（更精确的匹配）
    // 匹配从 id="content_text" 开始到对应的 </div> 结束
    const contentStartMatch = html.match(/id="content_text"[^>]*>/i);
    if (!contentStartMatch) {
      return this.parseFallback(html, herbName);
    }
    
    const startIdx = contentStartMatch.index! + contentStartMatch[0].length;
    
    // 找到对应的结束 div（通过计数配对）
    let divDepth = 1;
    let endIdx = startIdx;
    const searchStr = html.substring(startIdx);
    for (let i = 0; i < searchStr.length && divDepth > 0; i++) {
      if (searchStr[i] === '<' && searchStr.substring(i, i + 4) === '<div') {
        divDepth++;
      } else if (searchStr[i] === '<' && searchStr.substring(i, i + 5) === '</div') {
        divDepth--;
        if (divDepth === 0) {
          endIdx = startIdx + i;
          break;
        }
      }
    }
    
    let contentHtml = html.substring(startIdx, endIdx);
    
    // 2. 去除script和style
    contentHtml = contentHtml.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    contentHtml = contentHtml.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
    
    // 3. 处理 <h1> 标签（药材名）
    contentHtml = contentHtml.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n$1\n');
    
    // 4. 处理 <p><i> 标签（拼音和拉丁名，每个单独一行）
    contentHtml = contentHtml.replace(/<p[^>]*>\s*<i[^>]*>([\s\S]*?)<\/i>\s*<\/p>/gi, '\n$1\n');
    
    // 5. 处理 <p><strong> 标签（加粗标题，如【性状】）
    contentHtml = contentHtml.replace(/<p[^>]*>\s*<strong[^>]*>([\s\S]*?)<\/strong>/gi, '\n$1');
    
    // 6. 处理行内的 <strong> 标签
    contentHtml = contentHtml.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '$1');
    
    // 7. 处理 <i> 标签（斜体内容）
    contentHtml = contentHtml.replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, '$1');
    
    // 8. 处理 <p> 标签（普通段落）
    contentHtml = contentHtml.replace(/<p[^>]*>/gi, '\n');
    contentHtml = contentHtml.replace(/<\/p>/gi, '\n');
    
    // 9. 处理 <br> 标签
    contentHtml = contentHtml.replace(/<br\s*\/?>/gi, '\n');
    
    // 10. 移除其他所有HTML标签
    contentHtml = contentHtml.replace(/<[^>]+>/g, '');
    
    // 11. 处理HTML实体
    contentHtml = contentHtml.replace(/&nbsp;/g, ' ');
    contentHtml = contentHtml.replace(/&lt;/g, '<');
    contentHtml = contentHtml.replace(/&gt;/g, '>');
    contentHtml = contentHtml.replace(/&amp;/g, '&');
    contentHtml = contentHtml.replace(/&quot;/g, '"');
    contentHtml = contentHtml.replace(/&#039;/g, "'");
    
    // 12. 找到药材名起始位置
    const herbNameIndex = contentHtml.indexOf(herbName);
    let startIndex = herbNameIndex !== -1 ? herbNameIndex : 0;
    
    // 13. 找到结束位置
    const endPatterns = ['审核人：', '纠错反馈', '以上内容仅用于学习交流', '(c)蒲标网', '津ICP备'];
    let endIndex = contentHtml.length;
    for (const pattern of endPatterns) {
      const idx = contentHtml.indexOf(pattern);
      if (idx !== -1 && idx < endIndex) {
        endIndex = idx;
      }
    }
    
    let content = contentHtml.substring(startIndex, endIndex).trim();
    
    // 14. 清理多余空行，但保留段落结构
    content = content.replace(/\n{3,}/g, '\n\n');
    
    // 15. 清理每行首尾空白
    const lines = content.split('\n');
    const cleanedLines = lines.map(line => line.trim()).filter(line => line.length > 0);
    content = cleanedLines.join('\n\n');
    
    if (content.length < 100) {
      return this.parseFallback(html, herbName);
    }
    
    return content;
  }
  
  /**
   * 备用解析方法
   */
  private parseFallback(html: string, herbName: string): string {
    // 简单提取文本
    let text = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
    text = text.replace(/<[^>]+>/g, '\n');
    text = text.replace(/&nbsp;/g, ' ');
    text = text.replace(/\n{3,}/g, '\n\n');
    
    const herbNameIndex = text.indexOf(herbName);
    const startIdx = herbNameIndex !== -1 ? herbNameIndex : 0;
    
    const endPatterns = ['审核人：', '纠错反馈', '(c)蒲标网'];
    let endIdx = text.length;
    for (const pattern of endPatterns) {
      const idx = text.indexOf(pattern);
      if (idx !== -1 && idx < endIdx) {
        endIdx = idx;
      }
    }
    
    const content = text.substring(startIdx, endIdx).trim();
    return content.length > 100 ? content : `获取药典内容失败，请稍后重试或访问：${PUBIAO_BASE_URL}`;
  }

  /**
   * 判断输入是否为药材名称
   * 常见药材名称关键词列表
   */
  private isHerbName(input: string): boolean {
    // 空字符串不是药材名称
    const trimmedInput = input.trim();
    if (!trimmedInput) {
      return false;
    }

    // 常见药材名称（部分示例）
    const commonHerbs = [
      '人参', '黄芪', '当归', '甘草', '白芍', '川芎', '茯苓', '白术', '熟地', '生地',
      '枸杞', '丹参', '三七', '天麻', '杜仲', '黄连', '黄芩', '黄柏', '大黄', '何首乌',
      '金银花', '连翘', '板蓝根', '大青叶', '鱼腥草', '蒲公英', '野菊花', '夏枯草',
      '柴胡', '葛根', '升麻', '蔓荆子', '菊花', '桑叶', '薄荷', '牛蒡子', '蝉蜕',
      '防风', '荆芥', '羌活', '独活', '细辛', '白芷', '藁本', '苍耳子', '辛夷',
      '麻黄', '桂枝', '紫苏', '生姜', '香薷', '葱白', '淡豆豉', '浮萍',
      '石膏', '知母', '栀子', '天花粉', '芦根', '淡竹叶', '西瓜翠衣',
      '黄芩', '黄连', '黄柏', '龙胆草', '秦皮', '苦参', '白鲜皮', '椿皮',
      '生地黄', '玄参', '牡丹皮', '赤芍', '紫草', '水牛角', '青蒿', '地骨皮', '银柴胡', '胡黄连',
      '大黄', '芒硝', '番泻叶', '芦荟', '火麻仁', '郁李仁', '甘遂', '京大戟', '芫花', '牵牛子',
      '独活', '威灵仙', '防己', '秦艽', '络石藤', '木瓜', '桑寄生', '五加皮', '蕲蛇', '乌梢蛇',
      '苍术', '厚朴', '藿香', '佩兰', '砂仁', '白豆蔻', '草豆蔻', '草果', '薏苡仁',
      '泽泻', '茯苓', '猪苓', '车前子', '滑石', '木通', '通草', '瞿麦', '扁蓄', '海金沙',
      '附子', '干姜', '肉桂', '吴茱萸', '小茴香', '丁香', '高良姜', '胡椒', '花椒', '荜茇',
      '陈皮', '青皮', '枳实', '枳壳', '木香', '香附', '乌药', '沉香', '檀香', '川楝子',
      '山楂', '神曲', '麦芽', '谷芽', '莱菔子', '鸡内金', '使君子', '苦楝皮', '槟榔', '南瓜子',
      '仙鹤草', '白及', '三七', '茜草', '蒲黄', '艾叶', '槐花', '侧柏叶', '白茅根', '藕节',
      '川芎', '郁金', '姜黄', '乳香', '没药', '五灵脂', '延胡索', '丹参', '益母草', '红花',
      '半夏', '天南星', '白附子', '白芥子', '皂荚', '旋覆花', '白前', '前胡', '桔梗', '川贝母',
      '杏仁', '紫苏子', '百部', '紫菀', '款冬花', '枇杷叶', '桑白皮', '葶苈子', '白果', '洋金花',
      '龙骨', '牡蛎', '朱砂', '磁石', '琥珀', '酸枣仁', '柏子仁', '远志', '合欢皮', '夜交藤',
      '人参', '党参', '太子参', '黄芪', '白术', '山药', '白扁豆', '甘草', '大枣', '饴糖',
      '鹿茸', '巴戟天', '淫羊藿', '仙茅', '肉苁蓉', '锁阳', '杜仲', '续断', '补骨脂', '益智仁',
      '菟丝子', '沙苑子', '核桃仁', '韭菜子', '蛤蚧', '冬虫夏草', '紫河车', '海狗肾', '海马',
      '当归', '熟地黄', '何首乌', '白芍', '阿胶', '龙眼肉', '桑椹', '黑芝麻', '枸杞子', '女贞子',
      '北沙参', '南沙参', '麦冬', '天冬', '石斛', '玉竹', '黄精', '百合', '墨旱莲', '龟甲', '鳖甲',
      '五味子', '乌梅', '五倍子', '罂粟壳', '诃子', '肉豆蔻', '赤石脂', '禹余粮', '浮小麦', '麻黄根',
      '常山', '瓜蒂', '胆矾', '藜芦', '雄黄', '硫黄', '白矾', '蛇床子', '大风子', '土荆皮',
      '硫黄', '雄黄', '砒石', '轻粉', '升药', '铅丹', '炉甘石', '硼砂',
    ];

    // 检查输入是否匹配药材名称（精确匹配或包含关系）
    return commonHerbs.some(herb => 
      trimmedInput === herb || 
      trimmedInput.includes(herb)
    );
  }
}
