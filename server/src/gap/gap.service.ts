import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

@Injectable()
export class GapService {

  /**
   * 按药材名称查询GAP基地
   */
  async findByHerbName(herbName: string) {
    const query = `
      SELECT
        id,
        company_name as "companyName",
        herb_name as "herbName",
        origin_or_batch as "originOrBatch",
        medicine_variety as "medicineVariety",
        supplier_name as "supplierName",
        base_area as "baseArea",
        base_address as "baseAddress",
        inspection_result as "inspectionResult",
        notice_time as "noticeTime",
        announce_time as "announceTime",
        inspection_bureau as "inspectionBureau",
        yield_amount as "yieldAmount",
        -- 提取日期用于排序：优先使用 notice_time，否则使用 announce_time
        CASE
          WHEN notice_time ~ '\\d{4}年[\\s\\S]{0,50}\\d{1,2}月[\\s\\S]{0,50}\\d{1,2}日' THEN
            to_date(regexp_replace(
              regexp_substr(notice_time, '\\d{4}年[\\s\\S]{0,50}\\d{1,2}月[\\s\\S]{0,50}\\d{1,2}日'),
              '[\\s]', '', 'g'
            ), 'YYYY年MM月DD日')
          WHEN announce_time ~ '\\d{4}年[\\s\\S]{0,50}\\d{1,2}月[\\s\\S]{0,50}\\d{1,2}日' THEN
            to_date(regexp_replace(
              regexp_substr(announce_time, '\\d{4}年[\\s\\S]{0,50}\\d{1,2}月[\\s\\S]{0,50}\\d{1,2}日'),
              '[\\s]', '', 'g'
            ), 'YYYY年MM月DD日')
          ELSE NULL
        END as sort_date
      FROM gap_bases
      WHERE herb_name ILIKE $1
      ORDER BY sort_date DESC NULLS LAST, id DESC
      LIMIT 50
    `;

    const result = await pool.query(query, [`%${herbName}%`]);

    return {
      code: 200,
      msg: 'success',
      data: result.rows,
    };
  }

  /**
   * 获取所有药材品种列表
   */
  async getAllHerbs() {
    const query = `
      SELECT DISTINCT herb_name as "herbName"
      FROM gap_bases
      WHERE herb_name IS NOT NULL AND herb_name != ''
      ORDER BY herb_name
    `;

    const result = await pool.query(query);

    return {
      code: 200,
      msg: 'success',
      data: result.rows.map(row => row.herbName),
    };
  }

  /**
   * 按省份查询GAP基地
   */
  async findByProvince(province: string) {
    const query = `
      SELECT
        id,
        company_name as "companyName",
        herb_name as "herbName",
        origin_or_batch as "originOrBatch",
        medicine_variety as "medicineVariety",
        supplier_name as "supplierName",
        base_area as "baseArea",
        base_address as "baseAddress",
        inspection_result as "inspectionResult",
        notice_time as "noticeTime",
        announce_time as "announceTime",
        inspection_bureau as "inspectionBureau",
        yield_amount as "yieldAmount",
        -- 提取日期用于排序：优先使用 notice_time，否则使用 announce_time
        CASE
          WHEN notice_time ~ '\\d{4}年[\\s\\S]{0,50}\\d{1,2}月[\\s\\S]{0,50}\\d{1,2}日' THEN
            to_date(regexp_replace(
              regexp_substr(notice_time, '\\d{4}年[\\s\\S]{0,50}\\d{1,2}月[\\s\\S]{0,50}\\d{1,2}日'),
              '[\\s]', '', 'g'
            ), 'YYYY年MM月DD日')
          WHEN announce_time ~ '\\d{4}年[\\s\\S]{0,50}\\d{1,2}月[\\s\\S]{0,50}\\d{1,2}日' THEN
            to_date(regexp_replace(
              regexp_substr(announce_time, '\\d{4}年[\\s\\S]{0,50}\\d{1,2}月[\\s\\S]{0,50}\\d{1,2}日'),
              '[\\s]', '', 'g'
            ), 'YYYY年MM月DD日')
          ELSE NULL
        END as sort_date
      FROM gap_bases
      WHERE base_address ILIKE $1
      ORDER BY sort_date DESC NULLS LAST, id DESC
      LIMIT 50
    `;

    const result = await pool.query(query, [`%${province}%`]);

    return {
      code: 200,
      msg: 'success',
      data: result.rows,
    };
  }

  /**
   * 获取所有省份列表
   */
  async getAllProvinces() {
    const query = `
      SELECT DISTINCT
        CASE
          WHEN base_address LIKE '%北京市%' THEN '北京市'
          WHEN base_address LIKE '%天津市%' THEN '天津市'
          WHEN base_address LIKE '%河北省%' THEN '河北省'
          WHEN base_address LIKE '%山西省%' THEN '山西省'
          WHEN base_address LIKE '%内蒙古自治区%' THEN '内蒙古自治区'
          WHEN base_address LIKE '%辽宁省%' THEN '辽宁省'
          WHEN base_address LIKE '%吉林省%' THEN '吉林省'
          WHEN base_address LIKE '%黑龙江省%' THEN '黑龙江省'
          WHEN base_address LIKE '%上海市%' THEN '上海市'
          WHEN base_address LIKE '%江苏省%' THEN '江苏省'
          WHEN base_address LIKE '%浙江省%' THEN '浙江省'
          WHEN base_address LIKE '%安徽省%' THEN '安徽省'
          WHEN base_address LIKE '%福建省%' THEN '福建省'
          WHEN base_address LIKE '%江西省%' THEN '江西省'
          WHEN base_address LIKE '%山东省%' THEN '山东省'
          WHEN base_address LIKE '%河南省%' THEN '河南省'
          WHEN base_address LIKE '%湖北省%' THEN '湖北省'
          WHEN base_address LIKE '%湖南省%' THEN '湖南省'
          WHEN base_address LIKE '%广东省%' THEN '广东省'
          WHEN base_address LIKE '%广西壮族自治区%' THEN '广西壮族自治区'
          WHEN base_address LIKE '%海南省%' THEN '海南省'
          WHEN base_address LIKE '%重庆市%' THEN '重庆市'
          WHEN base_address LIKE '%四川省%' THEN '四川省'
          WHEN base_address LIKE '%贵州省%' THEN '贵州省'
          WHEN base_address LIKE '%云南省%' THEN '云南省'
          WHEN base_address LIKE '%西藏自治区%' THEN '西藏自治区'
          WHEN base_address LIKE '%陕西省%' THEN '陕西省'
          WHEN base_address LIKE '%甘肃省%' THEN '甘肃省'
          WHEN base_address LIKE '%青海省%' THEN '青海省'
          WHEN base_address LIKE '%宁夏回族自治区%' THEN '宁夏回族自治区'
          WHEN base_address LIKE '%新疆维吾尔自治区%' THEN '新疆维吾尔自治区'
          ELSE NULL
        END as province
      FROM gap_bases
      WHERE base_address IS NOT NULL AND base_address != ''
      ORDER BY province
    `;

    const result = await pool.query(query);

    const provinces = result.rows
      .map(row => row.province)
      .filter(province => province !== null);

    return {
      code: 200,
      msg: 'success',
      data: provinces,
    };
  }
}
