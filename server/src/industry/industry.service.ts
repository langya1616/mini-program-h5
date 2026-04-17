import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

const categoryNames: Record<string, string> = {
  seed: '种子种苗',
  fertilizer: '肥料农药',
  machinery: '病虫草害',
  testing: '检验检测',
  service: '技术服务',
  tech: '土地厂房',
  equipment: '机械设备'
};

@Injectable()
export class IndustryService {
  // 暴露 pool 供 controller 使用
  pool = pool;

  /**
   * 获取产业链合作信息列表
   */
  async getPosts(category?: string) {
    try {
      let query = `
        SELECT 
          id,
          category,
          title,
          content,
          company_name as "companyName",
          contact_name as "contactName",
          contact_phone as "contactPhone",
          photo_url as "photoUrl",
          created_at as "createdAt"
        FROM industry_posts
        WHERE status = 'active'
      `;
      
      const params: any[] = [];
      if (category && category !== 'all') {
        query += ` AND category = $1`;
        params.push(category);
      }
      
      query += ` ORDER BY created_at DESC LIMIT 100`;

      const result = await pool.query(query, params);

      const posts = result.rows.map(row => ({
        ...row,
        categoryName: categoryNames[row.category] || row.category
      }));

      return {
        code: 200,
        msg: 'success',
        data: posts
      };
    } catch (error) {
      console.error('获取产业链信息失败:', error);
      return {
        code: 200,
        msg: 'success',
        data: []
      };
    }
  }

  /**
   * 获取产业链合作信息详情
   */
  async getPostDetail(id: number) {
    try {
      const result = await pool.query(`
        SELECT 
          id,
          category,
          title,
          content,
          company_name as "companyName",
          contact_name as "contactName",
          contact_phone as "contactPhone",
          photo_url as "photoUrl",
          created_at as "createdAt"
        FROM industry_posts
        WHERE id = $1 AND status = 'active'
      `, [id]);

      if (result.rows.length === 0) {
        return {
          code: 404,
          msg: '信息不存在',
          data: null
        };
      }

      const post = {
        ...result.rows[0],
        categoryName: categoryNames[result.rows[0].category] || result.rows[0].category
      };

      return {
        code: 200,
        msg: 'success',
        data: post
      };
    } catch (error) {
      console.error('获取产业链详情失败:', error);
      return {
        code: 500,
        msg: '获取详情失败',
        data: null
      };
    }
  }

  /**
   * 发布产业链合作信息
   */
  async createPost(userId: number, postData: {
    category: string;
    title: string;
    content: string;
    companyName?: string;
    contactName: string;
    contactPhone: string;
    photoUrl?: string;
  }) {
    try {
      const result = await pool.query(`
        INSERT INTO industry_posts (
          user_id, category, title, content, 
          company_name, contact_name, contact_phone, photo_url
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id
      `, [
        userId,
        postData.category,
        postData.title,
        postData.content,
        postData.companyName || '',
        postData.contactName,
        postData.contactPhone,
        postData.photoUrl || ''
      ]);

      return {
        code: 200,
        msg: '发布成功',
        data: { id: result.rows[0].id }
      };
    } catch (error) {
      console.error('发布产业链信息失败:', error);
      return {
        code: 500,
        msg: '发布失败，请重试',
        data: null
      };
    }
  }

  /**
   * 获取各分类的数量统计
   */
  async getCategoryStats() {
    try {
      const result = await pool.query(`
        SELECT category, COUNT(*) as count
        FROM industry_posts
        WHERE status = 'active'
        GROUP BY category
      `);

      const stats: Record<string, number> = {};
      result.rows.forEach(row => {
        stats[row.category] = parseInt(row.count);
      });

      // 计算总数
      const totalResult = await pool.query(`
        SELECT COUNT(*) as count
        FROM industry_posts
        WHERE status = 'active'
      `);
      stats['all'] = parseInt(totalResult.rows[0].count);

      return {
        code: 200,
        msg: 'success',
        data: stats
      };
    } catch (error) {
      console.error('获取分类统计失败:', error);
      return {
        code: 200,
        msg: 'success',
        data: {}
      };
    }
  }

