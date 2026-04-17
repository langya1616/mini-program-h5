import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.SUPABASE_HOST,
  port: parseInt(process.env.SUPABASE_PORT || '5432'),
  database: process.env.SUPABASE_DATABASE,
  user: process.env.SUPABASE_USER,
  password: process.env.SUPABASE_PASSWORD,
});

export interface Activity {
  id: number;
  title: string;
  imageUrl: string;
  linkUrl: string;
  description?: string;
  status?: string;
  date?: string;
  location?: string;
  sortOrder: number;
  createdAt: Date;
}

@Injectable()
export class ActivitiesService {
  /**
   * 获取活动列表
   */
  async getActivities(): Promise<{ code: number; msg: string; data: Activity[] }> {
    try {
      const result = await pool.query(
        'SELECT * FROM activities ORDER BY sort_order ASC, created_at DESC'
      );
      
      const activities: Activity[] = result.rows.map(row => ({
        id: row.id,
        title: row.title,
        imageUrl: row.image_url,
        linkUrl: row.link_url,
        description: row.description,
        status: row.status || 'ongoing',
        date: row.date,
        location: row.location,
        sortOrder: row.sort_order,
        createdAt: row.created_at
      }));

      return { code: 200, msg: 'success', data: activities };
    } catch (error) {
      console.error('获取活动列表失败:', error);
      return { code: 500, msg: '获取失败', data: [] };
    }
  }

  /**
   * 添加活动（管理员操作）
   */
  async addActivity(activity: { 
    title: string; 
    imageUrl: string; 
    linkUrl: string; 
    description?: string;
    status?: string;
    date?: string;
    location?: string;
    sortOrder?: number 
  }): Promise<{ code: number; msg: string; data: Activity | null }> {
    try {
      const result = await pool.query(
        `INSERT INTO activities (title, image_url, link_url, description, status, date, location, sort_order) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
         RETURNING *`,
        [
          activity.title, 
          activity.imageUrl, 
          activity.linkUrl, 
          activity.description || null, 
          activity.status || 'ongoing',
          activity.date || null,
          activity.location || null,
          activity.sortOrder || 0
        ]
      );

      const row = result.rows[0];
      return {
        code: 200,
        msg: '添加成功',
        data: {
          id: row.id,
          title: row.title,
          imageUrl: row.image_url,
          linkUrl: row.link_url,
          description: row.description,
          status: row.status,
          date: row.date,
          location: row.location,
          sortOrder: row.sort_order,
          createdAt: row.created_at
        }
      };
    } catch (error) {
      console.error('添加活动失败:', error);
      return { code: 500, msg: '添加失败', data: null };
    }
  }

  /**
   * 更新活动（管理员操作）
   */
  async updateActivity(id: number, activity: Partial<{
    title: string;
    imageUrl: string;
    linkUrl: string;
    description: string;
    status: string;
    date: string;
    location: string;
    sortOrder: number;
  }>): Promise<{ code: number; msg: string; data: Activity | null }> {
    try {
      const fields = Object.keys(activity)
        .map((key, i) => {
          const dbKey = key === 'imageUrl' ? 'image_url' 
            : key === 'linkUrl' ? 'link_url' 
            : key === 'sortOrder' ? 'sort_order'
            : key;
          return `${dbKey} = $${i + 2}`;
        })
        .join(', ');
      
      const values = Object.values(activity);
      const result = await pool.query(
        `UPDATE activities SET ${fields} WHERE id = $1 RETURNING *`,
        [id, ...values]
      );

      if (result.rows.length === 0) {
        return { code: 404, msg: '活动不存在', data: null };
      }

      const row = result.rows[0];
      return {
        code: 200,
        msg: '更新成功',
        data: {
          id: row.id,
          title: row.title,
          imageUrl: row.image_url,
          linkUrl: row.link_url,
          description: row.description,
          status: row.status,
          date: row.date,
          location: row.location,
          sortOrder: row.sort_order,
          createdAt: row.created_at
        }
      };
    } catch (error) {
      console.error('更新活动失败:', error);
      return { code: 500, msg: '更新失败', data: null };
    }
  }

  /**
   * 删除活动（管理员操作）
   */
  async deleteActivity(id: number): Promise<{ code: number; msg: string; data: null }> {
    try {
      const result = await pool.query('DELETE FROM activities WHERE id = $1 RETURNING id', [id]);
      
      if (result.rows.length === 0) {
        return { code: 404, msg: '活动不存在', data: null };
      }

      return { code: 200, msg: '删除成功', data: null };
    } catch (error) {
      console.error('删除活动失败:', error);
      return { code: 500, msg: '删除失败', data: null };
    }
  }

  /**
   * 获取活动数量
   */
  async getCount(): Promise<number> {
    try {
      const result = await pool.query('SELECT COUNT(*) as count FROM activities');
      return parseInt(result.rows[0]?.count || '0');
    } catch (error) {
      console.error('获取活动数量失败:', error);
      return 0;
    }
  }
}
