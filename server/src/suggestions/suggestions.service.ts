import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

// 管理员手机号
const ADMIN_PHONE = '18071101232';

@Injectable()
export class SuggestionsService {
  /**
   * 提交建议留言
   */
  async submitSuggestion(userId: number, content: string, link?: string) {
    if (!content || content.trim().length === 0) {
      return {
        code: 400,
        msg: '留言内容不能为空',
        data: null
      };
    }

    if (content.length > 1000) {
      return {
        code: 400,
        msg: '留言内容不能超过1000字',
        data: null
      };
    }

    if (link && link.length > 500) {
      return {
        code: 400,
        msg: '链接长度不能超过500字符',
        data: null
      };
    }

    try {
      const result = await pool.query(`
        INSERT INTO suggestions (user_id, content, link)
        VALUES ($1, $2, $3)
        RETURNING id, content, link, created_at
      `, [userId, content.trim(), link?.trim() || null]);

      return {
        code: 200,
        msg: '提交成功，感谢您的建议！',
        data: result.rows[0]
      };
    } catch (error) {
      console.error('提交建议失败:', error);
      return {
        code: 500,
        msg: '提交失败，请稍后重试',
        data: null
      };
    }
  }

  /**
   * 获取留言列表（仅管理员）
   */
  async getSuggestions(userId: number, page: number = 1, pageSize: number = 20) {
    // 验证是否是管理员
    const userResult = await pool.query(`
      SELECT phone FROM users WHERE id = $1
    `, [userId]);

    if (userResult.rows.length === 0) {
      return {
        code: 403,
        msg: '无权限查看',
        data: null
      };
    }

    const userPhone = userResult.rows[0].phone;
    if (userPhone !== ADMIN_PHONE) {
      return {
        code: 403,
        msg: '无权限查看',
        data: null
      };
    }

    try {
      const offset = (page - 1) * pageSize;

      // 获取留言总数
      const countResult = await pool.query(`
        SELECT COUNT(*) as total FROM suggestions
      `);

      // 获取留言列表，包含用户信息
      const result = await pool.query(`
        SELECT
          s.id, s.content, s.link, s.created_at, s.is_read,
          u.phone, p.display_name, p.company_name
        FROM suggestions s
        LEFT JOIN users u ON s.user_id = u.id
        LEFT JOIN user_profiles p ON u.id = p.user_id
        ORDER BY s.created_at DESC
        LIMIT $1 OFFSET $2
      `, [pageSize, offset]);

      // 更新用户信息
      const suggestions = result.rows.map(row => ({
        ...row,
        display_name: row.display_name,
        company_name: row.company_name
      }));

      return {
        code: 200,
        msg: 'success',
        data: {
          list: suggestions,
          total: parseInt(countResult.rows[0].total),
          page,
          pageSize
        }
      };
    } catch (error) {
      console.error('获取留言列表失败:', error);
      return {
        code: 500,
        msg: '获取失败',
        data: null
      };
    }
  }

  /**
   * 标记留言为已读
   */
  async markAsRead(userId: number, suggestionId: number) {
    // 验证是否是管理员
    const userResult = await pool.query(`
      SELECT phone FROM users WHERE id = $1
    `, [userId]);

    if (userResult.rows.length === 0 || userResult.rows[0].phone !== ADMIN_PHONE) {
      return {
        code: 403,
        msg: '无权限操作',
        data: null
      };
    }

    try {
      await pool.query(`
        UPDATE suggestions SET is_read = true WHERE id = $1
      `, [suggestionId]);

      return {
        code: 200,
        msg: '已标记为已读',
        data: null
      };
    } catch (error) {
      console.error('标记已读失败:', error);
      return {
        code: 500,
        msg: '操作失败',
        data: null
      };
    }
  }

  /**
   * 获取未读留言数量（仅管理员）
   */
  async getUnreadCount(userId: number) {
    // 验证是否是管理员
    const userResult = await pool.query(`
      SELECT phone FROM users WHERE id = $1
    `, [userId]);

    if (userResult.rows.length === 0 || userResult.rows[0].phone !== ADMIN_PHONE) {
      return {
        code: 200,
        msg: 'success',
        data: { count: 0 }
      };
    }

    try {
      const result = await pool.query(`
        SELECT COUNT(*) as count FROM suggestions WHERE is_read = false
      `);

      return {
        code: 200,
        msg: 'success',
        data: { count: parseInt(result.rows[0].count) }
      };
    } catch (error) {
      console.error('获取未读数量失败:', error);
      return {
        code: 200,
        msg: 'success',
        data: { count: 0 }
      };
    }
  }

  /**
   * 删除留言（仅管理员）
   */
  async deleteSuggestion(userId: number, suggestionId: number) {
    // 验证是否是管理员
    const userResult = await pool.query(`
      SELECT phone FROM users WHERE id = $1
    `, [userId]);

    if (userResult.rows.length === 0 || userResult.rows[0].phone !== ADMIN_PHONE) {
      return {
        code: 403,
        msg: '无权限操作',
        data: null
      };
    }

    try {
      const result = await pool.query(`
        DELETE FROM suggestions WHERE id = $1 RETURNING id
      `, [suggestionId]);

      if (result.rows.length === 0) {
        return {
          code: 404,
          msg: '留言不存在',
          data: null
        };
      }

      return {
        code: 200,
        msg: '删除成功',
        data: null
      };
    } catch (error) {
      console.error('删除留言失败:', error);
      return {
        code: 500,
        msg: '删除失败',
        data: null
      };
    }
  }
}
