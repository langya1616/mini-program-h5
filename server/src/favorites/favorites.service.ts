import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

// 收藏类型定义
export type FavoriteType = 'herb' | 'xianxian' | 'gap' | 'collection' | 'pharmacopoeia' | 'trading' | 'policy' | 'expert' | 'opinion' | 'activity' | 'industry';

@Injectable()
export class FavoritesService {

  /**
   * 从token解析用户ID
   */
  private async parseUserId(token: string): Promise<number> {
    if (!token) {
      throw new UnauthorizedException('请先登录');
    }

    try {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      const userId = parseInt(decoded.split('_')[0]);
      
      if (!userId) {
        throw new UnauthorizedException('无效的登录状态');
      }

      return userId;
    } catch (error) {
      throw new UnauthorizedException('无效的登录状态');
    }
  }

  /**
   * 添加收藏
   */
  async addFavorite(token: string, itemType: FavoriteType, itemId: string, itemData: any) {
    const userId = await this.parseUserId(token);

    if (!itemType || !itemId || !itemData) {
      throw new BadRequestException('参数不完整');
    }

    // 检查是否已收藏
    const existing = await pool.query(`
      SELECT id FROM favorites 
      WHERE user_id = $1 AND item_type = $2 AND item_id = $3
    `, [userId, itemType, itemId]);

    if (existing.rows.length > 0) {
      throw new BadRequestException('已收藏');
    }

    // 添加收藏
    await pool.query(`
      INSERT INTO favorites (user_id, item_type, item_id, item_data)
      VALUES ($1, $2, $3, $4)
    `, [userId, itemType, itemId, JSON.stringify(itemData)]);

    return {
      code: 200,
      msg: '收藏成功',
      data: { favorited: true }
    };
  }

  /**
   * 删除收藏
   */
  async removeFavorite(token: string, favoriteId: number) {
    const userId = await this.parseUserId(token);

    const result = await pool.query(`
      DELETE FROM favorites 
      WHERE id = $1 AND user_id = $2
      RETURNING id
    `, [favoriteId, userId]);

    if (result.rows.length === 0) {
      throw new BadRequestException('收藏不存在或无权删除');
    }

    return {
      code: 200,
      msg: '取消收藏成功',
      data: { favorited: false }
    };
  }

  /**
   * 获取收藏列表
   */
  async getFavorites(token: string, type?: string) {
    const userId = await this.parseUserId(token);

    let query = `
      SELECT id, item_type as "itemType", item_id as "itemId", item_data as "itemData", created_at as "createdAt"
      FROM favorites
      WHERE user_id = $1
    `;
    const params: any[] = [userId];

    if (type) {
      query += ` AND item_type = $2`;
      params.push(type);
    }

    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, params);

    return {
      code: 200,
      msg: 'success',
      data: result.rows
    };
  }

  /**
   * 检查是否已收藏
   */
  async checkFavorite(token: string, itemType: string, itemId: string) {
    const userId = await this.parseUserId(token);

    const result = await pool.query(`
      SELECT id FROM favorites 
      WHERE user_id = $1 AND item_type = $2 AND item_id = $3
    `, [userId, itemType, itemId]);

    return {
      code: 200,
      msg: 'success',
      data: {
        favorited: result.rows.length > 0,
        favoriteId: result.rows.length > 0 ? result.rows[0].id : null
      }
    };
  }

  /**
   * 切换收藏状态
   */
  async toggleFavorite(token: string, itemType: FavoriteType, itemId: string, itemData: any) {
    const userId = await this.parseUserId(token);

    if (!itemType || !itemId) {
      throw new BadRequestException('参数不完整');
    }

    // 检查是否已收藏
    const existing = await pool.query(`
      SELECT id FROM favorites 
      WHERE user_id = $1 AND item_type = $2 AND item_id = $3
    `, [userId, itemType, itemId]);

    if (existing.rows.length > 0) {
      // 已收藏，取消收藏
      await pool.query(`
        DELETE FROM favorites 
        WHERE user_id = $1 AND item_type = $2 AND item_id = $3
      `, [userId, itemType, itemId]);

      return {
        code: 200,
        msg: '取消收藏成功',
        data: { favorited: false }
      };
    } else {
      // 未收藏，添加收藏
      await pool.query(`
        INSERT INTO favorites (user_id, item_type, item_id, item_data)
        VALUES ($1, $2, $3, $4)
      `, [userId, itemType, itemId, JSON.stringify(itemData)]);

      return {
        code: 200,
        msg: '收藏成功',
        data: { favorited: true }
      };
    }
  }
}
