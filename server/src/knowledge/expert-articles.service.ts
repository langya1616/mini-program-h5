import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

// 公众号来源列表（固定顺序）
export const EXPERT_SOURCES = ['药谷', '采药翁', '赛柏蓝', '猎药人'] as const;
export type ExpertSource = typeof EXPERT_SOURCES[number];

export interface ExpertArticle {
  id: number;
  source: ExpertSource;
  title: string;
  url: string;
  publishDate: string;
  author?: string;
  createdAt: Date;
}

@Injectable()
export class ExpertArticlesService {
  /**
   * 获取文章列表
   * @param source 可选，筛选来源
   * @param date 可选，筛选日期
   */
  async getArticles(source?: string, date?: string): Promise<{ code: number; msg: string; data: ExpertArticle[] }> {
    try {
      let query = 'SELECT * FROM expert_articles WHERE 1=1';
      const params: any[] = [];
      let paramIndex = 1;

      if (source && source !== 'all') {
        query += ` AND source = $${paramIndex}`;
        params.push(source);
        paramIndex++;
      }

      if (date) {
        query += ` AND publish_date = $${paramIndex}`;
        params.push(date);
        paramIndex++;
      }

      query += ' ORDER BY created_at DESC, id DESC';

      const result = await pool.query(query, params);
      
      const articles: ExpertArticle[] = result.rows.map(row => ({
        id: row.id,
        source: row.source,
        title: row.title,
        url: row.url,
        publishDate: row.publish_date,
        author: row.author,
        createdAt: row.created_at
      }));

      return { code: 200, msg: 'success', data: articles };
    } catch (error) {
      console.error('获取文章列表失败:', error);
      return { code: 500, msg: '获取失败', data: [] };
    }
  }

  /**
   * 按来源分组获取文章（用于前端展示）
   * 返回按公众号顺序排列的分组数据
   */
  async getArticlesBySource(date?: string): Promise<{ code: number; msg: string; data: Record<string, ExpertArticle[]> }> {
    try {
      const articlesResult = await this.getArticles(undefined, date);
      
      // 按来源分组，保持固定顺序
      const grouped: Record<string, ExpertArticle[]> = {};
      EXPERT_SOURCES.forEach(source => {
        grouped[source] = [];
      });

      articlesResult.data.forEach(article => {
        if (grouped[article.source]) {
          grouped[article.source].push(article);
        }
      });

      return { code: 200, msg: 'success', data: grouped };
    } catch (error) {
      console.error('获取分组文章失败:', error);
      return { code: 500, msg: '获取失败', data: {} };
    }
  }

  /**
   * 获取有文章的日期列表
   */
  async getAvailableDates(): Promise<{ code: number; msg: string; data: string[] }> {
    try {
      const result = await pool.query(
        'SELECT DISTINCT publish_date FROM expert_articles ORDER BY publish_date DESC LIMIT 30'
      );
      
      const dates = result.rows.map(row => row.publish_date.toISOString().split('T')[0]);
      return { code: 200, msg: 'success', data: dates };
    } catch (error) {
      console.error('获取日期列表失败:', error);
      return { code: 500, msg: '获取失败', data: [] };
    }
  }

  /**
   * 添加文章（管理员操作）
   */
  async addArticle(article: { source: string; title: string; url: string; publishDate?: string; author?: string }): Promise<{ code: number; msg: string; data: ExpertArticle | null }> {
    try {
      // 验证来源
      if (!EXPERT_SOURCES.includes(article.source as ExpertSource)) {
        return { code: 400, msg: '无效的来源公众号', data: null };
      }

      const result = await pool.query(
        `INSERT INTO expert_articles (source, title, url, publish_date, author) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING *`,
        [article.source, article.title, article.url, article.publishDate || new Date().toISOString().split('T')[0], article.author || null]
      );

      const row = result.rows[0];
      return {
        code: 200,
        msg: '添加成功',
        data: {
          id: row.id,
          source: row.source,
          title: row.title,
          url: row.url,
          publishDate: row.publish_date,
          author: row.author,
          createdAt: row.created_at
        }
      };
    } catch (error) {
      console.error('添加文章失败:', error);
      return { code: 500, msg: '添加失败', data: null };
    }
  }

