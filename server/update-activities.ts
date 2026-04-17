import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL,
});

async function updateActivities() {
  try {
    const updates = [
      { 
        id: 1, 
        imageUrl: '/api/files/640.png' 
      },
      { 
        id: 2, 
        imageUrl: '/api/files/微信图片_20260327084335_615_144.jpg' 
      },
    ];

    for (const update of updates) {
      const result = await pool.query(
        'UPDATE activities SET image_url = $1 WHERE id = $2 RETURNING *',
        [update.imageUrl, update.id]
      );
      console.log(`Updated activity ${update.id}:`, result.rows[0]?.title);
    }

    console.log('All activities updated successfully!');
  } catch (error) {
    console.error('Error updating activities:', error);
  } finally {
    await pool.end();
  }
}

updateActivities();
