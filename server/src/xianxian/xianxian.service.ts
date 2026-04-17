import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

@Injectable()
export class XianxianService {

  /**
   * 按地区查询趁鲜切制品种和企业
   * 品种列表使用官方品种目录，企业列表保留作为参考
   */
  async findByRegion(region: string) {
    // 从官方品种目录查询该省的趁鲜切制品种列表（不去重，保留官方统计口径）
    const herbsQuery = `
      SELECT herb_name as "herbName"
      FROM xianxian_official_herbs
      WHERE province = $1
      ORDER BY "herbName"
    `;

    // 查询该省的所有企业及其品种（保留作为参考信息）
    const companiesQuery = `
      SELECT
        c.id,
        c.region,
        c.publish_time as "publishTime",
        c.company_name as "companyName",
        c.other as "publishUnit",
        c.remark,
        (
          SELECT json_agg(DISTINCT herb_clean)
          FROM (
            SELECT TRIM(REPLACE(h2.herb_name, ' ', '')) as herb_clean
            FROM xianxian_herbs h2
            WHERE h2.company_id = c.id
              AND h2.herb_name IS NOT NULL
              AND h2.herb_name != ''
              AND h2.herb_name NOT LIKE '%公司%'
              AND h2.herb_name NOT LIKE '%有限%'
              AND h2.herb_name NOT LIKE '%未公布%'
          ) sub
          WHERE LENGTH(herb_clean) >= 2
        ) as herbs
      FROM xianxian_companies c
      WHERE c.region = $1
      ORDER BY c.sequence
    `;

    const [herbsResult, companiesResult] = await Promise.all([
      pool.query(herbsQuery, [region]),
      pool.query(companiesQuery, [region])
    ]);

    // 处理企业数据，将字符串数组转换为对象数组
    const processedCompanies = companiesResult.rows.map(row => ({
      ...row,
      herbs: (row.herbs || []).map((herbName: string) => ({ herbName }))
    }));

    return {
      code: 200,
      msg: 'success',
      data: {
        herbCount: herbsResult.rows.length,
        herbList: herbsResult.rows,
        companyCount: processedCompanies.length,
        companies: processedCompanies,
      },
    };
  }

  /**
   * 按企业名称查询趁鲜切制药材
   */
  async findByCompanyName(companyName: string) {
    const query = `
      SELECT
        c.company_name as "companyName",
        c.region,
        c.publish_time as "publishTime",
        (
          SELECT json_agg(DISTINCT herb_clean)
          FROM (
            SELECT TRIM(REPLACE(h2.herb_name, ' ', '')) as herb_clean
            FROM xianxian_herbs h2
            WHERE h2.company_id = c.id
              AND h2.herb_name IS NOT NULL
              AND h2.herb_name != ''
              AND h2.herb_name NOT LIKE '%公司%'
              AND h2.herb_name NOT LIKE '%有限%'
              AND h2.herb_name NOT LIKE '%未公布%'
          ) sub
          WHERE LENGTH(herb_clean) >= 2
        ) as herbs
      FROM xianxian_companies c
      WHERE c.company_name ILIKE $1
      LIMIT 20
    `;

    const result = await pool.query(query, [`%${companyName}%`]);

    return {
      code: 200,
      msg: 'success',
      data: result.rows.map(row => ({
        companyName: row.companyName,
        region: row.region,
        herbs: (row.herbs || []).map((herbName: string) => ({ herbName })),
      })),
    };
  }

  /**
   * 按地区查询所有趁鲜切制药材品种（不去重）
   */
  async findHerbsByRegion(region: string) {
    const query = `
      SELECT herb_name as "herbName"
      FROM xianxian_official_herbs
      WHERE province = $1
      ORDER BY "herbName"
    `;

    const result = await pool.query(query, [region]);

    return {
      code: 200,
      msg: 'success',
      data: result.rows,
    };
  }

  /**
   * 按药材名称查询趁鲜切制企业和省份 - 使用官方品种目录
   */
  async findByHerbName(herbName: string) {
    const query = `
      SELECT DISTINCT province
      FROM xianxian_official_herbs
      WHERE herb_name ILIKE $1
      ORDER BY province
    `;

    const result = await pool.query(query, [`%${herbName}%`]);

    // 按省份分组
    const data = result.rows.map(row => ({
      province: row.province,
      companies: [], // 官方目录不包含企业信息
      publishTimes: []
    }));

    return {
      code: 200,
      msg: 'success',
      data: data,
    };
  }

  /**
   * 获取所有地区列表 - 使用官方品种目录
   */
  async getAllRegions() {
    const query = `
      SELECT DISTINCT province as region
      FROM xianxian_official_herbs
      ORDER BY province
    `;

    const result = await pool.query(query);

    return {
      code: 200,
      msg: 'success',
      data: result.rows.map(row => row.region),
    };
  }

  /**
   * 批量导入官方品种目录
   */
  async importOfficialHerbs(data: Record<string, { total: number; herbs: string[] }>) {
    try {
      // 清空旧表
      await pool.query('TRUNCATE TABLE xianxian_official_herbs RESTART IDENTITY');

      let totalInserted = 0;
      const errors: string[] = [];

      // 批量插入数据
      for (const [province, info] of Object.entries(data)) {
        for (const herb of info.herbs) {
          try {
            await pool.query(
              'INSERT INTO xianxian_official_herbs (province, herb_name) VALUES ($1, $2)',
              [province, herb]
            );
            totalInserted++;
          } catch (err) {
            errors.push(`${province} - ${herb}: ${err.message}`);
          }
        }
      }

      return {
        code: 200,
        msg: 'success',
        data: {
          totalInserted,
          errorCount: errors.length,
          errors: errors.slice(0, 10), // 只返回前10条错误
        },
      };
    } catch (error) {
      return {
        code: 500,
        msg: error.message,
        data: null,
      };
    }
  }
}