  /**
   * 获取用户发布的合作信息列表
   */
  async getUserPosts(userId: number) {
    try {
      const result = await pool.query(`
        SELECT 
          id,
          category,
          title,
          content,
          company_name as "companyName",
          contact_name as "contactName",
          contact_phone as "contactPhone",
          photo_url as "photoUrl",
          created_at as "createdAt",
          status
        FROM industry_posts
        WHERE user_id = $1
        ORDER BY created_at DESC
      `, [userId]);

      const posts = result.rows.map(row => ({
        ...row,
        categoryName: categoryNames[row.category] || row.category
      }));

      return {
        code: 200,
        msg: 'success',
        data: posts
      };
    } catch (error) {
      console.error('获取用户合作信息失败:', error);
      return {
        code: 200,
        msg: 'success',
        data: []
      };
    }
  }

  /**
   * 更新合作信息
   */
  async updatePost(userId: number, postId: number, postData: {
    category: string;
    title: string;
    content: string;
    companyName?: string;
    contactName: string;
    contactPhone: string;
    photoUrl?: string;
  }) {
    try {
      // 获取用户角色
      const userResult = await pool.query('SELECT role FROM users WHERE id = $1', [userId]);
      const isAdmin = userResult.rows.length > 0 && userResult.rows[0].role === 'admin';

      // 验证是否是作者或管理员
      const checkResult = await pool.query(`
        SELECT user_id FROM industry_posts WHERE id = $1
      `, [postId]);

      if (checkResult.rows.length === 0) {
        return {
          code: 404,
          msg: '信息不存在',
          data: null
        };
      }

      if (!isAdmin && checkResult.rows[0].user_id !== userId) {
        return {
          code: 403,
          msg: '无权修改此信息',
          data: null
        };
      }

      await pool.query(`
        UPDATE industry_posts
        SET 
          category = $1,
          title = $2,
          content = $3,
          company_name = $4,
          contact_name = $5,
          contact_phone = $6,
          photo_url = $7,
          updated_at = NOW()
        WHERE id = $8
      `, [
        postData.category,
        postData.title,
        postData.content,
        postData.companyName || '',
        postData.contactName,
        postData.contactPhone,
        postData.photoUrl || '',
        postId
      ]);

      return {
        code: 200,
        msg: '修改成功',
        data: null
      };
    } catch (error) {
      console.error('更新合作信息失败:', error);
      return {
        code: 500,
        msg: '修改失败，请重试',
        data: null
      };
    }
  }

  /**
   * 删除合作信息
   */
  async deletePost(userId: number, postId: number) {
    try {
      // 获取用户角色
      const userResult = await pool.query('SELECT role FROM users WHERE id = $1', [userId]);
      const isAdmin = userResult.rows.length > 0 && userResult.rows[0].role === 'admin';

      // 验证是否是作者或管理员
      const checkResult = await pool.query(`
        SELECT user_id FROM industry_posts WHERE id = $1
      `, [postId]);

      if (checkResult.rows.length === 0) {
        return {
          code: 404,
          msg: '信息不存在',
          data: null
        };
      }

      if (!isAdmin && checkResult.rows[0].user_id !== userId) {
        return {
          code: 403,
          msg: '无权删除此信息',
          data: null
        };
      }

      // 软删除
      await pool.query(`
        UPDATE industry_posts
        SET status = 'deleted', updated_at = NOW()
        WHERE id = $1
      `, [postId]);

      return {
        code: 200,
        msg: '删除成功',
        data: null
      };
    } catch (error) {
      console.error('删除合作信息失败:', error);
      return {
        code: 500,
        msg: '删除失败，请重试',
        data: null
      };
    }
  }

  /**
   * 获取所有合作信息（管理员专用）
   * 只显示有效内容，排除已删除的
   */
  async getAllPosts(status?: string) {
    try {
      let query = `
        SELECT 
          ip.id,
          ip.category,
          ip.title,
          ip.content,
          ip.company_name as "companyName",
          ip.contact_name as "contactName",
          ip.contact_phone as "contactPhone",
          ip.photo_url as "photoUrl",
          ip.status,
          ip.created_at as "createdAt",
          ip.updated_at as "updatedAt",
          u.phone as "userPhone",
          up.display_name as "userName"
        FROM industry_posts ip
        LEFT JOIN users u ON ip.user_id = u.id
        LEFT JOIN user_profiles up ON ip.user_id = up.user_id
        WHERE ip.status != 'deleted'
      `;

      const params: any[] = [];
      if (status && status !== 'all') {
        query += ` AND ip.status = $1`;
        params.push(status);
      }

      query += ` ORDER BY ip.created_at DESC LIMIT 200`;

      const result = await pool.query(query, params);

      const posts = result.rows.map(row => ({
        ...row,
        categoryName: categoryNames[row.category] || row.category
      }));

      return {
        code: 200,
        msg: 'success',
        data: posts
      };
    } catch (error) {
      console.error('获取所有合作信息失败:', error);
      return {
        code: 500,
        msg: '获取失败',
        data: []
      };
    }
  }

