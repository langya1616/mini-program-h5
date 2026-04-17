import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { SearchClient, Config } from 'coze-coding-dev-sdk';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

interface HerbData {
  name: string;
  origin?: string;
  province: string;
  productionArea?: string;
  source?: string; // 数据来源：政府文件URL
}

@Injectable()
export class HerbSyncService {
  private searchClient: SearchClient;

  constructor() {
    const config = new Config();
    this.searchClient = new SearchClient(config);
  }

  /**
   * 同步各省份道地药材目录
   * 只获取2025-2026年政府发布的数据
   */
  async syncProvinceHerbCatalogs() {
    console.log('开始同步各省份道地药材目录...');
    
    const results = {
      totalNewHerbs: 0,
      totalUpdatedProductions: 0,
      provinces: [] as { province: string; herbs: number; source: string }[],
    };

    // 已知需要搜索的省份目录（2025-2026年政府发布）
    const provinceCatalogs = [
      { province: '湖北', searchQuery: '湖北省道地药材目录 第一批 2025 药材名单 site:gov.cn OR site:hubei.gov.cn' },
      { province: '安徽', searchQuery: '安徽省道地药材目录 第一批 药材名单 2025 site:gov.cn OR site:ah.gov.cn' },
      { province: '甘肃', searchQuery: '甘肃省道地中药材目录 第一批 2025 site:gov.cn OR site:gansu.gov.cn' },
      { province: '海南', searchQuery: '海南省道地药材名录 2025版 site:gov.cn OR site:hainan.gov.cn' },
    ];

    for (const catalog of provinceCatalogs) {
      try {
        console.log(`正在处理: ${catalog.province}`);
        
        // 搜索该省份的道地药材目录
        const searchResult = await this.searchClient.advancedSearch(catalog.searchQuery, {
          count: 10,
          needSummary: true,
          needContent: true,
          timeRange: '1y', // 最近一年
        });
        
        if (searchResult.web_items && searchResult.web_items.length > 0) {
          // 尝试从搜索结果中提取药材信息
          const herbData = await this.extractHerbsFromSearchResults(catalog.province, searchResult.web_items);
          
          if (herbData.length > 0) {
            // 保存到数据库
            const saveResult = await this.saveHerbsToDatabase(herbData, catalog.province);
            
            results.provinces.push({
              province: catalog.province,
              herbs: herbData.length,
              source: searchResult.web_items[0].url || ''
            });
            
            results.totalNewHerbs += saveResult.newHerbs;
            results.totalUpdatedProductions += saveResult.updatedProductions;
          }
        }
      } catch (error) {
        console.error(`处理 ${catalog.province} 时出错:`, error);
      }
    }

    return {
      code: 200,
      msg: 'success',
      data: results
    };
  }

  /**
   * 从搜索结果中提取药材信息
   */
  private async extractHerbsFromSearchResults(province: string, webItems: any[]): Promise<HerbData[]> {
    const herbs: HerbData[] = [];
    
    for (const item of webItems) {
      // 从摘要中提取药材名称
      const herbNames = this.extractHerbNamesFromText(item.snippet || '', province);
      
      for (const herbName of herbNames) {
        if (!herbs.find(h => h.name === herbName)) {
          herbs.push({
            name: herbName,
            province: province,
            source: item.url
          });
        }
      }
      
      // 如果有完整内容，也从中提取
      if (item.content) {
        const moreHerbs = this.extractHerbNamesFromText(item.content, province);
        for (const herbName of moreHerbs) {
          if (!herbs.find(h => h.name === herbName)) {
            herbs.push({
              name: herbName,
              province: province,
              source: item.url
            });
          }
        }
      }
    }
    
    return herbs;
  }

