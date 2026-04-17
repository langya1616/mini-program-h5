import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

@Injectable()
export class TradingService {

  // 验证用户登录（通过token获取user_id）
  async verifyUser(authorization?: string): Promise<number | null> {
    if (!authorization) {
      return null;
    }

    try {
      // 提取token（支持Bearer token格式）
      const token = authorization.replace('Bearer ', '');

      // 解析token获取userId（token格式为 base64(userId_timestamp)）
      const decoded = Buffer.from(token, 'base64').toString();
      const userId = parseInt(decoded.split('_')[0]);

      if (isNaN(userId)) {
        return null;
      }

      // 验证用户是否存在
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

  // 检查用户是否为管理员
  async isAdmin(userId: number): Promise<boolean> {
    const query = 'SELECT role FROM users WHERE id = $1';
    const result = await pool.query(query, [userId]);
    return result.rows.length > 0 && result.rows[0].role === 'admin';
  }

  // 创建采销信息
  async createPost(data: {
    type: string;
    herb_name: string;
    quantity: number;
    unit: string;
    price?: number;
    requirements?: string[];
    contact_person: string;
    contact_phone: string;
    contact_wechat?: string;
    province?: string;
    city?: string;
    address?: string;
    description?: string;
    photos?: string[];
    user_id?: number;
    specification?: string;
    origin_province?: string;
    origin_city?: string;
    origin_county?: string;
    origin_requirement?: string;
    invoice_type?: string;
    payment_type?: string;
    package_type?: string;
  }) {
    try {
      console.log('准备插入数据到 trading_posts 表');
      const query = `
        INSERT INTO trading_posts (
          type, herb_name, quantity, unit, price, requirements,
          contact_person, contact_phone, contact_wechat,
          province, city, address, description, photos, user_id,
          specification, origin_province, origin_city, origin_county,
          origin_requirement, invoice_type, payment_type, package_type
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
        RETURNING *
      `;

      const values = [
        data.type,
        data.herb_name,
        data.quantity,
        data.unit,
        data.price || null,
        JSON.stringify(data.requirements) || null,
        data.contact_person,
        data.contact_phone,
        data.contact_wechat || null,
        data.province || null,
        data.city || null,
        data.address || null,
        data.description || null,
        data.photos ? JSON.stringify(data.photos) : null,
        data.user_id || null,
        data.specification || null,
        data.origin_province || null,
        data.origin_city || null,
        data.origin_county || null,
        data.origin_requirement || null,
        data.invoice_type || null,
        data.payment_type || null,
        data.package_type || null,
      ];

      console.log('SQL查询:', query);
      console.log('参数:', values);

      const result = await pool.query(query, values);
      console.log('插入成功，返回结果:', result.rows[0]);
      return result.rows[0];
    } catch (error) {
      console.error('创建采销信息失败:', error);
      throw error;
    }
  }

  // 查询采销信息列表（排除已删除的）- 添加发布者公司名称
  async getPosts(type?: string, herb_name?: string, contact_person?: string) {
    let query = `
      SELECT tp.*, up.company_name
      FROM trading_posts tp
      LEFT JOIN user_profiles up ON tp.user_id = up.user_id
      WHERE tp.status != 'deleted'
    `;

    const params: any[] = [];
    let paramIndex = 1;

    if (type) {
      query += ` AND type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    if (herb_name) {
      query += ` AND herb_name ILIKE $${paramIndex}`;
      params.push(`%${herb_name}%`);
      paramIndex++;
    }

    if (contact_person) {
      query += ` AND contact_person ILIKE $${paramIndex}`;
      params.push(`%${contact_person}%`);
      paramIndex++;
    }

    query += ' ORDER BY created_at DESC LIMIT 100';

    const result = await pool.query(query, params);
    // PostgreSQL JSONB 字段已自动解析为对象
    return result.rows;
  }

  // 查询用户自己发布的采销信息（排除已删除的）- 添加发布者公司名称
  async getPostsByUserId(userId: number, type?: string) {
    let query = `
      SELECT tp.*, up.company_name
      FROM trading_posts tp
      LEFT JOIN user_profiles up ON tp.user_id = up.user_id
      WHERE tp.user_id = $1 AND tp.status != 'deleted'
    `;

    const params: any[] = [userId];
    let paramIndex = 2;

    if (type) {
      query += ` AND type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);
    return result.rows;
  }

  // 根据ID查询采销信息 - 添加发布者公司名称
  async getPostById(id: number) {
    const query = `
      SELECT tp.*, up.company_name
      FROM trading_posts tp
      LEFT JOIN user_profiles up ON tp.user_id = up.user_id
      WHERE tp.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  // 更新采销信息
  async updatePost(id: number, data: {
    type?: string;
    herb_name?: string;
    quantity?: number;
    unit?: string;
    price?: number;
    requirements?: string[];
    contact_person?: string;
    contact_phone?: string;
    contact_wechat?: string;
    province?: string;
    city?: string;
    address?: string;
    description?: string;
    photos?: string[];
    specification?: string;
    origin_province?: string;
    origin_city?: string;
    origin_county?: string;
    origin_requirement?: string;
    invoice_type?: string;
    payment_type?: string;
    package_type?: string;
  }) {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    // 动态构建更新字段
    const fieldMapping: Record<string, string> = {
      type: 'type',
      herb_name: 'herb_name',
      quantity: 'quantity',
      unit: 'unit',
      price: 'price',
      requirements: 'requirements',
      contact_person: 'contact_person',
      contact_phone: 'contact_phone',
      contact_wechat: 'contact_wechat',
      province: 'province',
      city: 'city',
      address: 'address',
      description: 'description',
      photos: 'photos',
      specification: 'specification',
      origin_province: 'origin_province',
      origin_city: 'origin_city',
      origin_county: 'origin_county',
      origin_requirement: 'origin_requirement',
      invoice_type: 'invoice_type',
      payment_type: 'payment_type',
      package_type: 'package_type',
    };

    for (const [key, dbField] of Object.entries(fieldMapping)) {
      if (data[key] !== undefined) {
        fields.push(`${dbField} = $${paramIndex}`);
        // requirements 和 photos 是 JSONB 类型，需要转换为 JSON 字符串
        if (key === 'requirements' || key === 'photos') {
          values.push(data[key] ? JSON.stringify(data[key]) : null);
        } else {
          values.push(data[key]);
        }
        paramIndex++;
      }
    }

    if (fields.length === 0) {
      return this.getPostById(id);
    }

    // 添加updated_at
    fields.push(`updated_at = $${paramIndex}`);
    values.push(new Date());
    paramIndex++;

    // 添加id作为WHERE条件
    values.push(id);

    const query = `
      UPDATE trading_posts
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // 更新采销信息状态
  async updatePostStatus(id: number, status: string) {
    const query = `
      UPDATE trading_posts
      SET status = $1, updated_at = $2
      WHERE id = $3
      RETURNING *
    `;

    const result = await pool.query(query, [status, new Date(), id]);
    return result.rows[0];
  }

  // 删除采销信息
  async deletePost(id: number) {
    const query = 'DELETE FROM trading_posts WHERE id = $1 RETURNING id';
    const result = await pool.query(query, [id]);
    return result.rows.length > 0;
  }

  // 获取所有采销信息（管理员专用）
  // 只显示有效内容，排除已删除的
  async getAllPosts(status?: string) {
    let query = `
      SELECT 
        tp.*,
        u.phone as "userPhone",
        up.display_name as "userName"
      FROM trading_posts tp
      LEFT JOIN users u ON tp.user_id = u.id
      LEFT JOIN user_profiles up ON tp.user_id = up.user_id
      WHERE tp.status != 'deleted'
    `;

    const params: any[] = [];
    if (status && status !== 'all') {
      query += ` AND tp.status = $1`;
      params.push(status);
    }

    query += ' ORDER BY tp.created_at DESC LIMIT 200';

    const result = await pool.query(query, params);
    return result.rows;
  }

  // 软删除采销信息
  async softDeletePost(id: number) {
    const query = `
      UPDATE trading_posts
      SET status = 'deleted', updated_at = $2
      WHERE id = $1
      RETURNING id
    `;
    const result = await pool.query(query, [id, new Date()]);
    return result.rows.length > 0;
  }
}
