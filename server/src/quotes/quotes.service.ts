import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

@Injectable()
export class QuotesService {
  // 验证用户登录（通过token获取user_id）
  async verifyUser(authorization?: string): Promise<number | null> {
    if (!authorization) {
      return null;
    }

    try {
      const token = authorization.replace('Bearer ', '');
      const decoded = Buffer.from(token, 'base64').toString();
      const userId = parseInt(decoded.split('_')[0]);

      if (isNaN(userId)) {
        return null;
      }

      const query = 'SELECT id FROM users WHERE id = $1';
      const result = await pool.query(query, [userId]);

      if (result.rows.length > 0) {
        return result.rows[0].id;
      }

      return null;
    } catch (error) {
      console.error('验证用户失败:', error);
      return null;
    }
  }

  // 提交报价（供应商报价给采购商）
  async submitQuote(userId: number, data: {
    post_id: number;
    herb_name: string;
    specification?: string;
    quote_price: number;
    quote_quantity: number;
    quote_unit?: string;
    contact_person: string;
    contact_phone: string;
    contact_wechat?: string;
    description?: string;
    photos?: string[];
  }) {
    try {
      // 验证采销信息是否存在且为采购类型
      const checkPost = await pool.query(
        'SELECT id, type, user_id FROM trading_posts WHERE id = $1',
        [data.post_id]
      );

      if (checkPost.rows.length === 0) {
        throw new Error('采销信息不存在');
      }

      const post = checkPost.rows[0];
      if (post.type !== 'demand') {
        throw new Error('只能对采购信息进行报价');
      }

      // 不能对自己的采购信息报价
      if (post.user_id === userId) {
        throw new Error('不能对自己的采购信息报价');
      }

      // 创建报价记录
      const query = `
        INSERT INTO quotes (
          user_id, trading_post_id, herb_name, specification,
          price, quantity, unit,
          contact_person, contact_phone, contact_wechat,
          description, photos, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'pending')
        RETURNING *
      `;
      const values = [
        userId,
        data.post_id,
        data.herb_name,
        data.specification || null,
        data.quote_price,
        data.quote_quantity,
        data.quote_unit || '公斤',
        data.contact_person,
        data.contact_phone,
        data.contact_wechat || null,
        data.description || null,
        data.photos || null
      ];
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('提交报价失败:', error);
      throw error;
    }
  }

  // 获取发出的报价
  async getSentQuotes(userId: number) {
    try {
      const query = `
        SELECT 
          q.*,
          tp.herb_name as trading_post_herb_name,
          tp.type as trading_post_type
        FROM quotes q
        LEFT JOIN trading_posts tp ON q.trading_post_id = tp.id
        WHERE q.user_id = $1
        ORDER BY q.created_at DESC
      `;
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      console.error('获取发出报价失败:', error);
      throw error;
    }
  }

  // 获取收到的报价
  async getReceivedQuotes(userId: number) {
    try {
      const query = `
        SELECT 
          q.*,
          tp.herb_name,
          tp.specification,
          tp.type
        FROM quotes q
        LEFT JOIN trading_posts tp ON q.trading_post_id = tp.id
        WHERE tp.user_id = $1
        ORDER BY q.created_at DESC
      `;
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      console.error('获取收到报价失败:', error);
      throw error;
    }
  }

  // 创建报价
  async createQuote(userId: number, data: {
    trading_post_id: number;
    price: number;
    quantity?: number;
    unit?: string;
    description?: string;
    contact_person: string;
    contact_phone: string;
  }) {
    try {
      const query = `
        INSERT INTO quotes (
          user_id, trading_post_id, price, quantity, unit,
          description, contact_person, contact_phone, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
        RETURNING *
      `;
      const values = [
        userId,
        data.trading_post_id,
        data.price,
        data.quantity || null,
        data.unit || null,
        data.description || null,
        data.contact_person,
        data.contact_phone
      ];
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('创建报价失败:', error);
      throw error;
    }
  }

  // 更新报价状态
  async updateQuoteStatus(userId: number, quoteId: number, status: 'accepted' | 'rejected') {
    try {
      // 验证该报价是否属于用户的采销信息
      const checkQuery = `
        SELECT q.id 
        FROM quotes q
        JOIN trading_posts tp ON q.trading_post_id = tp.id
        WHERE q.id = $1 AND tp.user_id = $2
      `;
      const checkResult = await pool.query(checkQuery, [quoteId, userId]);
      
      if (checkResult.rows.length === 0) {
        return null;
      }

      const query = `
        UPDATE quotes 
        SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      const result = await pool.query(query, [status, quoteId]);
      return result.rows[0];
    } catch (error) {
      console.error('更新报价状态失败:', error);
      throw error;
    }
  }

  // 获取报价详情
  async getQuoteById(quoteId: number) {
    try {
      const query = `
        SELECT 
          q.*,
          tp.herb_name,
          tp.specification,
          tp.type,
          tp.quantity as post_quantity,
          tp.unit as post_unit,
          tp.origin_province,
          tp.origin_city,
          tp.origin_county,
          tp.origin_requirement
        FROM quotes q
        LEFT JOIN trading_posts tp ON q.trading_post_id = tp.id
        WHERE q.id = $1
      `;
      const result = await pool.query(query, [quoteId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('获取报价详情失败:', error);
      throw error;
    }
  }

  // 删除报价（只能删除收到的报价，即自己是采购信息的发布者）
  async deleteQuote(userId: number, quoteId: number) {
    try {
      // 验证该报价是否属于用户的采销信息
      const checkQuery = `
        SELECT q.id 
        FROM quotes q
        JOIN trading_posts tp ON q.trading_post_id = tp.id
        WHERE q.id = $1 AND tp.user_id = $2
      `;
      const checkResult = await pool.query(checkQuery, [quoteId, userId]);
      
      if (checkResult.rows.length === 0) {
        return false;
      }

      const query = 'DELETE FROM quotes WHERE id = $1 RETURNING id';
      const result = await pool.query(query, [quoteId]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('删除报价失败:', error);
      throw error;
    }
  }
}