  /**
   * 从文本中提取药材名称
   */
  private extractHerbNamesFromText(text: string, province: string): string[] {
    const herbs: string[] = [];
    
    // 常见药材名称列表（用于匹配）
    const commonHerbPatterns = [
      '艾叶', '半夏', '黄连', '天麻', '茯苓', '灵芝',
      '当归', '黄芪', '党参', '甘草', '大黄', '柴胡',
      '丹参', '三七', '人参', '白术', '白芍', '川芎',
      '麦冬', '延胡索', '浙贝母', '杭菊花', '杭白芍',
      '玄参', '温郁金', '白芷', '牛膝', '独活',
      '杜仲', '厚朴', '黄柏', '枳壳', '枳实',
      '陈皮', '青皮', '佛手', '香橼', '沉香',
      '降香', '益智', '胡椒', '胆木', '裸花紫珠',
      '牛耳枫', '槟榔', '益智仁', '巴戟天', '肉桂',
      '砂仁', '草果', '豆蔻', '诃子', '血竭',
      '苏木', '儿茶', '芦荟', '番泻叶', '丁香',
      '八角', '肉豆蔻', '草豆蔻', '红豆蔻',
      '高良姜', '干姜', '姜黄', '莪术', '郁金',
      '泽泻', '石斛', '玉竹', '黄精', '百合',
      '天冬', '北沙参', '南沙参', '明党参', '太子参',
      '西洋参', '刺五加', '红景天', '绞股蓝', '雪莲',
      '蛤蚧', '鹿茸', '麝香', '牛黄', '蜂蜜',
      '阿胶', '鳖甲', '龟甲', '珍珠', '牡蛎',
      '海螵蛸', '石决明', '瓦楞子', '蛤壳', '昆布',
      '海藻', '海马', '海龙', '蕲艾', '福白菊',
      '茅岩莓', '五峰参', '神农香菊', '湖北贝母',
      '资丘木瓜', '紫油厚朴', '窑归', '板桥党参',
      '襄阳麦冬', '利川黄连', '英山苍术', '罗田茯苓',
      '宣恩当阳', '巴东独活', '鹤峰葛仙米', '五倍子',
      '山银花', '吴茱萸', '何首乌', '金银花', '菊花',
      '红花', '西红花', '牡丹皮', '白鲜皮', '秦皮',
      '苦参', '龙胆草', '白头翁', '地榆', '槐花',
      '侧柏叶', '仙鹤草', '白及', '三七花', '三七叶',
      '绞股蓝', '鱼腥草', '败酱草', '蒲公英', '野菊花',
      '紫花地丁', '穿心莲', '白花蛇舌草', '半枝莲',
      '茵陈', '青蒿', '地骨皮', '银柴胡', '胡黄连',
    ];
    
    // 从文本中匹配药材名称
    for (const herbName of commonHerbPatterns) {
      if (text.includes(herbName)) {
        if (!herbs.includes(herbName)) {
          herbs.push(herbName);
        }
      }
    }
    
    // 尝试匹配数字+种药材的模式
    const countMatch = text.match(/(\d+)\s*种\s*(?:中药材|道地药材|药材)/);
    if (countMatch) {
      console.log(`发现 ${countMatch[1]} 种药材的描述`);
    }
    
    // 尝试匹配列举模式的药材（逗号或顿号分隔）
    const listPatterns = [
      /包括[：:]\s*([^。]+)/g,
      /分别为[：:]\s*([^。]+)/g,
      /药材[：:]\s*([^。]+)/g,
      /目录[：:]\s*([^。]+)/g,
    ];
    
    for (const pattern of listPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        if (match[1]) {
          const items = match[1].split(/[、，,\n]/).map(s => s.trim()).filter(s => s.length >= 2 && s.length <= 10);
          for (const item of items) {
            // 简单验证是否像药材名（中文，不含数字）
            if (/^[\u4e00-\u9fa5]+$/.test(item) && !/\d/.test(item)) {
              if (!herbs.includes(item)) {
                herbs.push(item);
              }
            }
          }
        }
      }
    }
    
