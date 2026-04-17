import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.SUPABASE_HOST,
  port: parseInt(process.env.SUPABASE_PORT || '5432'),
  database: process.env.SUPABASE_DATABASE,
  user: process.env.SUPABASE_USER,
  password: process.env.SUPABASE_PASSWORD,
});

@Injectable()
export class ExpertCoursesService {
  async findByCategory(category: string, limit = 20, offset = 0) {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT * FROM expert_courses WHERE category = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
        [category, limit, offset]
      );
      const countResult = await client.query(
        `SELECT COUNT(*) as total FROM expert_courses WHERE category = $1`,
        [category]
      );
      return {
        list: result.rows,
        total: parseInt(countResult.rows[0].total),
      };
    } finally {
      client.release();
    }
  }

  async findAll(limit = 20, offset = 0) {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT * FROM expert_courses ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
        [limit, offset]
      );
      const countResult = await client.query(
        `SELECT COUNT(*) as total FROM expert_courses`
      );
      return {
        list: result.rows,
        total: parseInt(countResult.rows[0].total),
      };
    } finally {
      client.release();
    }
  }

  async findOne(id: number) {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT * FROM expert_courses WHERE id = $1`,
        [id]
      );
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async create(data: {
    category: string;
    title: string;
    cover?: string;
    author?: string;
    description?: string;
    content?: string;
    video_url?: string;
  }) {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `INSERT INTO expert_courses (category, title, cover, author, description, content, video_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [data.category, data.title, data.cover, data.author, data.description, data.content, data.video_url]
      );
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async update(id: number, data: Partial<{
    category: string;
    title: string;
    cover: string;
    author: string;
    description: string;
    content: string;
    video_url: string;
  }>) {
    const client = await pool.connect();
    try {
      const fields = Object.keys(data)
        .map((key, i) => `${key} = $${i + 2}`)
        .join(', ');
      const values = Object.values(data);
      const result = await client.query(
        `UPDATE expert_courses SET ${fields}, updated_at = NOW() WHERE id = $1 RETURNING *`,
        [id, ...values]
      );
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async delete(id: number) {
    const client = await pool.connect();
    try {
      await client.query(`DELETE FROM expert_courses WHERE id = $1`, [id]);
      return { success: true };
    } finally {
      client.release();
    }
  }

  async incrementViews(id: number) {
    const client = await pool.connect();
    try {
      await client.query(
        `UPDATE expert_courses SET views = views + 1 WHERE id = $1`,
        [id]
      );
    } finally {
      client.release();
    }
  }

  async getStats() {
    const client = await pool.connect();
    try {
      const result = await client.query(
        `SELECT category, COUNT(*) as count FROM expert_courses GROUP BY category`
      );
      const stats: Record<string, number> = {
        courseware: 0,
        expert: 0,
        blogger: 0,
      };
      result.rows.forEach(row => {
        stats[row.category] = parseInt(row.count);
      });
      return stats;
    } finally {
      client.release();
    }
  }
}
