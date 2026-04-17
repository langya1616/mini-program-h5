import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

@Injectable()
export class InquiryService {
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

  // 提交询价（采购商对供应信息询价）
  async submitInquiry(userId: number, data: {
    post_id: number;
    herb_name: string;
    specification?: string;
    inquiry_quantity: number;
    inquiry_unit?: string;
    budget_price?: number;
    delivery_time?: string;
    contact_person: string;
    contact_phone: string;
    contact_wechat?: string;
    description?: string;
  }) {
    try {
      // 验证采销信息是否存在且为供应类型
      const checkPost = await pool.query(
        'SELECT id, type, user_id FROM trading_posts WHERE id = $1',
        [data.post_id]
      );

      if (checkPost.rows.length === 0) {
        throw new Error('供应信息不存在');
      }

      const post = checkPost.rows[0];
      if (post.type !== 'supply') {
        throw new Error('只能对供应信息进行询价');
      }

      // 不能对自己的供应信息询价
      if (post.user_id === userId) {
        throw new Error('不能对自己的供应信息询价');
      }

      // 创建询价记录
      const query = `
        INSERT INTO inquiries (
          user_id, trading_post_id, herb_name, specification,
          inquiry_quantity, inquiry_unit, budget_price, delivery_time,
          contact_person, contact_phone, contact_wechat,
          description, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'pending')
        RETURNING *
      `;
      const values = [
        userId,
        data.post_id,
        data.herb_name,
        data.specification || null,
        data.inquiry_quantity,
        data.inquiry_unit || '公斤',
        data.budget_price || null,
        data.delivery_time || null,
        data.contact_person,
        data.contact_phone,
        data.contact_wechat || null,
        data.description || null
      ];
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error('提交询价失败:', error);
      throw error;
    }
  }

  // 获取发出的询价
  async getSentInquiries(userId: number) {
    try {
      const query = `
        SELECT 
          i.*,
          tp.herb_name as trading_post_herb_name,
          tp.type as trading_post_type
        FROM inquiries i
        LEFT JOIN trading_posts tp ON i.trading_post_id = tp.id
        WHERE i.user_id = $1
        ORDER BY i.created_at DESC
      `;
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      console.error('获取发出询价失败:', error);
      throw error;
    }
  }

  // 获取收到的询价
  async getReceivedInquiries(userId: number) {
    try {
      const query = `
        SELECT 
          i.*,
          tp.herb_name,
          tp.specification,
          tp.type
        FROM inquiries i
        LEFT JOIN trading_posts tp ON i.trading_post_id = tp.id
        WHERE tp.user_id = $1
        ORDER BY i.created_at DESC
      `;
      const result = await pool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      console.error('获取收到询价失败:', error);
      throw error;
    }
  }

  // 更新询价状态
  async updateInquiryStatus(userId: number, inquiryId: number, status: 'accepted' | 'rejected') {
    try {
      // 验证该询价是否属于用户的供应信息
      const checkQuery = `
        SELECT i.id 
        FROM inquiries i
        JOIN trading_posts tp ON i.trading_post_id = tp.id
        WHERE i.id = $1 AND tp.user_id = $2
      `;
      const checkResult = await pool.query(checkQuery, [inquiryId, userId]);
      
      if (checkResult.rows.length === 0) {
        return null;
      }

      const query = `
        UPDATE inquiries 
        SET status = $1, updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `;
      const result = await pool.query(query, [status, inquiryId]);
      return result.rows[0];
    } catch (error) {
      console.error('更新询价状态失败:', error);
      throw error;
    }
  }

  // 获取询价详情
  async getInquiryById(inquiryId: number) {
    try {
      const query = `
        SELECT 
          i.*,
          tp.herb_name,
          tp.specification,
          tp.type,
          tp.quantity as post_quantity,
          tp.unit as post_unit,
          tp.price as post_price,
          tp.origin_province,
          tp.origin_city,
          tp.origin_county
        FROM inquiries i
        LEFT JOIN trading_posts tp ON i.trading_post_id = tp.id
        WHERE i.id = $1
      `;
      const result = await pool.query(query, [inquiryId]);
      return result.rows[0] || null;
    } catch (error) {
      console.error('获取询价详情失败:', error);
      throw error;
    }
  }

  // 删除询价（只能删除收到的询价，即自己是供应信息的发布者）
  async deleteInquiry(userId: number, inquiryId: number) {
    try {
      // 验证该询价是否属于用户的供应信息
      const checkQuery = `
        SELECT i.id 
        FROM inquiries i
        JOIN trading_posts tp ON i.trading_post_id = tp.id
        WHERE i.id = $1 AND tp.user_id = $2
      `;
      const checkResult = await pool.query(checkQuery, [inquiryId, userId]);
      
      if (checkResult.rows.length === 0) {
        return false;
      }

      const query = 'DELETE FROM inquiries WHERE id = $1 RETURNING id';
      const result = await pool.query(query, [inquiryId]);
      return result.rows.length > 0;
    } catch (error) {
      console.error('删除询价失败:', error);
      throw error;
    }
  }
}
