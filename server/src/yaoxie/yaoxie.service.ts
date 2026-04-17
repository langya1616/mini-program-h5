import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

export interface YaoxieBatch {
  id: number;
  batch_name: string;
  publish_date: string;
  publisher: string;
  description: string;
  item_count: number;
  items?: any[];
}

export interface YaoxieItem {
  id: number;
  batch_id: number;
  name: string;
  pinyin: string;
  category: string;
  part: string;
  function: string;
  usage: string;
  notice: string;
  latin_name: string;
  applicable_people?: string;
  image_url?: string;
  batch_name?: string;
  publish_date?: string;
  publisher?: string;
}

@Injectable()
export class YaoxieService {

  /**
   * 获取所有批次信息（按时间顺序）
   */
  async getBatches(): Promise<YaoxieBatch[]> {
    const result = await pool.query(
      `SELECT * FROM yaoxie_batches ORDER BY publish_date ASC`
    );
    return result.rows;
  }

  /**
   * 根据批次ID获取食药同源物品
   */
  async getItemsByBatchId(batchId: number): Promise<YaoxieItem[]> {
    const result = await pool.query(
      `SELECT * FROM yaoxie_items WHERE batch_id = $1 ORDER BY id ASC`,
      [batchId]
    );
    return result.rows;
  }

  /**
   * 搜索食药同源物品
   */
  async searchItems(keyword: string): Promise<YaoxieItem[]> {
    if (!keyword || keyword.trim() === '') {
      return [];
    }

    const result = await pool.query(
      `SELECT yi.*, yb.batch_name, yb.publish_date
       FROM yaoxie_items yi
       LEFT JOIN yaoxie_batches yb ON yi.batch_id = yb.id
       WHERE yi.name ILIKE $1 OR yi.pinyin ILIKE $1 OR yi.function ILIKE $1
       ORDER BY yi.id ASC`,
      [`%${keyword.trim()}%`]
    );
    return result.rows;
  }

  /**
   * 获取所有食药同源物品（按批次分组）
   */
  async getAllItems(): Promise<YaoxieBatch[]> {
    const batches = await this.getBatches();
    const result: YaoxieBatch[] = [];

    for (const batch of batches) {
      const items = await this.getItemsByBatchId(batch.id);
      result.push({
        ...batch,
        items,
      });
    }

    return result;
  }

  /**
   * 获取食药同源物品详情
   */
  async getItemDetail(id: number): Promise<YaoxieItem | null> {
    const result = await pool.query(
      `SELECT yi.*, yb.batch_name, yb.publish_date, yb.publisher
       FROM yaoxie_items yi
       LEFT JOIN yaoxie_batches yb ON yi.batch_id = yb.id
       WHERE yi.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }
}
