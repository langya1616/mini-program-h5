import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import * as xlsx from 'xlsx';
import * as https from 'https';
import * as http from 'http';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

export interface HerbImportData {
  name: string;
  provinces: string[];
}

@Injectable()
export class HerbsService {
  /**
   * 按药材名称查询道地产区
   * @param name 药材名称（支持模糊搜索）
   */
  async findByHerbName(name: string) {
    // 先查找匹配的药材
    const herbsResult = await pool.query(
      `SELECT * FROM herbs WHERE name ILIKE $1 ORDER BY name ASC`,
      [`%${name}%`]
    );

    if (herbsResult.rows.length === 0) {
      return { code: 200, msg: 'success', data: [] };
    }

    // 获取所有匹配药材的 ID
    const herbIds = herbsResult.rows.map((h) => h.id);

    // 查询这些药材的道地产区
    const productionsResult = await pool.query(
      `SELECT * FROM herb_productions WHERE herb_id = ANY($1) ORDER BY province ASC`,
      [herbIds]
    );

    // 组装数据
    const result = herbsResult.rows.map((herb) => {
      const herbProductions = productionsResult.rows.filter((p) => p.herb_id === herb.id);
      return {
        id: herb.id,
        name: herb.name,
        origin: herb.origin,
        productions: herbProductions.map((p) => ({
          province: p.province,
          productionArea: p.production_area,
        })),
      };
    });

    return { code: 200, msg: 'success', data: result };
  }

  /**
   * 按省份查询道地药材
   * @param province 省份名称
   * @param city 地市名称（可选）
   * @param district 县区名称（可选）
   */
  async findByProvince(province: string, city?: string, district?: string) {
    // 构建 SQL 查询条件
    let whereConditions: string[] = ['hp.province ILIKE $1'];
    let params: any[] = [`%${province}%`];
    let paramIndex = 2;

    // 添加地市筛选条件（排除空字符串和字符串"undefined"）
    if (city && city.trim() && city !== 'undefined') {
      whereConditions.push(`hp.production_area ILIKE $${paramIndex}`);
      params.push(`%${city.trim()}%`);
      paramIndex++;
    }

    // 添加县区筛选条件（排除空字符串和字符串"undefined"）
    if (district && district.trim() && district !== 'undefined') {
      whereConditions.push(`hp.production_area ILIKE $${paramIndex}`);
      params.push(`%${district.trim()}%`);
      paramIndex++;
    }

    const whereClause = whereConditions.join(' AND ');

    // 查询符合条件的道地产区
    const query = `
      SELECT hp.*, h.name as herb_name, h.origin as herb_origin
      FROM herb_productions hp
      JOIN herbs h ON hp.herb_id = h.id
      WHERE ${whereClause}
    `;

    const productionsResult = await pool.query(query, params);

    if (productionsResult.rows.length === 0) {
      return { code: 200, msg: 'success', data: [] };
    }

    // 组装数据
    const result = productionsResult.rows.map((row) => ({
      id: row.herb_id,
      name: row.herb_name,
      origin: row.herb_origin,
      province: row.province,
      productionArea: row.production_area,
    }));

    return { code: 200, msg: 'success', data: result };
  }

  /**
   * 获取所有药材列表（用于前端下拉选择）
   */
  async getAllHerbs() {
    const result = await pool.query(
      `SELECT id, name FROM herbs ORDER BY name ASC`
    );

    return { code: 200, msg: 'success', data: result.rows };
  }

  /**
   * 获取所有省份列表（用于前端下拉选择）
   */
  async getAllProvinces() {
    const result = await pool.query(
      `SELECT DISTINCT province FROM herb_productions ORDER BY province ASC`
    );

    const provinces = result.rows.map((row) => row.province);
    return { code: 200, msg: 'success', data: provinces };
  }

  /**
   * 从URL下载Excel文件并导入数据
   * @param fileUrl Excel文件的URL
   */
  async importFromExcelUrl(fileUrl: string) {
    console.log(`开始从URL导入Excel: ${fileUrl}`);
    
    try {
      // 1. 下载Excel文件
      const buffer = await this.downloadFile(fileUrl);
      console.log(`文件下载完成，大小: ${buffer.length} bytes`);
      
      // 2. 解析Excel文件
      const herbsData = await this.parseExcelBuffer(buffer);
      console.log(`解析完成，共 ${herbsData.length} 条药材数据`);
      
      // 3. 清空现有数据
      await this.clearExistingData();
      console.log('已清空现有数据');
      
      // 4. 导入新数据
      const result = await this.importHerbsData(herbsData);
      console.log(`导入完成: ${result.herbsCount} 种药材，${result.productionsCount} 条产区记录`);
      
      return {
        code: 200,
        msg: 'success',
        data: {
          herbsCount: result.herbsCount,
          productionsCount: result.productionsCount,
          sampleData: herbsData.slice(0, 5)
        }
      };
    } catch (error) {
      console.error('导入Excel失败:', error);
      return {
        code: 500,
        msg: `导入失败: ${error.message}`,
        data: null
      };
    }
  }