    return herbs;
  }

  /**
   * 保存药材数据到数据库
   * 如果药材已存在（用户上传），则跳过
   * 如果药材不存在，则新增
   * 如果道地产区不存在，则新增
   */
  private async saveHerbsToDatabase(herbs: HerbData[], province: string) {
    let newHerbs = 0;
    let updatedProductions = 0;
    
    for (const herb of herbs) {
      try {
        // 检查药材是否已存在
        const existingHerb = await pool.query(
          'SELECT id, name FROM herbs WHERE name = $1',
          [herb.name]
        );
        
        let herbId: number;
        
        if (existingHerb.rows.length === 0) {
          // 药材不存在，新增
          const insertResult = await pool.query(
            'INSERT INTO herbs (name, origin, created_at) VALUES ($1, $2, NOW()) RETURNING id',
            [herb.name, herb.origin || '']
          );
          herbId = insertResult.rows[0].id;
          newHerbs++;
          console.log(`新增药材: ${herb.name}`);
        } else {
          // 药材已存在（用户上传），保留原有数据
          herbId = existingHerb.rows[0].id;
          console.log(`药材已存在，保留原有数据: ${herb.name}`);
        }
        
        // 检查道地产区是否已存在
        const existingProduction = await pool.query(
          'SELECT id FROM herb_productions WHERE herb_id = $1 AND province = $2',
          [herbId, herb.province]
        );
        
        if (existingProduction.rows.length === 0) {
          // 道地产区不存在，新增
          await pool.query(
            'INSERT INTO herb_productions (herb_id, province, production_area, created_at) VALUES ($1, $2, $3, NOW())',
            [herbId, herb.province, herb.productionArea || '']
          );
          updatedProductions++;
          console.log(`新增道地产区: ${herb.name} - ${herb.province}`);
        }
      } catch (error) {
        console.error(`保存药材 ${herb.name} 时出错:`, error);
      }
    }
    
    return { newHerbs, updatedProductions };
  }

  /**
   * 搜索并同步指定省份的道地药材目录
   */
  async syncProvinceHerbs(province: string) {
    console.log(`开始同步 ${province} 的道地药材目录...`);
    
    const searchQuery = `${province}省道地药材目录 2025 2026 政府发布 药材名单 site:gov.cn`;
    
    try {
      const searchResult = await this.searchClient.advancedSearch(searchQuery, {
        count: 15,
        needSummary: true,
        needContent: true,
        timeRange: '1y',
      });
      
      if (!searchResult.web_items || searchResult.web_items.length === 0) {
        return {
          code: 404,
          msg: `未找到 ${province} 的道地药材目录`,
          data: null
        };
      }
      
      // 提取药材信息
      const herbs = await this.extractHerbsFromSearchResults(province, searchResult.web_items);
      
      if (herbs.length === 0) {
        return {
          code: 404,
          msg: `未能从搜索结果中提取 ${province} 的药材信息`,
          data: null
        };
      }
      
      // 保存到数据库
      const saveResult = await this.saveHerbsToDatabase(herbs, province);
      
      return {
        code: 200,
        msg: 'success',
        data: {
          province,
          herbsFound: herbs.length,
          newHerbs: saveResult.newHerbs,
          updatedProductions: saveResult.updatedProductions,
          sources: searchResult.web_items.slice(0, 3).map(item => ({
            title: item.title,
            url: item.url
          }))
        }
      };
    } catch (error) {
      console.error(`同步 ${province} 道地药材目录时出错:`, error);
      return {
        code: 500,
        msg: `同步失败: ${error}`,
        data: null
      };
    }
  }

  /**
   * 获取已知省份列表
   */
  getKnownProvinces() {
    return [
      { province: '湖北', publishDate: '2025-12', count: 69, status: '已发布' },
      { province: '安徽', publishDate: '2025-07', count: 73, status: '已发布' },
      { province: '甘肃', publishDate: '2025-10', status: '已发布' },
      { province: '海南', publishDate: '2025-08', count: 45, status: '已发布' },
      { province: '云南', publishDate: '待查询', status: '待同步' },
      { province: '四川', publishDate: '待查询', status: '待同步' },
      { province: '广东', publishDate: '待查询', status: '待同步' },
      { province: '浙江', publishDate: '待查询', status: '待同步' },
      { province: '河南', publishDate: '待查询', status: '待同步' },
      { province: '山东', publishDate: '待查询', status: '待同步' },
    ];
  }
}
