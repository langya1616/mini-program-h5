import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import { MarketCrawlerService } from '../market/market.crawler.service';

const pool = new Pool({
  connectionString: process.env.SUPABASE_URL || ''
});

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);
  private readonly uploadsDir = path.resolve(__dirname, '../../../../assets/uploads');

  constructor(private readonly marketCrawlerService: MarketCrawlerService) {}

  /**
   * 每天凌晨2点执行，删除超过90天的采销信息
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async deleteExpiredTradingPosts() {
    this.logger.log('开始清理过期采销信息...');

    try {
      // 计算90天前的日期
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

      // 先查询要删除的记录，获取照片URL
      const selectQuery = `
        SELECT id, photos FROM trading_posts
        WHERE created_at < $1 AND status != 'deleted'
      `;
      const selectResult = await pool.query(selectQuery, [ninetyDaysAgo]);
      const postsToDelete = selectResult.rows;

      if (postsToDelete.length === 0) {
        this.logger.log('没有过期的采销信息需要清理');
        return;
      }

      this.logger.log(`找到 ${postsToDelete.length} 条过期采销信息`);

      // 删除关联的照片文件
      for (const post of postsToDelete) {
        if (post.photos && Array.isArray(post.photos)) {
          for (const photoUrl of post.photos) {
            try {
              // 从URL中提取文件名
              const filename = photoUrl.split('/').pop();
              if (filename) {
                const filePath = path.join(this.uploadsDir, filename);
                if (fs.existsSync(filePath)) {
                  fs.unlinkSync(filePath);
                  this.logger.log(`已删除照片文件: ${filename}`);
                }
              }
            } catch (err) {
              this.logger.error(`删除照片文件失败: ${err.message}`);
            }
          }
        }
      }

      // 软删除：将状态改为 deleted（保留数据，只是不显示）
      // 如果要彻底删除，改为使用 DELETE 语句
      const deleteQuery = `
        UPDATE trading_posts
        SET status = 'deleted', updated_at = NOW()
        WHERE created_at < $1 AND status != 'deleted'
      `;
      const deleteResult = await pool.query(deleteQuery, [ninetyDaysAgo]);

      this.logger.log(`已清理 ${deleteResult.rowCount} 条过期采销信息`);
    } catch (error) {
      this.logger.error('清理过期采销信息失败:', error);
    }
  }

  /**
   * 每周一凌晨3点执行，彻底删除已标记为 deleted 超过7天的记录
   * （可选功能，用于彻底清理数据）
   */
  @Cron(CronExpression.EVERY_WEEK)
  async purgeDeletedPosts() {
    this.logger.log('开始彻底清理已删除的采销信息...');

    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const purgeQuery = `
        DELETE FROM trading_posts
        WHERE status = 'deleted' AND updated_at < $1
      `;
      const result = await pool.query(purgeQuery, [sevenDaysAgo]);

      this.logger.log(`已彻底删除 ${result.rowCount} 条采销信息`);
    } catch (error) {
      this.logger.error('彻底清理采销信息失败:', error);
    }
  }

  /**
   * 每月1日凌晨4点执行，清理测试/临时文件和过期文件
   * - 删除超过180天未使用的上传文件（不在数据库引用中的孤立文件）
   * - 清理临时文件
   */
  @Cron('0 4 1 * *') // 每月1日凌晨4点
  async cleanupOrphanFiles() {
    this.logger.log('========== 开始每月清理任务 ==========');
    this.logger.log('任务1: 清理孤立上传文件...');

    try {
      // 确保上传目录存在
      if (!fs.existsSync(this.uploadsDir)) {
        this.logger.log('上传目录不存在，跳过清理');
        return;
      }

      // 1. 获取数据库中所有被引用的文件名
      const referencedFiles = new Set<string>();

      // 从采销信息获取
      const tradingQuery = `SELECT photos FROM trading_posts WHERE photos IS NOT NULL AND photos != '[]'::jsonb`;
      const tradingResult = await pool.query(tradingQuery);
      for (const row of tradingResult.rows) {
        if (row.photos && Array.isArray(row.photos)) {
          for (const url of row.photos) {
            const filename = url.split('/').pop();
            if (filename) referencedFiles.add(filename);
          }
        }
      }

      // 从产业链信息获取
      const industryQuery = `SELECT photo_url FROM industry_posts WHERE photo_url IS NOT NULL AND photo_url != ''`;
      const industryResult = await pool.query(industryQuery);
      for (const row of industryResult.rows) {
        const filename = row.photo_url.split('/').pop();
        if (filename) referencedFiles.add(filename);
      }

      // 从用户头像获取
      const userQuery = `SELECT avatar_url FROM users WHERE avatar_url IS NOT NULL AND avatar_url != ''`;
      const userResult = await pool.query(userQuery);
      for (const row of userResult.rows) {
        const filename = row.avatar_url.split('/').pop();
        if (filename) referencedFiles.add(filename);
      }

      this.logger.log(`数据库中引用的文件数量: ${referencedFiles.size}`);

      // 2. 遍历上传目录，删除未被引用且超过180天的文件
      const files = fs.readdirSync(this.uploadsDir);
      const now = Date.now();
      const days180Ago = now - 180 * 24 * 60 * 60 * 1000; // 180天前
      let deletedCount = 0;
      let deletedSize = 0;

      for (const file of files) {
        const filePath = path.join(this.uploadsDir, file);
        
        try {
          const stats = fs.statSync(filePath);
          
          // 只处理文件，跳过目录
          if (!stats.isFile()) continue;
          
          // 检查是否被引用
          if (referencedFiles.has(file)) {
            continue; // 被引用的文件不删除
          }
          
          // 检查是否超过180天
          if (stats.mtimeMs < days180Ago) {
            const fileSize = stats.size;
            fs.unlinkSync(filePath);
            deletedCount++;
            deletedSize += fileSize;
            this.logger.log(`删除孤立文件: ${file} (${(fileSize / 1024).toFixed(2)}KB, 创建于 ${stats.mtime.toISOString()})`);
          }
        } catch (err) {
          this.logger.error(`处理文件 ${file} 失败: ${err.message}`);
        }
      }

      this.logger.log(`任务1完成: 删除了 ${deletedCount} 个孤立文件，释放空间 ${(deletedSize / 1024 / 1024).toFixed(2)}MB`);

      // 3. 清理临时文件（以 temp_ 或 tmp_ 开头的文件）
      this.logger.log('任务2: 清理临时文件...');
      let tempDeletedCount = 0;
      
      for (const file of files) {
        if (file.startsWith('temp_') || file.startsWith('tmp_')) {
          const filePath = path.join(this.uploadsDir, file);
          try {
            const stats = fs.statSync(filePath);
            if (stats.isFile()) {
              fs.unlinkSync(filePath);
              tempDeletedCount++;
              this.logger.log(`删除临时文件: ${file}`);
            }
          } catch (err) {
            this.logger.error(`删除临时文件 ${file} 失败: ${err.message}`);
          }
        }
      }

      this.logger.log(`任务2完成: 删除了 ${tempDeletedCount} 个临时文件`);
      this.logger.log('========== 每月清理任务完成 ==========');

    } catch (error) {
      this.logger.error('清理孤立文件失败:', error);
    }
  }

  /**
   * 手动触发清理（用于测试或紧急清理）
   * 可通过 API 调用
   */
  async manualCleanup() {
    this.logger.log('手动触发清理任务...');
    await this.cleanupOrphanFiles();
    return { success: true, message: '清理任务已执行' };
  }

  // ==================== 价格数据定时爬取任务 ====================

  /**
   * 每天 8:00 执行 - 早间价格更新
   */
  @Cron('0 8 * * *')
  async crawlPricesMorning() {
    this.logger.log('========== [定时任务] 开始早间价格数据爬取 ==========');
    try {
      const marketCount = await this.marketCrawlerService.crawlMarketPrices();
      const originCount = await this.marketCrawlerService.crawlOriginPrices();
      this.logger.log(`========== [定时任务] 早间爬取完成: 市场价格 ${marketCount} 条, 产地价格 ${originCount} 条 ==========`);
    } catch (error) {
      this.logger.error('[定时任务] 早间价格爬取失败:', error);
    }
  }

  /**
   * 每天 12:00 执行 - 午间价格更新
   */
  @Cron('0 12 * * *')
  async crawlPricesNoon() {
    this.logger.log('========== [定时任务] 开始午间价格数据爬取 ==========');
    try {
      const marketCount = await this.marketCrawlerService.crawlMarketPrices();
      const originCount = await this.marketCrawlerService.crawlOriginPrices();
      this.logger.log(`========== [定时任务] 午间爬取完成: 市场价格 ${marketCount} 条, 产地价格 ${originCount} 条 ==========`);
    } catch (error) {
      this.logger.error('[定时任务] 午间价格爬取失败:', error);
    }
  }

  /**
   * 每天 18:00 执行 - 晚间价格更新
   */
  @Cron('0 18 * * *')
  async crawlPricesEvening() {
    this.logger.log('========== [定时任务] 开始晚间价格数据爬取 ==========');
    try {
      const marketCount = await this.marketCrawlerService.crawlMarketPrices();
      const originCount = await this.marketCrawlerService.crawlOriginPrices();
      this.logger.log(`========== [定时任务] 晚间爬取完成: 市场价格 ${marketCount} 条, 产地价格 ${originCount} 条 ==========`);
    } catch (error) {
      this.logger.error('[定时任务] 晚间价格爬取失败:', error);
    }
  }

  /**
   * 手动触发价格爬取（用于测试或管理员手动更新）
   */
  async manualCrawlPrices() {
    this.logger.log('手动触发价格爬取任务...');
    const marketCount = await this.marketCrawlerService.crawlMarketPrices();
    const originCount = await this.marketCrawlerService.crawlOriginPrices();
    return {
      success: true,
      message: `爬取完成: 市场价格 ${marketCount} 条, 产地价格 ${originCount} 条`,
      marketCount,
      originCount
    };
  }
}