  /**
   * 批量添加文章（管理员操作）
   */
  async addArticles(articles: Array<{ source: string; title: string; url: string; publishDate?: string; author?: string }>): Promise<{ code: number; msg: string; data: { success: number; failed: number } }> {
    let success = 0;
    let failed = 0;

    for (const article of articles) {
      const result = await this.addArticle(article);
      if (result.code === 200) {
        success++;
      } else {
        failed++;
      }
    }

    return { code: 200, msg: '批量添加完成', data: { success, failed } };
  }

  /**
   * 更新文章（管理员操作）
   */
  async updateArticle(id: number, article: { source?: string; title?: string; url?: string; publishDate?: string; author?: string }): Promise<{ code: number; msg: string; data: ExpertArticle | null }> {
    try {
      const updates: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (article.source) {
        updates.push(`source = $${paramIndex}`);
        params.push(article.source);
        paramIndex++;
      }
      if (article.title) {
        updates.push(`title = $${paramIndex}`);
        params.push(article.title);
        paramIndex++;
      }
      if (article.url) {
        updates.push(`url = $${paramIndex}`);
        params.push(article.url);
        paramIndex++;
      }
      if (article.publishDate) {
        updates.push(`publish_date = $${paramIndex}`);
        params.push(article.publishDate);
        paramIndex++;
      }
      if (article.author !== undefined) {
        updates.push(`author = $${paramIndex}`);
        params.push(article.author);
        paramIndex++;
      }

      if (updates.length === 0) {
        return { code: 400, msg: '没有要更新的内容', data: null };
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      params.push(id);

      const result = await pool.query(
        `UPDATE expert_articles SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
        params
      );

      if (result.rows.length === 0) {
        return { code: 404, msg: '文章不存在', data: null };
      }

      const row = result.rows[0];
      return {
        code: 200,
        msg: '更新成功',
        data: {
          id: row.id,
          source: row.source,
          title: row.title,
          url: row.url,
          publishDate: row.publish_date,
          author: row.author,
          createdAt: row.created_at
        }
      };
    } catch (error) {
      console.error('更新文章失败:', error);
      return { code: 500, msg: '更新失败', data: null };
    }
  }

  /**
   * 删除文章（管理员操作）
   */
  async deleteArticle(id: number): Promise<{ code: number; msg: string; data: null }> {
    try {
      const result = await pool.query('DELETE FROM expert_articles WHERE id = $1 RETURNING id', [id]);
      
      if (result.rows.length === 0) {
        return { code: 404, msg: '文章不存在', data: null };
      }

      return { code: 200, msg: '删除成功', data: null };
    } catch (error) {
      console.error('删除文章失败:', error);
      return { code: 500, msg: '删除失败', data: null };
    }
  }

  /**
   * 获取文章统计
   */
  async getStats(): Promise<{ code: number; msg: string; data: { totalCount: number; sourceCount: Record<string, number> } }> {
    try {
      const totalResult = await pool.query('SELECT COUNT(*) as count FROM expert_articles');
      const sourceResult = await pool.query('SELECT source, COUNT(*) as count FROM expert_articles GROUP BY source');

      const sourceCount: Record<string, number> = {};
      EXPERT_SOURCES.forEach(source => {
        sourceCount[source] = 0;
      });
      sourceResult.rows.forEach(row => {
        sourceCount[row.source] = parseInt(row.count);
      });

      return {
        code: 200,
        msg: 'success',
        data: {
          totalCount: parseInt(totalResult.rows[0].count),
          sourceCount
        }
      };
    } catch (error) {
      console.error('获取统计失败:', error);
      return { code: 500, msg: '获取失败', data: { totalCount: 0, sourceCount: {} } };
    }
  }
}