  /**
   * 获取留言列表
   */
  async getComments(postId: number) {
    try {
      const query = `
        SELECT 
          ic.id,
          ic.content,
          ic.created_at as "createdAt",
          u.phone,
          up.display_name as "displayName"
        FROM industry_comments ic
        LEFT JOIN users u ON ic.user_id = u.id
        LEFT JOIN user_profiles up ON ic.user_id = up.user_id
        WHERE ic.post_id = $1
        ORDER BY ic.created_at DESC
      `;
      const result = await pool.query(query, [postId]);
      return {
        code: 200,
        msg: 'success',
        data: result.rows
      };
    } catch (error) {
      console.error('获取留言失败:', error);
      return {
        code: 500,
        msg: '获取留言失败',
        data: []
      };
    }
  }

  /**
   * 发表留言
   */
  async createComment(userId: number, postId: number, content: string) {
    try {
      const query = `
        INSERT INTO industry_comments (post_id, user_id, content)
        VALUES ($1, $2, $3)
        RETURNING id, content, created_at
      `;
      const result = await pool.query(query, [postId, userId, content]);
      return {
        code: 200,
        msg: '留言成功',
        data: result.rows[0]
      };
    } catch (error) {
      console.error('发表留言失败:', error);
      return {
        code: 500,
        msg: '留言失败',
        data: null
      };
    }
  }

  /**
   * 获取点赞/踩统计
   */
  async getLikes(postId: number) {
    try {
      const query = `
        SELECT 
          COUNT(*) FILTER (WHERE type = 'like') as likes,
          COUNT(*) FILTER (WHERE type = 'dislike') as dislikes
        FROM industry_likes
        WHERE post_id = $1
      `;
      const result = await pool.query(query, [postId]);
      return {
        code: 200,
        msg: 'success',
        data: {
          likes: parseInt(result.rows[0].likes) || 0,
          dislikes: parseInt(result.rows[0].dislikes) || 0
        }
      };
    } catch (error) {
      console.error('获取点赞统计失败:', error);
      return {
        code: 500,
        msg: '获取失败',
        data: { likes: 0, dislikes: 0 }
      };
    }
  }

  /**
   * 点赞/踩
   */
  async toggleLike(userId: number, postId: number, type: 'like' | 'dislike') {
    try {
      // 检查是否已存在
      const checkQuery = `
        SELECT id, type FROM industry_likes
        WHERE post_id = $1 AND user_id = $2
      `;
      const checkResult = await pool.query(checkQuery, [postId, userId]);

      if (checkResult.rows.length > 0) {
        const existing = checkResult.rows[0];
        if (existing.type === type) {
          // 取消
          await pool.query('DELETE FROM industry_likes WHERE id = $1', [existing.id]);
          return {
            code: 200,
            msg: '已取消',
            data: { action: 'removed' }
          };
        } else {
          // 更换类型
          await pool.query('UPDATE industry_likes SET type = $1 WHERE id = $2', [type, existing.id]);
          return {
            code: 200,
            msg: type === 'like' ? '已点赞' : '已踩',
            data: { action: 'updated' }
          };
        }
      }

      // 新增
      const insertQuery = `
        INSERT INTO industry_likes (post_id, user_id, type)
        VALUES ($1, $2, $3)
      `;
      await pool.query(insertQuery, [postId, userId, type]);
      return {
        code: 200,
        msg: type === 'like' ? '已点赞' : '已踩',
        data: { action: 'added' }
      };
    } catch (error) {
      console.error('点赞操作失败:', error);
      return {
        code: 500,
        msg: '操作失败',
        data: null
      };
    }
  }
}