  /**
   * 从Buffer导入Excel数据
   * @param buffer Excel文件的Buffer
   */
  async importFromExcelBuffer(buffer: Buffer) {
    console.log(`开始从Buffer导入Excel，大小: ${buffer.length} bytes`);
    
    try {
      // 1. 解析Excel文件
      const herbsData = await this.parseExcelBuffer(buffer);
      console.log(`解析完成，共 ${herbsData.length} 条药材数据`);
      
      // 2. 清空现有数据
      await this.clearExistingData();
      console.log('已清空现有数据');
      
      // 3. 导入新数据
      const result = await this.importHerbsData(herbsData);
      console.log(`导入完成: ${result.herbsCount} 种药材，${result.productionsCount} 条产区记录`);
      
      return {
        code: 200,
        msg: 'success',
        data: {
          herbsCount: result.herbsCount,
          productionsCount: result.productionsCount,
          sampleData: herbsData.slice(0, 5)
        }
      };
    } catch (error) {
      console.error('导入Excel失败:', error);
      return {
        code: 500,
        msg: `导入失败: ${error.message}`,
        data: null
      };
    }
  }

  /**
   * 下载文件
   */
  private downloadFile(url: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const client = url.startsWith('https') ? https : http;
      
      client.get(url, (response) => {
        if (response.statusCode === 301 || response.statusCode === 302) {
          // 处理重定向
          const redirectUrl = response.headers.location;
          if (redirectUrl) {
            this.downloadFile(redirectUrl).then(resolve).catch(reject);
            return;
          }
        }
        
        if (response.statusCode !== 200) {
          reject(new Error(`下载失败，状态码: ${response.statusCode}`));
          return;
        }
        
        const chunks: Buffer[] = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () => resolve(Buffer.concat(chunks)));
        response.on('error', reject);
      }).on('error', reject);
    });
  }

  /**
   * 解析Excel文件
   */
  private parseExcelBuffer(buffer: Buffer): HerbImportData[] {
    const workbook = xlsx.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
    
    console.log(`Excel工作表: ${sheetName}`);
    console.log(`总行数: ${data.length}`);
    console.log('前5行数据:', JSON.stringify(data.slice(0, 5)));
    
    const herbs: HerbImportData[] = [];
    
    // 获取表头
    const headers = data[0] as string[];
    console.log('表头:', headers);
    
    // 查找药材名称列和省份列
    let nameColIndex = -1;
    let provinceColIndex = -1;
    
    for (let i = 0; i < headers.length; i++) {
      const header = String(headers[i] || '').trim();
      if (header.includes('药材') || header.includes('品种') || header.includes('名称') || header.toLowerCase() === 'name') {
        nameColIndex = i;
      }
      if (header.includes('省份') || header.includes('产区') || header.includes('道地') || header.toLowerCase() === 'province') {
        provinceColIndex = i;
      }
    }
    
    console.log(`药材名称列: ${nameColIndex}, 省份列: ${provinceColIndex}`);
    
    // 如果没找到明确的列，使用默认逻辑
    if (nameColIndex === -1) nameColIndex = 0; // 默认第一列是药材名
    
    // 处理数据行
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row || row.length === 0) continue;
      
      const name = String(row[nameColIndex] || '').trim();
      if (!name || name === 'undefined' || name === 'null') continue;
      
      // 收集该药材的所有省份
      const provinces: string[] = [];
      
      if (provinceColIndex !== -1) {
        // 有省份列，直接读取
        const provinceValue = String(row[provinceColIndex] || '').trim();
        if (provinceValue && provinceValue !== 'undefined' && provinceValue !== 'null') {
          // 处理多个省份（可能是逗号、顿号分隔）
          const provinceList = provinceValue.split(/[,，、;；]/).map(s => s.trim()).filter(s => s);
          provinces.push(...provinceList);
        }
      } else {
        // 没有省份列，尝试从其他列提取
        // 从第二列开始，收集所有非空值作为省份
        for (let j = nameColIndex + 1; j < row.length; j++) {
          const value = String(row[j] || '').trim();
          if (value && value !== 'undefined' && value !== 'null' && value.length <= 20) {
            provinces.push(value);
          }
        }
      }
      
      herbs.push({ name, provinces });
    }
    
    return herbs;
  }

  /**
   * 清空现有数据
   */
  private async clearExistingData() {
    // 先删除 herb_productions 表的数据（因为有外键约束）
    await pool.query('DELETE FROM herb_productions');
    // 再删除 herbs 表的数据
    await pool.query('DELETE FROM herbs');
    // 重置序列
    await pool.query('ALTER SEQUENCE herbs_id_seq RESTART WITH 1');
    await pool.query('ALTER SEQUENCE herb_productions_id_seq RESTART WITH 1');
  }

  /**
   * 导入药材数据
   */
  private async importHerbsData(herbsData: HerbImportData[]) {
    let herbsCount = 0;
    let productionsCount = 0;
    
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      for (const herb of herbsData) {
        // 插入药材
        const herbResult = await client.query(
          'INSERT INTO herbs (name, origin, created_at) VALUES ($1, $2, NOW()) RETURNING id',
          [herb.name, '']
        );
        const herbId = herbResult.rows[0].id;
        herbsCount++;
        
        // 插入产区信息
        for (const province of herb.provinces) {
          await client.query(
            'INSERT INTO herb_productions (herb_id, province, production_area, created_at) VALUES ($1, $2, $3, NOW())',
            [herbId, province, '']
          );
          productionsCount++;
        }
      }
      
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    
    return { herbsCount, productionsCount };
  }
}
